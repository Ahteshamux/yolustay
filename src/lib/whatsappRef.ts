/**
 * The "Ref:" line added to the end of a pre-filled WhatsApp message, such as
 * "Ref: GC1-AD". It tells you which listing a chat is about and how the
 * visitor found the site, so you can note which chats became bookings and
 * work out a booking rate for each source. GA4 can count taps but never
 * bookings.
 *
 * The message above the line is never changed; it still identifies the ad.
 *
 * Source codes:
 *   AD  Google Ads click (gclid / gbraid / wbraid / gad_source, or a paid utm_medium)
 *   GO  search engine, unpaid (Google, Bing, Yahoo, DuckDuckGo…)
 *   AI  AI assistant (ChatGPT, Perplexity, Gemini, Copilot, Claude…)
 *   SO  social (Facebook, Instagram, TikTok, X, YouTube…)
 *   RF  any other website linking here
 *   DI  direct: typed, bookmarked, or no referrer
 */

export type RefSource = "AD" | "GO" | "AI" | "SO" | "RF" | "DI";

/** Listing code from building name and bedrooms: Gold Crest, 1 bed → GC1; studio → GCS. */
export function listingRefCode(buildingName: string | undefined, bedrooms?: number) {
  const name = (buildingName ?? "").trim();
  const words = name.split(/\s+/).filter(Boolean);
  let initials =
    words.length > 1
      ? words.map((w) => w[0]).join("")
      : (name.match(/[A-Z]/g) ?? []).length > 1
        ? name.match(/[A-Z]/g)!.join("")
        : name.slice(0, 2);
  initials = initials.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
  if (!initials) return undefined;
  if (bedrooms === undefined) return initials;
  return initials + (bedrooms === 0 ? "S" : String(bedrooms));
}

const AI_HOSTS = [
  "chatgpt.com", "chat.openai.com", "openai.com", "perplexity.ai", "gemini.google.com",
  "bard.google.com", "copilot.microsoft.com", "claude.ai", "you.com", "phind.com",
  "meta.ai", "deepseek.com", "grok.com",
];
const SEARCH_HOSTS = [
  /(^|\.)google\.[a-z.]+$/, /(^|\.)bing\.com$/, /(^|\.)yahoo\.[a-z.]+$/,
  /(^|\.)duckduckgo\.com$/, /(^|\.)yandex\.[a-z.]+$/, /(^|\.)baidu\.com$/,
  /(^|\.)ecosia\.org$/, /(^|\.)brave\.com$/,
];
const SOCIAL_HOSTS = [
  "facebook.com", "fb.com", "instagram.com", "t.co", "x.com", "twitter.com", "tiktok.com",
  "linkedin.com", "lnkd.in", "youtube.com", "pinterest.com", "reddit.com", "threads.net",
  "snapchat.com",
];

const endsWithHost = (host: string, list: string[]) =>
  list.some((h) => host === h || host.endsWith(`.${h}`));

/** Works out the source from the landing URL and the referrer. */
export function detectSource(search: string, referrer: string, ownHost: string): RefSource {
  const params = new URLSearchParams(search);
  if (["gclid", "gbraid", "wbraid", "gad_source"].some((k) => params.has(k))) return "AD";
  const medium = (params.get("utm_medium") ?? "").toLowerCase();
  if (["cpc", "ppc", "paid", "paidsearch", "paid_search"].includes(medium)) return "AD";

  const utmSource = (params.get("utm_source") ?? "").toLowerCase();
  if (utmSource && (endsWithHost(utmSource, AI_HOSTS) || /chatgpt|perplexity|gemini|copilot|claude/.test(utmSource))) {
    return "AI";
  }

  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : "";
  } catch {
    host = "";
  }
  host = host.replace(/^www\./, "");
  if (!host || host === ownHost.replace(/^www\./, "")) return "DI";
  if (endsWithHost(host, AI_HOSTS)) return "AI";
  if (SEARCH_HOSTS.some((re) => re.test(host))) return "GO";
  if (endsWithHost(host, SOCIAL_HOSTS)) return "SO";
  return "RF";
}

const REF_LINE = /\n*Ref: [A-Z0-9-]+\s*$/;

/** Adds (or replaces) the Ref line at the end of a wa.me link's message. */
export function withRef(href: string, ref: string) {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  const text = url.searchParams.get("text");
  // Links without a pre-filled message (footer, contact number) stay as they are.
  if (text === null) return href;
  // Everything the visitor would have seen stays exactly as written.
  const base = text.replace(REF_LINE, "");
  return `${url.origin}${url.pathname}?text=${encodeURIComponent(`${base}\n\nRef: ${ref}`)}`;
}
