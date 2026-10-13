/** "Studio" reads better than "0 bed" everywhere it appears. */
export function bedroomLabel(bedrooms: number) {
  return bedrooms === 0 ? "Studio" : `${bedrooms} Bed`;
}

/**
 * "Penta Square Studio!" → "penta-square-studio"
 *
 * Shared rather than server-only because the admin's SEO panel previews the
 * slug it is about to generate. Two implementations would eventually disagree,
 * and the one the editor was shown is the one they trusted.
 */
export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** 6 → "Six", for headings. Past ten the digits read better anyway. */
export function countWord(n: number) {
  return COUNT_WORDS[n] ?? String(n);
}
