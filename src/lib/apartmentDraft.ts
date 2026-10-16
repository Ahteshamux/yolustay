import "server-only";
import type { BuildingRow } from "@/db/schema";

/**
 * Reads the caption sent with apartment photos from Slack. People type these
 * on a phone, so every form below is accepted:
 *
 *   Gold Crest Blue 1 bed, 15000
 *   Penta Square studio
 *   Rs 9,500
 *   Opal Vista 2BHK 18k 1100 sqft
 *
 * If a building is named it is filled in; otherwise the draft has none and
 * the admin asks for one before it can be saved.
 */

export type ParsedCaption = {
  name: string;
  pricePkr: number;
  building: BuildingRow | undefined;
  bedrooms: number | undefined;
  area: number | undefined;
};

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function parseCaption(caption: string, buildings: BuildingRow[]): ParsedCaption {
  // Slack escapes &, < and > in message text.
  const text = caption.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

  // Size first, so "1100 sqft" is never mistaken for a price.
  let area: number | undefined;
  const AREA = /(\d[\d,]*)\s*(?:sq\.?\s*ft|sqft|sft|square\s*feet)\b/gi;
  const withoutArea = text.replace(AREA, (_, n: string) => {
    area = Number(n.replace(/,/g, ""));
    return " ";
  });

  // The price is the largest amount of 1,000 or more: "2 bed" and "Phase 5"
  // stay part of the name. "18k" means 18,000.
  let pricePkr = 0;
  const PRICE = /(?:pkr|rs\.?)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\b(?:\s*(?:pkr|rs|\/-|per\s*night|\/\s*night|a\s*night))*/gi;
  const withoutPrice = withoutArea.replace(PRICE, (match, n: string, k: string | undefined) => {
    const value = Math.round(Number(n.replace(/,/g, "")) * (k ? 1000 : 1));
    if (value < 1000) return match;
    pricePkr = Math.max(pricePkr, value);
    return " ";
  });

  // The name is the first line left with any words in it.
  const name =
    withoutPrice
      .split("\n")
      .map((line) => line.replace(/\s+/g, " ").replace(/^[\s,.\-–:]+|[\s,.\-–:]+$/g, ""))
      .find((line) => /[a-z]/i.test(line)) ?? "";

  // Longest name first, so "Gold Crest Tower" would beat "Gold Crest".
  const haystack = squash(text);
  const building = [...buildings]
    .sort((a, b) => b.name.length - a.name.length)
    .find((b) => haystack.includes(squash(b.name)) || haystack.includes(squash(b.slug)));

  let bedrooms: number | undefined;
  if (/\bstudio\b/i.test(text)) bedrooms = 0;
  const beds = text.match(/(\d)\s*-?\s*(?:bed(?:room)?s?|bhk|br)\b/i);
  if (beds) bedrooms = Number(beds[1]);

  return { name, pricePkr, building, bedrooms, area };
}
