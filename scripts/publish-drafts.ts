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
 *   - one bathroom, confirmed by the owner (there is no bathroom photo, so
 *     the copy doesn't describe it).
 *   - checked against the Dark Theme and Cozy listings: a different flat.
 *
 * 22 Oct 2026, twelve units posted in the Slack channel on 19 Oct and drafted
 * by "catch up". Copy written from each unit's photos. Sizes, until the owner
 * gives each unit's own figure:
 *   - Gold Crest: studio 756 (reference schedule); one-beds 980, the middle of
 *     our other Gold Crest one-beds (954–991); 2-bed 1,237 and 3-bed 2,264,
 *     as our other Gold Crest 2- and 3-beds. The "2.5 bed": 1,600 sq ft and
 *     three bathrooms, confirmed by the owner.
 *   - Penta Square one-bed: 1,130, the middle published layout (797, 1,130,
 *     1,239). It is not called our largest: 1bhk-penta-square (1,203) is.
 *   - Zameen Aurum one-beds: 640 and 642, the published one-bed layouts.
 *   - Park House one-beds: 534, the top of the published one-bed range.
 *   Bathrooms stay at one unless a photo or the owner says more. Not published from the
 *   same batch: one-bed-in-zameen-aurum-3 (re-photographed 1bhk-zameen-aurum),
 *   one-bed-in-park-house-4 (a forward of one-bed-in-park-house-2) and
 *   two-bed-room-in-zameen-opal (zameen-opal-2bhk-gallery).
 *
 * 1 Nov 2026, three of the five drafts added on 23 and 31 Oct. Copy written
 * from each unit's photos; the cover is now the best bedroom shot (PHOTO_ORDER).
 * Sizes, until the owner gives each unit's own figure:
 *   - Park House one-bed: 534, as our other Park House one-beds.
 *   - Penta Square one-bed: 1,130, the middle published layout, as the Marble.
 *   - Zameen Opal one-bed: 610, the most common of our Opal one-bed layouts.
 *   Not published: zameen-aurum-one-bed (the same flat as 1bhk-zameen-aurum,
 *   several frames identical; also held back on 22 Oct) and park-house-studio
 *   (bathroom, kitchen and TV wall match studio-apartment-park-house-gulberg
 *   almost frame for frame; the bed wall is lit pink instead of copper).
 *
 * Prices are left exactly as entered.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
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
  "studio-apartment-in-gold-crest": {
    slug: "gold-crest-studio-monochrome",
    name: "Gold Crest Studio Monochrome",
    seoTitle: "Black-and-White Studio Apartment in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest Studio Monochrome",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 756,
    amenities: ["Open-plan studio", "Kitchen island with induction hob", "Built-in oven", "Round dining table", "Black velvet sofas", "City view", ...STANDARD],
  },
  "one-bed-in-gold-crest": {
    slug: "gold-crest-1bhk-balcony",
    name: "Gold Crest 1BHK Balcony",
    seoTitle: "1-Bed Apartment with Balcony in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 1BHK Balcony",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 980,
    amenities: ["Separate bedroom", "Balcony with artificial turf", "Breakfast bar with two stools", "Built-in microwave", "Walk-in shower", ...STANDARD],
  },
  "one-bed-in-gold-crest-2": {
    slug: "gold-crest-1bhk-forest-green",
    name: "Gold Crest 1BHK Forest Green",
    seoTitle: "Forest Green 1-Bed Apartment in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 1BHK Forest Green",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 980,
    amenities: ["Separate bedroom", "Sage-green L-shaped sofa", "Two leather lounge chairs", "Kitchen with hob and built-in microwave", "Walnut wardrobe", ...STANDARD],
  },
  "2-bhk-in-gold-crest": {
    slug: "gold-crest-2bhk-champagne",
    name: "Gold Crest 2BHK Champagne",
    seoTitle: "2-Bed Apartment in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 2BHK Champagne",
    bedrooms: 2,
    bathrooms: 1,
    guests: 4,
    area: 1237,
    amenities: ["Two bedrooms", "Champagne velvet lounge", "Breakfast bar with two stools", "Built-in microwave", "Glass shower", ...STANDARD],
  },
  "2-5-bed-in-gold-crest": {
    slug: "gold-crest-2-5-bed-slate",
    name: "Gold Crest 2.5 Bed Slate",
    seoTitle: "2.5-Bed Apartment with City View in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 2.5 Bed Slate",
    bedrooms: 2,
    bathrooms: 3,
    guests: 4,
    area: 1600,
    amenities: ["Two bedrooms", "Balcony", "Dining table for four by the window", "L-shaped kitchen", "Induction hob", "Built-in oven", ...STANDARD],
  },
  "3-bhk-in-gold-crest": {
    slug: "gold-crest-3bhk-olive",
    name: "Gold Crest 3BHK Olive",
    seoTitle: "3-Bed Apartment in Gold Crest, DHA Phase 4",
    seoH1: "Gold Crest 3BHK Olive",
    bedrooms: 3,
    bathrooms: 1,
    guests: 6,
    area: 2264,
    amenities: ["Three bedrooms", "Olive velvet L-shaped sofa", "Dressing table with lit mirror", "Kitchen with induction hob", "Microwave", ...STANDARD],
  },
  "one-bed-in-penta-square": {
    slug: "penta-square-1bhk-marble",
    name: "Penta Square 1BHK Marble",
    seoTitle: "Marble 1-Bed Apartment in Penta Square, DHA Phase 5",
    seoH1: "Penta Square 1BHK Marble",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 1130,
    amenities: ["Separate bedroom", "Marble dining table for six", "Grey L-shaped sofa", "Induction hob", "Built-in oven and microwave", "Dishwasher", "Walk-in shower", ...STANDARD],
  },
  "one-bed-in-zameen-aurum": {
    slug: "zameen-aurum-1bhk-black-gold",
    name: "Zameen Aurum 1BHK Black & Gold",
    seoTitle: "Black and Gold 1-Bed Apartment in Zameen Aurum, Gulberg",
    seoH1: "Zameen Aurum 1BHK Black & Gold",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 640,
    amenities: ["Separate bedroom", "Bouclé sofas", "Breakfast bar with two stools", "Three-burner gas hob", "Glass shower", ...STANDARD],
  },
  "one-bed-in-zameen-aurum-2": {
    slug: "zameen-aurum-1bhk-panelled",
    name: "Zameen Aurum 1BHK Panelled",
    seoTitle: "Panelled 1-Bed Apartment in Zameen Aurum, Gulberg",
    seoH1: "Zameen Aurum 1BHK Panelled",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 642,
    amenities: ["Separate bedroom", "L-shaped sofa", "Dining table for four", "Gas hob", "Copper vessel basin", ...STANDARD],
  },
  "one-bed-in-park-house": {
    slug: "park-house-stone-wall-one-bed",
    name: "Stone Wall One Bed",
    seoTitle: "Dark Theme 1-Bed Flat in Park House, Gulberg",
    seoH1: "Stone Wall One Bed",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 534,
    amenities: ["Separate bedroom", "Backlit stone feature wall", "Velvet sofa and armchair", "Two-ring induction hob", "Microwave", ...STANDARD],
  },
  "one-bed-in-park-house-2": {
    slug: "park-house-taupe-one-bed",
    name: "Taupe One Bed",
    seoTitle: "Furnished 1-Bed Apartment in Park House, Gulberg",
    seoH1: "Taupe One Bed",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    area: 534,
    amenities: ["Separate bedroom", "Sofa bed", "Separate sitting room", "Two-ring induction hob", "Water dispenser", ...STANDARD],
  },
  "one-bed-in-park-house-3": {
    slug: "park-house-hexagon-one-bed",
    name: "Hexagon One Bed",
    seoTitle: "1-Bed Flat for Rent in Park House, Gulberg",
    seoH1: "Hexagon One Bed",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 534,
    amenities: ["Velvet sofa", "Dining nook for two", "Galley kitchen", "Induction hob", "Wall-mounted TV", ...STANDARD],
  },
  "park-house-one-bed": {
    slug: "park-house-silver-leaf-one-bed",
    name: "Silver Leaf One Bed",
    seoTitle: "Silver Leaf 1-Bed Flat in Park House, Gulberg",
    seoH1: "Silver Leaf One Bed",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 534,
    amenities: ["Separate bedroom", "Velvet sofa and armchair", "Black marble coffee table", "Arched floor mirror", "Kitchen with hob and chimney hood", ...STANDARD],
  },
  "penta-square-one-bed": {
    slug: "penta-square-1bhk-terracotta",
    name: "Penta Square 1BHK Terracotta",
    seoTitle: "Terracotta 1-Bed Apartment in Penta Square, DHA Phase 5",
    seoH1: "Penta Square 1BHK Terracotta",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 1130,
    amenities: ["Separate bedroom", "Panelled walls", "Curved bouclé sofa", "Glass-fronted kitchen cupboards", "Ceramic hob", ...STANDARD],
  },
  "zameen-opal-one-bed": {
    slug: "zameen-opal-1bhk-walnut",
    name: "Zameen Opal 1BHK Walnut",
    seoTitle: "Walnut 1-Bed Apartment in Zameen Opal, Johar Town Lahore",
    seoH1: "Zameen Opal 1BHK Walnut",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 610,
    amenities: ["Separate bedroom", "L-shaped sofa", "Open kitchen with breakfast counter", "Microwave", "Fridge", "Glass shower", ...STANDARD],
  },
};

/**
 * draft slug → new photo order, as indexes into the uploaded images. The
 * first one is the cover on the card and the page, so it is the best bedroom
 * shot rather than whatever was uploaded first (often the kitchen or lobby).
 * An index left out drops that photo.
 */
const PHOTO_ORDER: Record<string, number[]> = {
  "park-house-one-bed": [2, 1, 4, 3, 6, 0], // 5 was a byte-identical copy of 3
  "penta-square-one-bed": [6, 7, 5, 4, 2, 0, 3, 1],
  "zameen-opal-one-bed": [7, 1, 4, 3, 6, 8, 2, 5, 0, 9],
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

    const order = PHOTO_ORDER[draftSlug];
    if (order && (new Set(order).size !== order.length || order.some((i) => !row.images[i]))) {
      throw new Error(`${draftSlug}: photo order doesn't match its ${row.images.length} images`);
    }
    const photos = order && {
      images: order.map((i) => row.images[i]),
      imageAlts: row.imageAlts.length ? order.map((i) => row.imageAlts[i] ?? "") : [],
    };

    const next = { ...facts, ...copy, ...photos, published: true };
    console.log(`\n${draftSlug} → /apartments/${facts.slug}`);
    for (const [field, to] of Object.entries(next)) {
      const from = row[field as keyof typeof row];
      if (JSON.stringify(from) !== JSON.stringify(to)) {
        console.log(`  ${field}: ${JSON.stringify(from).slice(0, 120)} → ${JSON.stringify(to).slice(0, 120)}`);
      }
    }
    const { images, imageAlts, ...previous } = row;
    backup.push(photos ? row : previous);
    updates.push(() =>
      db.update(apartments).set({ ...next, updatedAt: new Date() }).where(eq(apartments.id, row.id)),
    );
  }

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    process.exit(0);
  }
  if (!updates.length) process.exit(0);

  // Backups live outside the repo, with the other database backups.
  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `publish-drafts.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Published ${updates.length} apartments.`);
  process.exit(0);
}

main();
