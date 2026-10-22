import { after, NextResponse } from "next/server";
import { createApartment, getAllApartments, getBuildings } from "@/db/queries";
import { site } from "@/data/site";
import { parseCaption } from "@/lib/apartmentDraft";
import { slugify } from "@/lib/format";
import {
  downloadSlackFile,
  fetchHistory,
  fetchMessage,
  fetchReplies,
  replyInThread,
  verifySlackSignature,
  type SlackFile,
} from "@/lib/slack";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, storeImage } from "@/lib/storage";

/**
 * Slack → draft apartment.
 *
 * Post photos in the bot's channel (or DM it) with a caption giving the title
 * and nightly price. The photos go to storage, an unpublished apartment is
 * created, and the bot replies in the thread with a link to the draft in the
 * admin, where the description is written before publishing.
 *
 * Slack wants an answer within three seconds and retries otherwise, so the
 * request is acknowledged at once and the work runs in after(). Retries are
 * dropped: the first delivery is already being handled.
 *
 * Setup is in README, "Adding apartments from Slack".
 */

type SlackMessageEvent = {
  type: "message";
  subtype?: string;
  bot_id?: string;
  user?: string;
  text?: string;
  channel: string;
  channel_type?: string;
  ts: string;
  thread_ts?: string;
  files?: SlackFile[];
  /** A forwarded message arrives here, with its own text and files. */
  attachments?: { is_share?: boolean; text?: string; fallback?: string; files?: SlackFile[] }[];
};

/**
 * Photos and caption from the message and from anything forwarded in it.
 * Forwarding keeps the original's files and text inside an attachment, and
 * the message itself carries only what was typed while forwarding (often
 * nothing), so reading only the top level saw no photos and no title.
 * Typed text comes first: it is the newer word on what the flat is called.
 */
function collect(event: SlackMessageEvent) {
  const shared = event.attachments ?? [];
  return {
    files: [...(event.files ?? []), ...shared.flatMap((a) => a.files ?? [])],
    caption: [event.text, ...shared.map((a) => a.text || a.fallback)].filter(Boolean).join("\n"),
  };
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifySlackSignature(raw, request.headers)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }

  const payload = JSON.parse(raw);

  // Slack sends this once, when the Request URL is saved in the app settings.
  if (payload.type === "url_verification") {
    return NextResponse.json({ challenge: payload.challenge });
  }

  if (request.headers.get("x-slack-retry-num")) {
    return new NextResponse(null, { status: 200 });
  }

  const event = payload.event as SlackMessageEvent | undefined;
  if (payload.type === "event_callback" && event?.type === "message") {
    after(() =>
      handleMessage(event).catch((error) =>
        replyInThread(event.channel, event.ts, `Something went wrong: ${(error as Error).message}`).catch(
          (replyError) => console.error("Slack bot failed and could not say so", error, replyError),
        ),
      ),
    );
  }

  return new NextResponse(null, { status: 200 });
}

const HELP = [
  "Send the photos in one message, with the title and price as the caption:",
  "> Gold Crest Blue 1 bed, 15000",
].join("\n");

/** Typed in the thread of an earlier message to run it again. */
const RETRY = /^\s*(retry|try again|redo)\b/i;
/** Typed as a message to process every earlier photo message not yet saved. */
const CATCH_UP = /^\s*catch\s*up\b/i;

type Say = (text: string) => Promise<void>;

async function handleMessage(event: SlackMessageEvent) {
  // People's messages only: not the bot's own replies, not edits or deletions.
  if (event.bot_id || (event.subtype && event.subtype !== "file_share")) return;

  // SLACK_CHANNEL_ID is the team's shared upload channel. Anyone in it may
  // post photos, and chat there is left alone. Commands, direct messages and
  // any other channel need SLACK_ALLOWED_USERS.
  const home = process.env.SLACK_CHANNEL_ID;
  const inHome = Boolean(home) && event.channel === home;
  if (home && !inHome && event.channel_type !== "im") return;

  const text = event.text ?? "";
  const command = RETRY.test(text) ? "retry" : CATCH_UP.test(text) ? "catch-up" : null;

  // Conversation in a thread is ignored, except "retry", which processes the
  // message the thread hangs off: photos sent before a fix, or refused for a
  // reason since solved, get a second go without resending.
  const isReply = Boolean(event.thread_ts && event.thread_ts !== event.ts);
  if (isReply && command !== "retry") return;
  if (inHome && !command && !collect(event).files.length) return;

  const say: Say = (reply) => replyInThread(event.channel, event.thread_ts ?? event.ts, reply);

  const allowed = (process.env.SLACK_ALLOWED_USERS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const listed = Boolean(event.user && allowed.includes(event.user));
  if (!listed && !(inHome && !command)) {
    if (inHome) return;
    // Naming the sender's ID is what lets the owner finish setup: there is
    // no other easy place to find it.
    await say(
      allowed.length
        ? "Sorry, you're not on the list of people who can add apartments."
        : `I'm not set up yet. Add your Slack member ID \`${event.user}\` to SLACK_ALLOWED_USERS in Hostinger, then redeploy.`,
    );
    return;
  }

  if (command === "catch-up" && !isReply) {
    await catchUp(event.channel, event.ts, say);
    return;
  }

  if (isReply) {
    const original = await fetchMessage<SlackMessageEvent>(event.channel, event.thread_ts!);
    if (!original) {
      await say("I couldn't find the message this thread belongs to.");
      return;
    }
    await processMessage(original, say);
    return;
  }

  await processMessage(event, say);
}

/**
 * Every earlier photo message in the conversation that never became a draft,
 * oldest first, each answered in its own thread. Messages the bot already
 * saved are recognised by its "Saved … as a draft" reply and skipped, so
 * running it twice doesn't duplicate anything. Photos posted before the bot
 * joined a channel are exactly what this is for.
 */
async function catchUp(channel: string, before: string, say: Say) {
  const history = await fetchHistory<SlackMessageEvent & { reply_count?: number }>(channel, before);
  const pending: SlackMessageEvent[] = [];
  for (const message of history.reverse()) {
    if (message.bot_id || (message.subtype && message.subtype !== "file_share")) continue;
    if (!collect(message).files.length) continue;
    if (message.reply_count) {
      const replies = await fetchReplies<SlackMessageEvent>(channel, message.ts);
      if (replies.some((r) => r.bot_id && /as a draft/.test(r.text ?? ""))) continue;
    }
    pending.push(message);
  }

  if (!pending.length) {
    await say("Nothing to catch up on: every photo message here already has a draft.");
    return;
  }
  await say(`Found ${pending.length} photo message${pending.length === 1 ? "" : "s"} without a draft. Saving them now; each gets a reply in its own thread.`);

  let saved = 0;
  for (const message of pending) {
    const reply: Say = (text) => replyInThread(channel, message.ts, text);
    try {
      if (await processMessage(message, reply)) saved++;
    } catch (error) {
      await reply(`Something went wrong: ${(error as Error).message}`);
    }
  }
  await say(`Done: ${saved} of ${pending.length} saved as drafts. Review them in ${site.url}/admin/apartments`);
}

/** Turns one message into a draft. Returns whether a draft was made. */
async function processMessage(message: SlackMessageEvent, say: Say) {
  const { files, caption } = collect(message);
  const [buildings, existing] = await Promise.all([getBuildings(), getAllApartments()]);
  const parsed = parseCaption(caption, buildings);

  if (!files.length || !parsed.name) {
    // The shape, not the content, so the host's logs show what Slack sent.
    console.log("Slack bot: nothing usable", {
      subtype: message.subtype,
      files: message.files?.length ?? 0,
      attachments: message.attachments?.map((a) => ({ files: a.files?.length ?? 0, text: Boolean(a.text) })),
      text: Boolean(message.text),
    });
    await say(
      files.length
        ? `I got ${files.length} photo${files.length === 1 ? "" : "s"} but no title. ${HELP}`
        : `I didn't find any photos in that message. ${HELP}`,
    );
    return false;
  }

  // Photos, one at a time to keep memory flat.
  const images: string[] = [];
  const skipped: string[] = [];
  for (const file of files) {
    try {
      const { name: fileName, mimetype, bytes } = await downloadSlackFile(file);
      if (mimetype === "image/heic" || mimetype === "image/heif") {
        skipped.push(`${fileName}: HEIC photo. On iPhone, Settings → Camera → Formats → Most Compatible`);
      } else if (!ALLOWED_IMAGE_TYPES.includes(mimetype)) {
        skipped.push(`${fileName}: not a JPG, PNG, WebP or AVIF image`);
      } else if (bytes.byteLength > MAX_IMAGE_BYTES) {
        skipped.push(`${fileName}: ${(bytes.byteLength / 1024 / 1024).toFixed(1)}MB, over the 8MB limit`);
      } else {
        images.push(await storeImage(bytes, mimetype));
      }
    } catch (error) {
      skipped.push((error as Error).message);
    }
  }

  if (!images.length) {
    await say(`No photos could be saved, so no draft was made.\n• ${skipped.join("\n• ")}`);
    return false;
  }

  // A second "Gold Crest 1 bed" becomes gold-crest-1-bed-2 rather than failing.
  const taken = new Set(existing.map((a) => a.slug));
  const base = slugify(parsed.name) || "apartment";
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

  const bedrooms = parsed.bedrooms ?? 1;
  const row = await createApartment({
    slug,
    name: parsed.name,
    // Empty when the title names no building; the admin asks for one on save.
    buildingSlug: parsed.building?.slug ?? "",
    bedrooms,
    guests: Math.max(2, bedrooms * 2),
    area: parsed.area ?? 0,
    pricePkr: parsed.pricePkr,
    priceUsd: toUsd(parsed.pricePkr, existing),
    images,
    published: false,
  });

  const notes: string[] = [];
  if (!parsed.pricePkr) notes.push("No price found, so it's 0. Add it in the admin.");
  if (!parsed.building) notes.push("Pick the building in the admin.");
  for (const s of skipped) notes.push(`Skipped ${s}`);

  // catchUp() recognises a finished message by "as a draft" in this reply.
  await say(
    [
      `Saved *${parsed.name}* as a draft with ${images.length} photo${images.length === 1 ? "" : "s"}${
        parsed.pricePkr ? `, PKR ${parsed.pricePkr.toLocaleString("en-US")}/night` : ""
      }.`,
      notes.length ? `• ${notes.join("\n• ")}` : "",
      `${site.url}/admin/apartments/${row.id}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return true;
}

/**
 * The listing page shows "≈ $X per night". Rather than hard-code a rate, use
 * the one the existing listings were priced at (their median), so a new
 * draft agrees with its neighbours until someone changes it.
 */
function toUsd(pricePkr: number, existing: { pricePkr: number; priceUsd: number }[]) {
  const rates = existing
    .filter((a) => a.pricePkr > 0 && a.priceUsd > 0)
    .map((a) => a.pricePkr / a.priceUsd)
    .sort((a, b) => a - b);
  const rate = rates.length ? rates[Math.floor(rates.length / 2)] : 280;
  return Math.round(pricePkr / rate);
}
