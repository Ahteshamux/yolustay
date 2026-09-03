/**
 * Unpublishes every apartment that has no photo.
 *
 * A listing with no picture and two sentences of text is the reason Google
 * reported fifteen pages as "Discovered - currently not indexed": there is
 * nothing on the page worth indexing, and a crowd of near-identical thin
 * pages drags down how much of the site gets crawled at all.
 *
 * Unpublished rather than deleted, so the descriptions, prices and amenity
 * lists survive. Add photos in the admin and switch Published back on.
 *
 * NOTE — the site will not change until the cache is flushed.
 *
 * Pages read through unstable_cache with a one-hour life, and the tag is only
 * invalidated by the admin's save actions. A script writing straight to the
 * database is invisible to that, so the old data keeps serving for up to an
 * hour. To apply it now: open any listing in /admin, press Save, and the tag
 * is refreshed. A redeploy does it too.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/unpublish-photoless-apartments.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(apartments);
  const targets = rows.filter((r) => r.images.length === 0 && r.published);

  for (const row of targets) {
    console.log(`${dryRun ? "would unpublish" : "unpublished"}: ${row.slug}`);
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ published: false, featured: false, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
  }

  const left = rows.length - targets.length;
  console.log(`\n${targets.length} unpublished, ${left} still live.`);
  console.log("Their text and prices are kept. Add photos, tick Published, and they return.");

  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});
