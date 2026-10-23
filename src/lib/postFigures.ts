/**
 * Live apartment prices inside blog posts.
 *
 * Posts are HTML in the database, written once and rarely revisited, so a
 * price typed into one is wrong the first time that unit is repriced. Two
 * posts quoted units at prices that no longer existed (and one unit that
 * never did), which is exactly the ad-versus-site mismatch Google Ads
 * suspended the account for. A post names the unit instead and the page
 * fills in its current price on every render:
 *
 *   {price:slug}       the nightly rate                     → "13,900"
 *   {nights:slug:10}   the nightly rate × 10                → "139,000"
 *   {monthly:slug}     30 nights at 15% to 10% off,
 *                      rounded to the nearest 500           → "354,500–375,500"
 *   {buildings}        buildings with a published unit      → "seven"
 *
 * The building count is the same one /buildings shows, so a post can't say
 * "seven buildings" after an eighth goes live.
 *
 * The 10 to 15 percent monthly discount is the stated policy on
 * /monthly-rental-apartments-lahore.
 *
 * A slug that is not published renders "on request" rather than a number
 * nobody can book.
 */

import { countWord } from "./format";

type Unit = { slug: string; pricePkr: number };

const TOKEN = /\{(price|nights|monthly):([a-z0-9-]+)(?::(\d+))?\}/g;

const pkr = (n: number) => n.toLocaleString("en-US");
const nearest500 = (n: number) => Math.round(n / 500) * 500;

export function fillPostFigures(html: string, units: Unit[], buildingCount: number) {
  if (!html.includes("{")) return html;
  const bySlug = new Map(units.map((u) => [u.slug, u.pricePkr]));

  return html
    .replaceAll("{buildings}", countWord(buildingCount).toLowerCase())
    .replace(TOKEN, (_, kind: string, slug: string, n?: string) => {
      const price = bySlug.get(slug);
      if (!price) return "on request";
      if (kind === "price") return pkr(price);
      if (kind === "nights") return pkr(price * Number(n ?? 1));
      const month = price * 30;
      return `${pkr(nearest500(month * 0.85))} to ${pkr(nearest500(month * 0.9))}`;
    });
}
