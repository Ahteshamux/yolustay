/**
 * Launch-day database changes for the apartments-only site. Run only after the
 * owner says launch, and after the new code is deployed.
 *
 *   - Booking checklist guide: 48 hour cancellation wording becomes the new policy.
 *   - Gold Crest vs Penta Square guide: Gold Crest airport time becomes 15 minutes
 *     at most, and the advice that relied on the old time is corrected.
 *   - Planned posts: removes links to /rent-a-car and /security, and deletes the
 *     two planned posts that only made sense with those services.
 *   - Removes the SEO override rows for /rent-a-car and /security.
 *   - Shortens one guide's meta description, which ran past what Google shows.
 *
 * The cars and security_photos tables are not touched: they are backed up here
 * and dropped by hand 30 days after launch.
 *
 * Writes a full backup to ~/Desktop/Yolu Assets first.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/launch-apartments-only.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/launch-apartments-only.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";

const APPLY = process.argv.includes("--apply");

const BODY_EDITS: Record<string, [string, string][]> = {
  "booking-lahore-apartment-whatsapp-checklist": [
    [
      "Ours: free cancellation up to 48 hours before check-in on standard bookings.",
      "Ours: a 100% refund if you cancel 24 hours or more before check-in, a 50% refund if you cancel less than 24 hours before, and no refund after check-in.",
    ],
  ],
  "gold-crest-or-penta-square-where-to-stay": [
    [
      "From Penta Square in Phase 5 you're looking at about 30 minutes. From Gold Crest in Phase 4, closer to 35.",
      "From Gold Crest in Phase 4 it takes 15 minutes at most. From Penta Square in Phase 5 you're looking at about 30 minutes.",
    ],
    [
      "Five minutes sounds like nothing. At 2pm it is nothing.",
      "Fifteen minutes sounds like nothing. At 2pm it is nothing.",
    ],
    [
      "The shorter walk to everything and the stuff-to-do-downstairs matter more than five minutes on the motorway.",
      "The shorter airport run and the stuff-to-do-downstairs both count in its favour.",
    ],
    [
      "You're closer to the middle of Phase 5, and the airport run is the easier one.",
      "You're closer to the middle of Phase 5, and it's worth the longer airport run.",
    ],
  ],
};

const SHORTER_DESCRIPTION =
  "The word gets used on every listing in Lahore. Here's the literal list of what it includes on ours, so you can check any other listing against it.";

const DELETE_PLANNED = ["hiring-guards-for-a-lahore-wedding", "day-trips-from-lahore-with-a-driver"];
const RETIRED_PATHS = ["/rent-a-car", "/security"];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 20 });

  const [posts, pageSeo, cars, securityPhotos] = await Promise.all([
    sql`select * from posts`,
    sql`select * from page_seo where path in ${sql(RETIRED_PATHS)}`,
    sql`select * from cars`,
    sql`select * from security_photos`,
  ]);

  const dir = join(homedir(), "Desktop", "Yolu Assets");
  mkdirSync(dir, { recursive: true });
  const backup = join(dir, `apartments-only-backup-${new Date().toISOString().slice(0, 10)}.json`);
  writeFileSync(backup, JSON.stringify({ posts, pageSeo, cars, securityPhotos }, null, 2));
  console.log(`Backup written: ${backup}`);

  const updates: { slug: string; body?: string; links?: string[] }[] = [];

  for (const [slug, edits] of Object.entries(BODY_EDITS)) {
    const row = posts.find((p) => p.slug === slug);
    if (!row) throw new Error(`Post not found: ${slug}`);
    let body: string = row.body;
    for (const [from, to] of edits) {
      if (body.split(from).length !== 2) throw new Error(`Expected one match in ${slug}: ${from}`);
      body = body.replace(from, to);
    }
    updates.push({ slug, body });
    console.log(`Body update: ${slug} (${edits.length} edits)`);
  }

  for (const row of posts) {
    if (DELETE_PLANNED.includes(row.slug)) continue;
    const links: string[] = row.internal_links ?? [];
    const kept = links.filter((link) => !RETIRED_PATHS.includes(link));
    if (kept.length !== links.length) {
      updates.push({ slug: row.slug, links: kept.length ? kept : ["/apartments"] });
      console.log(`Links update: ${row.slug}`);
    }
  }

  for (const slug of DELETE_PLANNED) {
    const row = posts.find((p) => p.slug === slug);
    if (row && row.status !== "planned") throw new Error(`${slug} is no longer planned; refusing to delete`);
    console.log(`${row ? "Delete planned post" : "Already gone"}: ${slug}`);
  }
  console.log(`SEO rows to remove: ${pageSeo.map((r) => r.path).join(", ") || "none"}`);

  if (!APPLY) {
    console.log("\nDry run. Nothing was changed. Add --apply to write.");
    await sql.end();
    return;
  }

  await sql.begin(async (tx) => {
    for (const u of updates) {
      if (u.body !== undefined) {
        await tx`update posts set body = ${u.body}, updated_at = now() where slug = ${u.slug}`;
      }
      if (u.links !== undefined) {
        await tx`update posts set internal_links = ${tx.json(u.links)}, updated_at = now() where slug = ${u.slug}`;
      }
    }
    await tx`update posts set seo_description = ${SHORTER_DESCRIPTION}, updated_at = now() where slug = 'what-serviced-actually-means-lahore'`;
    await tx`delete from posts where status = 'planned' and slug in ${tx(DELETE_PLANNED)}`;
    await tx`delete from page_seo where path in ${tx(RETIRED_PATHS)}`;
  });

  console.log("\nApplied.");
  await sql.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
