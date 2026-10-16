/**
 * Publishes the two Penta Square drafts added in the admin on 16 Oct 2026.
 *
 * They arrived with prices and photos only. This fills the rest:
 *   - copy from scripts/rewrite-apartment-copy.ts (written from the photos,
 *     per .claude/skills/apartment-description)
 *   - sizes from content/buildings-reference.md. Penta Square studios are
 *     about 450 sq ft in current listings; one-beds come in 797, 1,130 or
 *     1,239. The photos show a compact one-bed (bedroom, bay-window lounge,
 *     counter kitchen), so it takes the smallest layout, 797. Neither figure
 *     is from the unit's own plan: correct them in the admin if the owner
 *     has the real ones.
 *   - the studio was saved as one bedroom; a studio is 0, which is also what
 *     makes the card read "Studio".
 *   - the one-bed's draft slug said "luxury-studio". It had never been
 *     published, so the address can still change without a redirect.
 *
 * Prices are left exactly as entered.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-penta-drafts.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-penta-drafts.ts --apply
 */
import { writeFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";
import { COPY, check } from "./rewrite-apartment-copy";

const apply = process.argv.includes("--apply");

const STANDARD = [
  "High-speed Wi-Fi",
  "Smart TV",
  "Air conditioning",
  "Backup power",
  "Daily housekeeping",
  "24/7 reception & security",
  "Covered parking",
  "Lift access",
];

/** draft slug → everything to set on publish */
const DRAFTS: Record<string, Partial<typeof apartments.$inferInsert> & { slug: string }> = {
  "luxury-studio-apartment-in-penta-square-dha": {
    slug: "penta-square-one-bed-apartment-dha",
    name: "Penta Square One Bed",
    seoTitle: "Furnished 1-Bed Apartment in Penta Square, DHA Phase 5",
    seoH1: "Penta Square One Bed Apartment",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 797,
    amenities: [
      "Separate bedroom",
      "Lounge with L-shaped sofa",
      "Kitchen with ceramic hob",
      "Breakfast counter",
      "Washing machine",
      "Water dispenser",
      "Dressing table",
      ...STANDARD,
    ],
  },
  "studio-penta-square": {
    slug: "studio-penta-square",
    name: "Penta Square Studio",
    seoTitle: "Studio Apartment for Rent in Penta Square, DHA Lahore",
    seoH1: "Penta Square Studio Apartment",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 450,
    amenities: [
      "Open-plan studio",
      "Seating corner with two armchairs",
      "Kitchen with Smeg ceramic hob",
      "Washing machine",
      "Wardrobe",
      ...STANDARD,
    ],
  },
};

async function main() {
  const problems = check();
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  const rows = await db.select().from(apartments);
  const taken = new Set(rows.map((r) => r.slug));
  const backup: unknown[] = [];
  const updates: (() => Promise<unknown>)[] = [];

  for (const [draftSlug, facts] of Object.entries(DRAFTS)) {
    const row = rows.find((r) => r.slug === draftSlug);
    if (!row) {
      console.log(`${draftSlug}: not found (already published?), skipped`);
      continue;
    }
    if (row.published) throw new Error(`${draftSlug} is already published; this script only touches drafts`);
    if (facts.slug !== draftSlug && taken.has(facts.slug)) throw new Error(`${facts.slug} is already in use`);
    const copy = COPY[facts.slug];
    if (!copy) throw new Error(`no copy for ${facts.slug} in rewrite-apartment-copy.ts`);

    const next = { ...facts, ...copy, published: true };
    console.log(`\n${draftSlug} → /apartments/${facts.slug}`);
    for (const [field, to] of Object.entries(next)) {
      const from = row[field as keyof typeof row];
      if (JSON.stringify(from) !== JSON.stringify(to)) {
        console.log(`  ${field}: ${JSON.stringify(from)} → ${JSON.stringify(to).slice(0, 120)}`);
      }
    }
    const { images, imageAlts, ...previous } = row;
    backup.push(previous);
    updates.push(() =>
      db.update(apartments).set({ ...next, updatedAt: new Date() }).where(eq(apartments.id, row.id)),
    );
  }

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    process.exit(0);
  }
  if (!updates.length) process.exit(0);

  const file = `scripts/publish-penta-drafts.backup-${Date.now()}.json`;
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Published ${updates.length} apartments.`);
  process.exit(0);
}

main();
