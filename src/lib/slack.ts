import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The few Slack Web API calls the apartment bot needs. Plain fetch: three
 * endpoints don't justify an SDK.
 */

/** A file as it appears on a Slack message event. */
export type SlackFile = {
  id: string;
  name?: string;
  mimetype?: string;
  size?: number;
  url_private_download?: string;
  /** "check_file_info" means the event left the details out; ask files.info. */
  file_access?: string;
};

/**
 * Proves a request came from Slack: an HMAC of the raw body with the app's
 * signing secret. Anyone can find /api/slack, so nothing is read before this
 * passes. Requests older than five minutes are refused to stop replays.
 */
export function verifySlackSignature(rawBody: string, headers: Headers) {
  const secret = process.env.SLACK_SIGNING_SECRET;
  const timestamp = headers.get("x-slack-request-timestamp");
  const signature = headers.get("x-slack-signature");
  if (!secret || !timestamp || !signature) return false;

  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 60 * 5) return false;

  const expected =
    "v0=" + createHmac("sha256", secret).update(`v0:${timestamp}:${rawBody}`).digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function slackApi<T>(method: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as { ok: boolean; error?: string } & T;
  if (!json.ok) throw new Error(`Slack ${method} failed: ${json.error}`);
  return json;
}

/** Replies in the thread under the message that was sent. */
export async function replyInThread(channel: string, threadTs: string, text: string) {
  await slackApi("chat.postMessage", { channel, thread_ts: threadTs, text });
}

/** A read-only Web API call. Reads take query parameters, not JSON. */
async function slackGet<T>(method: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`https://slack.com/api/${method}?${new URLSearchParams(params)}`, {
    headers: { Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}` },
  });
  const json = (await res.json()) as { ok: boolean; error?: string } & T;
  if (!json.ok) throw new Error(`Slack ${method} failed: ${json.error}`);
  return json;
}

type Page<T> = { messages?: T[]; response_metadata?: { next_cursor?: string } };

/*
 * Reading history needs the history scopes (channels:history, groups:history,
 * im:history), which the bot already has to receive messages at all.
 */

/** One earlier message, for "retry" in its thread. */
export async function fetchMessage<T extends { ts: string }>(channel: string, ts: string) {
  const page = await slackGet<Page<T>>("conversations.history", {
    channel,
    latest: ts,
    inclusive: "true",
    limit: "1",
  });
  return page.messages?.find((m) => m.ts === ts);
}

/** Top-level messages before `before`, newest first, for "catch up". */
export async function fetchHistory<T>(channel: string, before: string, max = 1000) {
  const messages: T[] = [];
  let cursor = "";
  do {
    const page = await slackGet<Page<T>>("conversations.history", {
      channel,
      latest: before,
      limit: "200",
      ...(cursor && { cursor }),
    });
    messages.push(...(page.messages ?? []));
    cursor = page.response_metadata?.next_cursor ?? "";
  } while (cursor && messages.length < max);
  return messages;
}

/** The replies in one thread (the first entry is the parent). */
export async function fetchReplies<T>(channel: string, ts: string) {
  const page = await slackGet<Page<T>>("conversations.replies", { channel, ts, limit: "200" });
  return page.messages ?? [];
}

/** Fills in a file whose event payload left out the download URL. */
async function fileInfo(file: SlackFile): Promise<SlackFile> {
  if (file.url_private_download && file.mimetype) return file;
  const res = await fetch(`https://slack.com/api/files.info?file=${encodeURIComponent(file.id)}`, {
    headers: { Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}` },
  });
  const json = (await res.json()) as { ok: boolean; error?: string; file?: SlackFile };
  if (!json.ok || !json.file) throw new Error(`Slack files.info failed: ${json.error}`);
  return json.file;
}

/** Downloads a shared file. Private URLs need the bot token (files:read). */
export async function downloadSlackFile(file: SlackFile) {
  const full = await fileInfo(file);
  if (!full.url_private_download) throw new Error(`${full.name ?? full.id}: no download link`);

  const res = await fetch(full.url_private_download, {
    headers: { Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}` },
  });
  const type = res.headers.get("content-type")?.split(";")[0] ?? "";
  // Without files:read Slack answers with its HTML sign-in page, not an error.
  if (!res.ok || type.startsWith("text/html")) {
    throw new Error(`${full.name ?? full.id}: download refused — does the app have the files:read scope?`);
  }

  return {
    name: full.name ?? full.id,
    mimetype: full.mimetype ?? type,
    bytes: await res.arrayBuffer(),
  };
}

/*
 * Invoices (/invoice). These need three more scopes than the apartment bot:
 * commands (the slash command), im:write (to find the DM with the person)
 * and files:write (to send the PDF).
 */

/** Opens a modal. Must happen within three seconds of the slash command. */
export async function openView(triggerId: string, view: Record<string, unknown>) {
  const res = await slackApi<{ view: { id: string } }>("views.open", { trigger_id: triggerId, view });
  return res.view.id;
}

/** Replaces what an open modal shows. Not bound by the three seconds. */
export async function updateView(viewId: string, view: Record<string, unknown>) {
  await slackApi("views.update", { view_id: viewId, view });
}

/**
 * Answers a slash command through its response_url, which stays valid for 30
 * minutes, so it still arrives after Slack has given up on the request itself.
 */
export async function respondLater(responseUrl: string, body: Record<string, unknown>) {
  const res = await fetch(responseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Slack response_url failed: ${res.status}`);
}

/** The direct-message channel between the bot and one person. */
async function dmChannel(userId: string) {
  const res = await slackApi<{ channel: { id: string } }>("conversations.open", { users: userId });
  return res.channel.id;
}

/** Posts a plain message to someone's DM with the bot. */
export async function messageUser(userId: string, text: string) {
  await slackApi("chat.postMessage", { channel: await dmChannel(userId), text });
}

/**
 * Sends a file to someone's DM with the bot. Slack's upload is three steps:
 * ask for an upload URL, send the bytes there, then share the file.
 */
export async function sendFileToUser(userId: string, fileName: string, bytes: Uint8Array, comment: string) {
  const channel = await dmChannel(userId);

  // This one takes form fields, not JSON.
  const res = await fetch("https://slack.com/api/files.getUploadURLExternal", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}` },
    body: new URLSearchParams({ filename: fileName, length: String(bytes.byteLength) }),
  });
  const ticket = (await res.json()) as { ok: boolean; error?: string; upload_url: string; file_id: string };
  if (!ticket.ok) throw new Error(`Slack files.getUploadURLExternal failed: ${ticket.error}`);

  const upload = await fetch(ticket.upload_url, {
    method: "POST",
    headers: { "Content-Type": "application/pdf" },
    body: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
  });
  if (!upload.ok) throw new Error(`Slack file upload failed: HTTP ${upload.status}`);

  await slackApi("files.completeUploadExternal", {
    files: [{ id: ticket.file_id, title: fileName }],
    channel_id: channel,
    initial_comment: comment,
  });
}
