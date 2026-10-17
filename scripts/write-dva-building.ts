/**
 * Fills the Defence View Apartments (DVA) building, added in the admin on
 * 17 Oct 2026 with a name, an area and one line of copy.
 *
 * Only facts that a live source confirms are used:
 *   - developer, five towers of ground + 7 floors, studio to 3-bed:
 *     ehsan-enterprises.com/dva-defence-view-apartments-lahore-payment-plan
 *   - KK Block, Shanghai Road, opposite DHA Phase 4: the same page, Zameen and
 *     raabty.com
 *   - sizes: the 22 Zameen rental listings for the building on 17 Oct 2026
 *     (studios 625–640 sq ft, two-beds 1,206–1,250, one three-bed at 1,850)
 *
 * A research report supplied the same day was NOT used. Its developer page and
 * brochure links return 404, its listing links are placeholders
 * (airbnb.com/rooms/12345678, dawn.com/news/xxxx), its sizes are half what
 * the live listings show, and it puts Mayo Hospital 2 km from DHA Phase 4.
 *
 * Not claimed until the owner confirms them for this building: a generator
 * that runs the AC, reception, the pool and gym the developer advertises.
 *
 * The building stays off the site until it has a published apartment
 * (getCachedBuildingsWithInventory), so this can be written ahead of the units.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/write-dva-building.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/write-dva-building.ts --apply
 */
import { writeFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { buildings } from "../src/db/schema";

const apply = process.argv.includes("--apply");
const slug = "defence-view-apartments-dva";

const next = {
  // The pipe in "Defence View Apartments | DVA" ended up in every default
  // title and breadcrumb built from the name.
  // 17 Oct: shortened again. Name and area print side by side on every card
  // and in the search filters ("DEFENCE VIEW (DVA) · SHANGHAI ROAD"). The
  // area must not start with "DHA": src/lib/areas.ts would then put DVA on
  // the DHA page, which it is not part of. The full name stays in the title,
  // H1 and about text, where people searching for it will see it.
  name: "Defence View (DVA)",
  area: "Shanghai Road",
  blurb: "Studios to three-bedrooms in five towers on Shanghai Road, directly opposite DHA Phase 4.",
  about:
    "Defence View Apartments, known locally as DVA, is a residential complex of five towers, each ground plus seven floors, built by Dupak Developers in KK Block on Shanghai Road, directly across from DHA Phase 4. Layouts run from studios to three-bedrooms, and the flats are roomier than the price band suggests: studios here are typically around 625 sq ft and two-bedrooms about 1,230. Lahore Ring Road is close by, which makes it a practical base for anyone splitting time between DHA and the rest of the city.",
  nearby: [
    "DHA Phase 4 — directly opposite",
    "Lahore Ring Road — close by",
    "KK Block, Shanghai Road",
  ],
  seoFocusKeyword: "defence view apartments lahore",
  seoTitle: "Defence View Apartments (DVA) Lahore — Daily & Monthly",
  seoDescription:
    "Furnished apartments in Defence View Apartments (DVA), Shanghai Road, opposite DHA Phase 4 Lahore. Studios to 3-bed, by the night or month, on WhatsApp.",
  seoH1: "Defence View Apartments (DVA), Opposite DHA Phase 4",
};

async function main() {
  if (next.seoTitle.length > 60) throw new Error(`title ${next.seoTitle.length} chars`);
  if (next.seoDescription.length > 160) throw new Error(`description ${next.seoDescription.length} chars`);

  const [row] = await db.select().from(buildings).where(eq(buildings.slug, slug));
  if (!row) throw new Error(`${slug} not found`);

  for (const [field, to] of Object.entries(next)) {
    const from = row[field as keyof typeof row];
    if (JSON.stringify(from) !== JSON.stringify(to)) {
      console.log(`${field}\n    - ${JSON.stringify(from)}\n    + ${JSON.stringify(to)}`);
    }
  }

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    process.exit(0);
  }

  const backup = `scripts/write-dva-building.backup-${Date.now()}.json`;
  writeFileSync(backup, JSON.stringify(row, null, 2));
  await db.update(buildings).set({ ...next, updatedAt: new Date() }).where(eq(buildings.id, row.id));
  console.log(`\nBackup: ${backup}\nWritten.`);
  process.exit(0);
}

main();
