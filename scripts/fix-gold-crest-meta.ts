/**
 * Replaces the Gold Crest meta description, 18 Oct 2026.
 *
 * The stored text said "13 serviced apartments … from PKR 13,999 a night"
 * while the page listed 10 from 13,900, and the Google Ads ad landing there
 * says "Nightly From PKR 13,900". The new text uses {count} and {from}
 * (src/lib/seo.ts, withLiveFigures), which the page fills from its live units,
 * so it cannot drift again.
 *
 * "Studios to 3-bed" became "1 to 3 bedrooms": no Gold Crest unit is recorded
 * as a studio (the Studio Suite is saved as one bedroom), so the cards on the
 * page never say "Studio".
 *
 * Deploy the code first: before it, the page would print the braces literally.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-gold-crest-meta.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-gold-crest-meta.ts --apply
 */
import { writeFileSync } from "node:fs";
import { and, eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings } from "../src/db/schema";
import { liveFiguresFor, withLiveFigures } from "../src/lib/seo";

const apply = process.argv.includes("--apply");

const seoDescription =
  "{count} serviced apartments in Gold Crest, DHA Phase 4 Lahore, 1 to 3 bedrooms, from PKR {from} a night. Daily housekeeping, backup power. Book on WhatsApp.";

async function main() {
  const [row] = await db.select().from(buildings).where(eq(buildings.slug, "gold-crest"));
  if (!row) throw new Error("gold-crest not found");
  const units = await db
    .select()
    .from(apartments)
    .where(and(eq(apartments.buildingSlug, "gold-crest"), eq(apartments.published, true)));

  const rendered = withLiveFigures(seoDescription, liveFiguresFor(units));
  console.log(`stored now : ${row.seoDescription}`);
  console.log(`stored next: ${seoDescription}`);
  console.log(`renders as : ${rendered} (${rendered.length} chars)`);

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    process.exit(0);
  }

  const backup = `scripts/fix-gold-crest-meta.backup-${Date.now()}.json`;
  writeFileSync(backup, JSON.stringify({ slug: row.slug, seoDescription: row.seoDescription }, null, 2));
  await db.update(buildings).set({ seoDescription, updatedAt: new Date() }).where(eq(buildings.id, row.id));
  console.log(`\nBackup: ${backup}\nWritten.`);
  process.exit(0);
}

main();
