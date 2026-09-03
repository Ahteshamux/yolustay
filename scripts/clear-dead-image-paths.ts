/**
 * Clears image paths that point at files which do not exist.
 *
 * The original seed filled every listing with paths like
 * /images/apartments/penta-studio-1.jpg on the assumption the photos would be
 * dropped in later. They never were, so those rows claim a photo, render the
 * placeholder instead, and — worse — the admin dashboard's "no photos" warning
 * cannot see them, because as far as the database is concerned the field is
 * filled in.
 *
 * Removing the paths loses nothing: there is no file at the other end. What it
 * gains is an accurate list of what still needs photographing.
 *
 * Only local paths are touched. Anything uploaded through the admin is a
 * remote URL and is left alone.
 *
 * NOTE — the site will not change until the cache is flushed.
 *
 * Pages read through unstable_cache with a one-hour life, and the tag is only
 * invalidated by the admin's save actions. A script writing straight to the
 * database is invisible to that, so the old data keeps serving for up to an
 * hour. To apply it now: open any listing in /admin, press Save, and the tag
 * is refreshed. A redeploy does it too.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/clear-dead-image-paths.ts
 */
import { existsSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings, cars, posts, securityPhotos } from "../src/db/schema";

const dead = (url: string) =>
  Boolean(url) && url.startsWith("/") && !existsSync("public" + decodeURIComponent(url.split("?")[0]));

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  let changed = 0;
  const needPhotos: string[] = [];

  for (const row of await db.select().from(apartments)) {
    const kept = row.images.filter((u) => !dead(u));
    if (kept.length === row.images.length) continue;
    console.log(`apartment  ${row.name}: ${row.images.length} → ${kept.length}`);
    if (kept.length === 0) needPhotos.push(`apartment: ${row.name}`);
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ images: kept, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
    changed++;
  }

  for (const row of await db.select().from(cars)) {
    if (!dead(row.image)) continue;
    console.log(`car        ${row.name}: cleared`);
    needPhotos.push(`car: ${row.name}`);
    if (!dryRun) {
      await db.update(cars).set({ image: "", updatedAt: new Date() }).where(eq(cars.id, row.id));
    }
    changed++;
  }

  for (const row of await db.select().from(buildings)) {
    if (!dead(row.image)) continue;
    console.log(`building   ${row.name}: cleared`);
    needPhotos.push(`building: ${row.name}`);
    if (!dryRun) {
      await db.update(buildings).set({ image: "", updatedAt: new Date() }).where(eq(buildings.id, row.id));
    }
    changed++;
  }

  for (const row of await db.select().from(posts)) {
    if (!row.coverImage || !dead(row.coverImage)) continue;
    console.log(`post       ${row.title}: cleared`);
    if (!dryRun) {
      await db.update(posts).set({ coverImage: null, updatedAt: new Date() }).where(eq(posts.id, row.id));
    }
    changed++;
  }

  for (const row of await db.select().from(securityPhotos)) {
    if (!dead(row.image)) continue;
    console.log(`security   ${row.slug}: cleared`);
    needPhotos.push(`security: ${row.slug}`);
    if (!dryRun) {
      await db
        .update(securityPhotos)
        .set({ image: "", updatedAt: new Date() })
        .where(eq(securityPhotos.slug, row.slug));
    }
    changed++;
  }

  console.log(`\n${dryRun ? "would change" : "changed"} ${changed} row(s)`);

  if (needPhotos.length) {
    console.log(`\n${needPhotos.length} item(s) now have no photo at all:`);
    for (const item of needPhotos) console.log(`  - ${item}`);
    console.log("\nUpload these in the admin before running ads at them.");
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});
