/**
 * Publishes the Gold Crest teal one-bed, 9 Nov 2026. Held back from
 * publish-drafts-nov9.ts because its photos showed teal and cream lounges; the
 * owner confirmed teal is current and removed the cream photo in the admin.
 * Floor area stays 0 until the owner gives it. PKR is left as entered; USD was
 * empty, so it is converted at the current rate, as the owner asked.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-gold-crest-teal-nov9.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-gold-crest-teal-nov9.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const apply = process.argv.includes("--apply");
const DRAFT = "luxury-one-bed-gold-crest";
const name = "Gold Crest 1BHK Teal";
const slug = "gold-crest-1bhk-teal";
const seoTitle = "Teal 1-Bed Apartment with Balcony in Gold Crest, DHA Phase 4";
const seoFocusKeyword = "luxury 1 bed apartment with balcony gold crest";
const seoDescription =
  "Luxury 1 bed apartment in DHA at Gold Crest with teal velvet sofas, a cream bedroom and a balcony view over Lahore. Sleeps two, no deposit on standard stays.";
const summary = "Teal velvet sofas, a cream bedroom and a balcony high over the city with two cane chairs, at Gold Crest.";
const description = `Sit down in the lounge and you are on teal velvet. There are teal sofas and armchairs around a glass and gold coffee table, and a big TV on a marble style wall. On the balcony you get two cane chairs, a small round table and a long view over Lahore from high up. The table for four is by the kitchen, which has white cupboards, a flat hob, a microwave and a washing machine. The bedroom is all cream, with a padded headboard, gold circles on the wall, its own TV and a big window with the city in it. The bathroom has a glass shower and a bowl basin on a granite counter. One bedroom, one bathroom, sleeps two.

If you want a luxury 1 bed apartment in DHA with a balcony, this is the one to look at. Gold Crest Mall is right downstairs, the DHA Phase 4 commercial area is about 3 minutes away and the airport is 15 minutes at most. Housekeeping comes every day, and there is no deposit on standard stays.`;
const amenities = [
  "Separate bedroom",
  "Teal velvet sofas",
  "Balcony with city view",
  "Round dining table for four",
  "Flat glass hob",
  "Built-in microwave",
  "Washing machine",
  "Glass shower",
  "High-speed Wi-Fi",
  "Smart TV",
  "Air conditioning",
  "Backup power",
  "Daily housekeeping",
  "24/7 reception & security",
  "Covered parking",
  "Lift access",
];
/** Indexes into the seven photos left after the owner removed the cream one. */
const photoOrder = [0, 4, 2, 1, 5, 3, 6];
const imageAlts = [
  "Lounge with teal velvet sofas in a one-bedroom Gold Crest apartment, DHA Phase 4",
  "Cream bedroom with a padded headboard and a big window over the city",
  "Balcony with two cane chairs, a round table and a view over Lahore",
  "Large TV on a marble style wall with wood slats, bedroom door beside it",
  "Bedroom with gold circles on the wall and a TV by the window",
  "Round marble table for four beside the white kitchen and washing machine",
  "Bathroom with a glass shower and a bowl basin on a granite counter",
];

const BANNED = /\b(modern|contemporary|stylish|elegant|thoughtfully|welcoming|ideal|perfect|nestled|boasts|premium|state-of-the-art|airbnb|monthly|official)\b/i;
const opener = (t: string) => t.trim().split(/\s+/).slice(0, 2).join(" ").toLowerCase();

async function main() {
  const rows = await db.select().from(apartments);
  const row = rows.find((r) => r.slug === DRAFT);
  if (!row || row.published) throw new Error(`${DRAFT}: not a draft any more`);
  const problems: string[] = [];
  if (rows.some((r) => r.slug === slug)) problems.push("slug in use");
  if (rows.some((r) => r.seoFocusKeyword.trim().toLowerCase() === seoFocusKeyword)) problems.push("focus keyword in use");
  const words = description.trim().split(/\s+/).length;
  if (words < 100 || words > 180) problems.push(`description ${words} words`);
  if (description.split(/\n\s*\n/).length !== 2) problems.push("description should be two paragraphs");
  if (summary.length > 125) problems.push(`summary ${summary.length}`);
  if (seoDescription.length < 140 || seoDescription.length > 160) problems.push(`meta ${seoDescription.length}`);
  if (seoTitle.length > 60) problems.push(`title ${seoTitle.length}`);
  for (const t of [summary, description, seoDescription, seoTitle, name, ...amenities, ...imageAlts]) {
    const hit = t.match(BANNED);
    if (hit) problems.push(`uses "${hit[0]}"`);
    if (/[—–]| - /.test(t)) problems.push(`dash in "${t.slice(0, 40)}"`);
  }
  for (const r of rows.filter((x) => x.id !== row.id)) {
    for (const t of [r.summary, r.description]) {
      if (t && (opener(t) === opener(summary) || opener(t) === opener(description))) problems.push(`opens like ${r.slug}`);
    }
  }
  const n = row.images.length;
  if (photoOrder.length !== n || new Set(photoOrder).size !== n || photoOrder.some((i) => i >= n)) problems.push(`photo order vs ${n} images`);
  if (imageAlts.length !== n) problems.push(`${imageAlts.length} alts for ${n} images`);
  console.log(`${DRAFT} -> /apartments/${slug} (${words} words, summary ${summary.length}, meta ${seoDescription.length}, title ${seoTitle.length})`);
  if (problems.length) {
    console.error("PROBLEMS:\n" + problems.join("\n"));
    process.exit(1);
  }
  if (!apply) {
    console.log("All checks passed. Dry run, pass --apply to write.");
    process.exit(0);
  }
  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `publish-gold-crest-teal.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(row, null, 2));
  console.log(`Backup: ${file}`);
  await db
    .update(apartments)
    .set({
      slug,
      name,
      buildingSlug: "gold-crest",
      seoTitle,
      seoH1: name,
      seoFocusKeyword,
      seoDescription,
      summary,
      description,
      amenities,
      images: photoOrder.map((i) => row.images[i]),
      imageAlts,
      priceUsd: 63, // PKR 17,500 at 276.577812, 9 Nov 2026, owner asked for the current rate
      published: true,
      updatedAt: new Date(),
    })
    .where(eq(apartments.id, row.id));
  console.log("Published.");
  process.exit(0);
}

main();
