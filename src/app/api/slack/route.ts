import { after, NextResponse } from "next/server";
import { createApartment, getAllApartments, getBuildings } from "@/db/queries";
import { site } from "@/data/site";
import { parseCaption } from "@/lib/apartmentDraft";
import { slugify } from "@/lib/format";
import {
  downloadSlackFile,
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

async function handleMessage(event: SlackMessageEvent) {
  // Only people's top-level messages: not the bot's own replies, not edits or
  // deletions, and not conversation in a thread.
  if (event.bot_id || (event.subtype && event.subtype !== "file_share")) return;
  if (event.thread_ts && event.thread_ts !== event.ts) return;

  const channel = process.env.SLACK_CHANNEL_ID;
  if (channel && event.channel !== channel && event.channel_type !== "im") return;

  const say = (text: string) => replyInThread(event.channel, event.ts, text);

  const allowed = (process.env.SLACK_ALLOWED_USERS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!event.user || !allowed.includes(event.user)) {
    // Naming the sender's ID is what lets the owner finish setup: there is
    // no other easy place to find it.
    await say(
      allowed.length
        ? "Sorry, you're not on the list of people who can add apartments."
        : `I'm not set up yet. Add your Slack member ID \`${event.user}\` to SLACK_ALLOWED_USERS in Hostinger, then redeploy.`,
    );
    return;
  }

  const { files, caption } = collect(event);
  const [buildings, existing] = await Promise.all([getBuildings(), getAllApartments()]);
  const parsed = parseCaption(caption, buildings);

  if (!files.length || !parsed.name) {
    // The shape, not the content, so the host's logs show what Slack sent.
    console.log("Slack bot: nothing usable", {
      subtype: event.subtype,
      files: event.files?.length ?? 0,
      attachments: event.attachments?.map((a) => ({ files: a.files?.length ?? 0, text: Boolean(a.text) })),
      text: Boolean(event.text),
    });
    await say(
      files.length
        ? `I got ${files.length} photo${files.length === 1 ? "" : "s"} but no title. ${HELP}`
        : `I didn't find any photos in that message. ${HELP}`,
    );
    return;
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
    return;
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
