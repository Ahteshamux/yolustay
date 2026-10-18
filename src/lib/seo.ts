import { site } from "@/data/site";

/**
 * The SEO fields, and what they fall back to when left empty.
 *
 * Every listing carries an optional SEO override (title, description, H1, per
 * image alt text). None of them are required — an empty field means "use the
 * default", and the defaults live here.
 *
 * The point of a single module is that the admin's Google preview and the
 * page's own <head> call the same function. If the preview promises
 * "Studio Suite at Penta Square, DHA Phase 5", that is the exact string the
 * page renders, not an approximation of it that drifts the first time either
 * side is edited.
 */

/* ── Length guidance ──────────────────────────────────────────────── */

/**
 * Google truncates a title around 60 characters and a description around 160,
 * both measured in pixels rather than characters — so these are guidance, not
 * validation. Nothing is rejected for being long; the counter just stops being
 * green. The server caps at a generous multiple, purely to stop a paste of an
 * entire article ending up in a <title>.
 */
export const SEO_LIMITS = {
  title: { good: 50, max: 60 },
  description: { good: 155, max: 160 },
} as const;

export type CounterTone = "good" | "warn" | "over";

/** Under `good` is green, up to `max` is amber, past `max` is red. */
export function counterTone(length: number, limit: { good: number; max: number }): CounterTone {
  if (length > limit.max) return "over";
  if (length >= limit.good) return "warn";
  return "good";
}

/* ── Fallbacks ────────────────────────────────────────────────────── */

/** Collapses whitespace and trims — what the editor typed is rarely tidy. */
function clean(value: string | null | undefined) {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

/** The first non-empty candidate, cleaned. Everything below is built on this. */
function firstOf(...candidates: (string | null | undefined)[]) {
  for (const candidate of candidates) {
    const value = clean(candidate);
    if (value) return value;
  }
  return "";
}

/**
 * What the shared SEO panel writes, on any table that has one.
 * Kept structural rather than importing a row type, so the same helpers serve
 * apartments, buildings and posts without three near-identical signatures.
 */
export type SeoFields = {
  seoTitle: string;
  seoDescription: string;
  seoH1: string;
  imageAlts: string[];
};

/**
 * What goes into `metadata.title`.
 *
 * A written SEO title is returned as `absolute`, which skips the root layout's
 * "%s · Yolu" template. That template is right for a page whose title is just
 * a name, but not for one someone has counted to 60 characters: appending
 * seven more silently pushes the end of it out of the search result. An empty
 * field keeps the template, so untouched listings read exactly as before.
 */
export function resolveTitleMetadata(seo: Pick<SeoFields, "seoTitle">, fallback: string) {
  const written = clean(seo.seoTitle);
  return written ? { absolute: written } : fallback;
}

/**
 * The same title as one string — what the browser tab ends up showing, and
 * what the admin preview renders. Mirrors the branch above: with the template
 * applied when it applies, and without it when it does not.
 */
export function resolveTitleText(seo: Pick<SeoFields, "seoTitle">, fallback: string) {
  const written = clean(seo.seoTitle);
  return written || `${clean(fallback)} · ${site.name}`;
}

/** The `<meta name="description">`. */
export function resolveSeoDescription(
  seo: Pick<SeoFields, "seoDescription">,
  fallback: string,
) {
  return firstOf(seo.seoDescription, fallback);
}

/* ── Live figures ─────────────────────────────────────────────────── */

/**
 * A building's live inventory, for SEO text that quotes it.
 *
 * Google Ads compares the ad with the landing page, so a meta description
 * that says "13 apartments from PKR 13,999" while the page lists 10 from
 * 13,900 is a mismatch, and the account was suspended once already. A number
 * typed into the description goes stale the first time a unit is added or
 * repriced, so the description carries a placeholder instead and the page
 * fills it on every render:
 *
 *   {count}  how many apartments are live in the building   → "10"
 *   {from}   the lowest nightly price among them             → "13,900"
 */
export type LiveFigures = { count: number; from: number };

/**
 * Fills {count} and {from}. Text that uses them with nothing live to count
 * comes back empty, so the caller falls back to the default rather than
 * publishing "0 apartments from PKR 0".
 */
export function withLiveFigures(text: string, figures: LiveFigures | undefined) {
  if (!/\{(count|from)\}/.test(text)) return text;
  if (!figures || figures.count === 0) return "";
  return text.replace(/\{(count|from)\}/g, (_, key: "count" | "from") =>
    key === "count" ? String(figures.count) : figures.from.toLocaleString("en-US"),
  );
}

/** The figures for one building, from its published units. */
export function liveFiguresFor(units: { pricePkr: number }[]): LiveFigures {
  return {
    count: units.length,
    from: units.length ? Math.min(...units.map((u) => u.pricePkr)) : 0,
  };
}

/**
 * The on-page `<h1>`.
 *
 * Falls back to the listing's own name rather than to the SEO title: a title
 * is written for a search result ("Studio Suite at Penta Square, DHA Phase 5
 * — from PKR 17,499"), and putting that at the top of the page reads as spam
 * to a visitor who is already on it.
 */
export function resolveH1(seo: Pick<SeoFields, "seoH1">, fallback: string) {
  return firstOf(seo.seoH1, fallback);
}

/**
 * Alt text for image `index`, falling back to a description of the listing.
 *
 * Never returns an empty string for a photo that carries meaning: an empty alt
 * tells a screen reader the image is decorative, which a listing photo is not.
 */
export function resolveImageAlt(
  seo: Pick<SeoFields, "imageAlts">,
  index: number,
  fallback: string,
) {
  return firstOf(seo.imageAlts?.[index], fallback);
}

/* ── Per-listing defaults ─────────────────────────────────────────── */

/**
 * What a listing's SEO falls back to, per table.
 *
 * These are called from two places: the page, to render its head and its H1,
 * and the admin's SEO panel, to grey out the same strings in the preview. That
 * is the whole reason they are functions in a shared module rather than inline
 * template literals in each file — the preview is a promise about what the
 * page will do, and it can only keep that promise by asking the same code.
 */
export type SeoDefaults = {
  title: string;
  description: string;
  h1: string;
  alt: (index: number) => string;
};

export function apartmentDefaults(input: {
  name: string;
  summary: string;
  bedroomLabel: string;
  buildingName: string;
  buildingArea: string;
}): SeoDefaults {
  const where = clean([input.buildingName, input.buildingArea].filter(Boolean).join(", "))
    || "Lahore";
  const name = clean(input.name) || "Apartment";

  return {
    title: `${name} at ${where}`,
    description:
      clean(input.summary) ||
      `${input.bedroomLabel} serviced apartment at ${where}. Daily housekeeping, backup power and 24/7 security, booked on WhatsApp.`,
    h1: name,
    alt: (index) =>
      index === 0 ? `${name} at ${where}` : `${name} at ${where} — photo ${index + 1}`,
  };
}

export function buildingDefaults(input: {
  name: string;
  area: string;
  city: string;
  blurb: string;
}): SeoDefaults {
  const name = clean(input.name) || "Building";
  const area = clean(input.area);
  const city = clean(input.city) || "Lahore";
  const where = [area, city].filter(Boolean).join(", ");

  return {
    title: `${name} apartments for rent — ${where}`,
    description:
      clean(
        [input.blurb, `Serviced apartments in ${name}, ${where} — nightly and monthly rates, booked on WhatsApp.`]
          .filter(Boolean)
          .join(" "),
      ),
    h1: name,
    alt: () => `${name}, ${where}`,
  };
}

export function postDefaults(input: { title: string; excerpt: string }): SeoDefaults {
  const title = clean(input.title) || "Post";

  return {
    title,
    description: clean(input.excerpt),
    h1: title,
    alt: () => title,
  };
}

/* ── Preview ──────────────────────────────────────────────────────── */

/**
 * The URL as Google renders it in a result — host first, then the path in
 * breadcrumbs. `https://yolustay.com/apartments/penta-studio-suite` becomes
 * "yolustay.com › apartments › penta-studio-suite".
 */
export function breadcrumbUrl(path: string) {
  const host = site.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const segments = path.split("/").filter(Boolean);
  return [host, ...segments].join(" › ");
}

/** Google cuts the text off rather than wrapping it to a third line. */
export function truncateForPreview(value: string, max: number) {
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}
