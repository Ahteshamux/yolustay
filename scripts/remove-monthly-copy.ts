/**
 * Removes "monthly rental" wording from the listings and buildings, because the
 * business is short stays booked by the night. Prices, slugs and photos are not
 * touched. The monthly guide is unpublished rather than deleted, so it can come
 * back, and next.config.ts redirects its address.
 *
 * Writes a backup to ~/Desktop/Yolu Assets first. Each replacement must match
 * exactly once or the run stops before anything is written. Run it after the
 * code that adds the redirects is deployed.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/remove-monthly-copy.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/remove-monthly-copy.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";

const APPLY = process.argv.includes("--apply");

type Edit = [column: string, from: string, to: string];

const BY_NIGHT = "Booked by the night.";

const APARTMENTS: Record<string, Edit[]> = {
  "1bhk-penta-square": [["seo_description", "Daily or monthly stays.", BY_NIGHT]],
  "1bhk-zameen-aurum": [["seo_description", "Short stays or monthly rent.", BY_NIGHT]],
  "2-bhk-gold-crest-apartment": [["seo_description", "Daily or monthly, booked on WhatsApp.", "Booked by the night on WhatsApp."]],
  "3-bhk-furnished-apartment-in-goldcrest-dha-lahore": [
    ["description", "when they ask for a 3-bedroom apartment in DHA for monthly rent: families relocating to Lahore, relatives visiting for a season, project teams.", "when they ask for a 3-bedroom apartment in DHA: visiting families, relatives in town for a wedding, project teams."],
    ["seo_description", "3-bedroom apartment in DHA Lahore for monthly rent:", "3-bedroom apartment in DHA Lahore:"],
    ["seo_description", "Weekly and monthly stays.", BY_NIGHT],
    ["seo_h1", "3-Bedroom Apartment in Gold Crest for Monthly Rent", "3-Bedroom Apartment in Gold Crest, DHA Lahore"],
    ["seo_focus_keyword", "3 bedroom apartment in dha lahore for monthly rent", "3 bedroom apartment in dha lahore"],
  ],
  "3bhk-cozy-vibe-apartment": [["description", "under one roof, short-term or by the month.", "under one roof."]],
  "dva-cinema-studio": [["seo_description", "Daily or monthly.", BY_NIGHT]],
  "gold-crest-1bhk-charcoal": [
    ["description", "The kitchen makes it a good monthly rental, not only a weekend base.", "The kitchen makes it more than a weekend base."],
    ["seo_description", "Daily or monthly stays.", BY_NIGHT],
  ],
  "gold-crest-1bhk-cozy": [["description", "in Gold Crest for a few weeks or a month, this is", "in Gold Crest for a longer stay, this is"]],
  "gold-crest-1bhk-dark-theme": [["seo_description", "full kitchen, for a night or a month.", "full kitchen."]],
  "gold-crest-1bhk-forest-green": [["seo_description", "Mall downstairs, daily or monthly stays.", "Mall downstairs, booked by the night."]],
  "gold-crest-2-5-bed-slate": [
    ["description", "It suits a family or small team as a monthly rental.", "It suits a family or small team."],
    ["seo_description", "Sleeps four; daily or monthly.", "Sleeps four, booked by the night."],
  ],
  "gold-crest-2bhk-champagne": [["description", "it works for a weekend or a month.", "it works for a weekend or longer."]],
  "gold-crest-classic-1-bedroom": [["seo_description", "Daily or monthly stays.", BY_NIGHT]],
  "gold-crest-studio-monochrome": [
    ["description", "for a few nights or a month.", "for a few nights or longer."],
    ["seo_description", "Mall downstairs, daily or monthly.", "Mall downstairs, booked by the night."],
  ],
  "minimal-one-bed-room-flat-in-parkhouse-gulberg": [
    ["description", "for a week of errands or a month of work.", "for a week of errands or work."],
    ["seo_description", "Daily or monthly.", BY_NIGHT],
  ],
  "one-bed-room-apartment-1bhk-flat-in-gulberg": [
    ["description", "Book it by the night, or take it as a 1-bedroom apartment in Gulberg for the month.", "Book it by the night as a 1-bedroom apartment in Gulberg."],
    ["seo_description", "Daily or monthly.", BY_NIGHT],
  ],
  "penta-square-1bhk-marble": [["seo_description", "Daily or monthly.", BY_NIGHT]],
  "penta-square-1bhk-terracotta": [
    ["description", "it suits a weekend or a month, with", "it suits a weekend or longer, with"],
    ["seo_description", "Daily or monthly, on WhatsApp.", "Booked by the night on WhatsApp."],
  ],
  "penta-square-one-bed-apartment-dha": [
    ["description", "makes it a practical monthly rental in DHA;", "makes it practical for a longer stay in DHA;"],
    ["seo_description", "Daily or monthly.", BY_NIGHT],
  ],
  "studio-penta-square": [["description", "for a short stay, a work trip or a month in DHA, and", "for a short stay or a work trip in DHA, and"]],
  "zameen-opal-1bhk-opal-vista": [
    ["description", "for longer stays and monthly rental in Johar Town.", "for longer stays in Johar Town."],
    ["seo_description", "Good value for short stays and monthly rent near", "Good value for short stays near"],
  ],
  "zameen-opal-1bhk-walnut": [["description", "it works as a monthly rental as well as for a few nights.", "it works for a few nights or longer."]],
  "zameen-opal-2bhk-opal-nest": [["description", "for a few nights or by the month;", "for a few nights or longer;"]],
  "zameen-opal-apartment-2bhk-opal-haven": [["description", "which matters on a longer, monthly stay.", "which matters on a longer stay."]],
  "zameen-opal-studio-apartment-cozy-vibe": [["description", "As a studio apartment for a month in Lahore, it covers", "As a studio apartment in Lahore, it covers"]],
};

const BUILDINGS: Record<string, Edit[]> = {
  "park-house": [["seo_description", "Nightly and monthly rates, booked on WhatsApp.", "Nightly rates, booked on WhatsApp."]],
  "penta-square": [["seo_description", "Nightly and monthly stays, booked on WhatsApp.", "Nightly stays, booked on WhatsApp."]],
  "defence-view-apartments-dva": [
    ["seo_title", "Defence View Apartments (DVA) Lahore | Daily & Monthly", "Defence View Apartments (DVA) Lahore | Daily Rentals"],
    ["seo_description", "by the night or month, on WhatsApp.", "by the night, on WhatsApp."],
  ],
  "zameen-aurum": [["seo_description", "Nightly and monthly rates, booked directly", "Nightly rates, booked directly"]],
};

const POSTS: Record<string, Edit[]> = {
  "booking-lahore-apartment-whatsapp-checklist": [
    [
      "body",
      `compare <a href="/daily-rental-apartments-lahore">daily apartment rentals</a> for a short stay or <a href="/monthly-rental-apartments-lahore">monthly apartment stays in Lahore</a> for a longer visit.`,
      `compare <a href="/daily-rental-apartments-lahore">daily apartment rentals</a> before you pay.`,
    ],
  ],
};

const UNPUBLISH = "furnished-apartment-lahore-one-month";

type Row = Record<string, unknown> & { slug: string };

function plan(table: string, rows: readonly Row[], edits: Record<string, Edit[]>) {
  const updates: { table: string; slug: string; values: Record<string, string> }[] = [];
  for (const [slug, list] of Object.entries(edits)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) throw new Error(`${table}: no row for ${slug}`);
    const values: Record<string, string> = {};
    for (const [column, from, to] of list) {
      const current = values[column] ?? String(row[column] ?? "");
      if (current.split(from).length !== 2) {
        throw new Error(`${table}/${slug}/${column}: expected one match for "${from}"`);
      }
      values[column] = current.replace(from, to);
      console.log(`${slug} [${column}]\n  - ${from}\n  + ${to}`);
    }
    updates.push({ table, slug, values });
  }
  return updates;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 20 });

  const [apartments, buildings, posts] = await Promise.all([
    sql<Row[]>`select * from apartments`,
    sql<Row[]>`select * from buildings`,
    sql<Row[]>`select * from posts`,
  ]);

  const dir = join(homedir(), "Desktop", "Yolu Assets");
  mkdirSync(dir, { recursive: true });
  const backup = join(dir, `remove-monthly-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(backup, JSON.stringify({ apartments, buildings, posts }, null, 2));
  console.log(`Backup written: ${backup}\n`);

  const updates = [
    ...plan("apartments", apartments, APARTMENTS),
    ...plan("buildings", buildings, BUILDINGS),
    ...plan("posts", posts, POSTS),
  ];
  const guide = posts.find((p) => p.slug === UNPUBLISH);
  console.log(`\nUnpublish guide: ${UNPUBLISH} (now ${guide?.status ?? "missing"})`);
  console.log(`${updates.length} rows to update.`);

  if (!APPLY) {
    console.log("\nDry run. Nothing was changed. Add --apply to write.");
    await sql.end();
    return;
  }

  await sql.begin(async (tx) => {
    for (const { table, slug, values } of updates) {
      await tx`update ${tx(table)} set ${tx(values)}, updated_at = now() where slug = ${slug}`;
    }
    await tx`update posts set status = 'planned', updated_at = now() where slug = ${UNPUBLISH}`;
  });

  console.log("\nApplied.");
  await sql.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
