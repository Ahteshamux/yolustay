/**
 * Unpublishes live listings whose photos are placeholders.
 *
 * Their image paths point at files that were never uploaded, so the page
 * renders the branded placeholder. A listing with no picture is the weakest
 * page on the site and most of what Google reported as discovered but not
 * indexed.
 *
 * Unpublished, not deleted: the text, prices and amenities stay. The dead
 * paths are cleared at the same time so the admin's "no photos" warning can
 * finally see them, and featured is cleared so a hidden listing does not keep
 * its slot on the home page.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/unpublish-placeholder-listings.ts [--dry-run]
 */
import { existsSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings } from "../src/db/schema";

/** A local path with no file behind it renders a placeholder. */
const isDead = (url: string) =>
  url.startsWith("/") && !existsSync("public" + decodeURIComponent(url.split("?")[0]));

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(apartments);
  const targets = rows.filter(
    (a) => a.published && (a.images.length === 0 || a.images.every(isDead)),
  );

  for (const row of targets) {
    console.log(`${dryRun ? "would hide" : "hidden"}: ${row.slug} (${row.images.length} dead path(s))`);
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ published: false, featured: false, images: [], updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
  }

  // Compare by slug. In a dry run the rows come back from a fresh query, so
  // object identity never matches and the projected after-state was simply the
  // before-state wearing a different label.
  const hidden = new Set(targets.map((t) => t.slug));
  const after = await db.select().from(apartments);
  const live = after.filter((a) => a.published && !(dryRun && hidden.has(a.slug)));

  console.log(`\n${targets.length} unpublished, ${live.length} still live.`);

  const bs = await db.select().from(buildings);
  console.log("\nlive listings per building afterwards:");
  for (const b of bs) {
    const n = live.filter((a) => a.buildingSlug === b.slug).length;
    console.log(`  ${b.slug.padEnd(14)} ${String(n).padStart(2)}${n === 0 ? "   <- building page will list none" : ""}`);
  }

  if (!dryRun) {
    const stillBad = live.filter((a) => a.images.length === 0 || a.images.every(isDead));
    console.log(
      stillBad.length
        ? `\nSTILL SHOWING PLACEHOLDERS: ${stillBad.map((a) => a.slug).join(", ")}`
        : "\nEvery live listing now has at least one real photo.",
    );
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
