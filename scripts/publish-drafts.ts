/**
 * Publishes apartment drafts that were added in the admin with prices and
 * photos only. Drafts already published are skipped, so the file doubles as a
 * record of what each one was given and why.
 *
 * 16 Oct 2026, the two Penta Square drafts:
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
 * 17 Oct 2026, a Zameen Opal two-bed and the first Defence View (DVA) unit:
 *   - Opal: launch inventory lists two-beds at 885 sq ft (1,053 with a maid's
 *     room). Our other Opal two-beds are 1,202 with two bathrooms; this one
 *     has one bathroom, which fits the 885 layout.
 *   - DVA studio: the live Zameen rentals list DVA studios at 625–640 sq ft.
 *     Its copy does not claim a generator or reception, which the owner has
 *     not yet confirmed for DVA, so its amenities leave those out too.
 *   - both draft slugs ("2-bed-in-zameen-opal", "studio-in-defence-view-
 *     apartment-price") were never published, so they are renamed freely.
 *
 * 18 Oct 2026, a Gold Crest one-bed sent in through the Slack bot:
 *   - 1,120 sq ft, given by the owner for this unit.
 *   - no bathroom photo, so it keeps the draft's one bathroom and the copy
 *     doesn't mention bathrooms. Correct it in the admin if it has two, as
 *     most of our Gold Crest one-beds do.
 *   - checked against the Dark Theme and Cozy listings: a different flat.
 *
 * Prices are left exactly as entered.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts.ts --apply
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
  "2-bed-in-zameen-opal": {
    slug: "zameen-opal-2bhk-gallery",
    name: "Zameen Opal 2BHK Gallery",
    seoTitle: "2-Bed Flat for Rent in Zameen Opal, Johar Town Lahore",
    seoH1: "Zameen Opal 2BHK Gallery",
    bedrooms: 2,
    bathrooms: 1,
    guests: 4,
    area: 885,
    amenities: ["Two bedrooms", "Lounge with gallery wall", "Wardrobe wall", "Full-length lit mirror", ...STANDARD],
  },
  "studio-in-defence-view-apartment-price": {
    slug: "dva-cinema-studio",
    name: "DVA Cinema Studio",
    seoTitle: "Cinema Studio Apartment in Defence View (DVA), Lahore",
    seoH1: "DVA Cinema Studio",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 625,
    amenities: [
      "Projector with pull-down screen",
      "Starlit ceiling",
      "Blackout curtains",
      "L-shaped kitchen",
      "Gas hob",
      "Microwave",
      "Fridge",
      "High-speed Wi-Fi",
      "Air conditioning",
      "Daily housekeeping",
    ],
  },
  "one-bed-in-gold-crest-price": {
    slug: "gold-crest-1bhk-charcoal",
    name: "Gold Crest 1BHK Charcoal",
    seoTitle: "Charcoal 1-Bed Apartment in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 1BHK Charcoal",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 1120,
    amenities: [
      "Separate bedroom",
      "L-shaped sofa",
      "Round dining table",
      "Open kitchen with breakfast counter",
      "Hob and built-in oven",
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
    if (!row || row.published) {
      console.log(`${draftSlug}: ${row ? "already published" : "not found (renamed on publish)"}, skipped`);
      continue;
    }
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

  const file = `scripts/publish-drafts.backup-${Date.now()}.json`;
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Published ${updates.length} apartments.`);
  process.exit(0);
}

main();
