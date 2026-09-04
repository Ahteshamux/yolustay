/**
 * Fills in the four live listings that had no description, and corrects the
 * Zameen Opal one-bedroom floor area.
 *
 * Everything here came from the owner: the shared amenity list, the 594 sq ft
 * figure, and the building locations already on record. Nothing is inferred
 * from photographs and no feature is claimed that was not stated.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/write-missing-descriptions.ts [--dry-run]
 *
 * NOTE — the site will not change until the cache is flushed. Pages read
 * through unstable_cache with a one-hour life and the tag is only invalidated
 * by the admin's save actions. To apply it now, open any listing in /admin and
 * press Save.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

/** Shared across every building, as given. */
const COMMON = [
  "High-speed Wi-Fi",
  "Air conditioning throughout",
  "Electricity backup",
  "Free parking across two basement levels",
  "Reception staffed around the clock",
  "Lobby and working lifts",
  "Family friendly",
  "Couple friendly",
];

const updates: {
  slug: string;
  summary: string;
  description: string;
  amenities: string[];
}[] = [
  {
    slug: "gold-crest-1bhk-blue",
    summary:
      "A one-bedroom on the residency floors at Gold Crest, in a blue and white palette, with the mall downstairs.",
    description:
      "A one-bedroom on the residency floors at Gold Crest, finished in a blue and white palette. At 954 square feet the bedroom and living room are separate rooms rather than one space divided by furniture, and there are two bathrooms, which matters more than it sounds when three of you are getting ready at the same time. The mall sits directly downstairs, so shops, food and a pharmacy do not involve going outside. DHA Phase 4's commercial area is about three minutes out, Packages Mall around twenty, and Allama Iqbal International Airport about thirty-five. Parking is free across two basement levels, and the building runs on backup power, so the air conditioning stays on when the city supply does not.",
    amenities: [...COMMON, "Two bathrooms", "Separate living room", "Gold Crest Mall downstairs"],
  },
  {
    slug: "gold-crest-1bhk-dark-theme",
    summary:
      "The darker of our Gold Crest one-bedrooms, at 980 square feet with two bathrooms and the mall downstairs.",
    description:
      "The darker of our Gold Crest one-bedrooms, done in a deeper palette through the living space. If you sleep badly in bright rooms, this is the one to ask for. There are 980 square feet across a separate bedroom and living room, two bathrooms, and a kitchen you can cook in properly rather than only reheat in. The rest is what the building gives every unit: Gold Crest Mall downstairs, free parking across two basement levels, backup power, air conditioning throughout, and a reception staffed at any hour. DHA Phase 4's commercial area is roughly three minutes away and the airport about thirty-five.",
    amenities: [...COMMON, "Two bathrooms", "Separate living room", "Full kitchen"],
  },
  {
    slug: "gold-crest-1bhk-cozy",
    summary:
      "The largest of our Gold Crest one-bedrooms at 991 square feet, and the warmest in feel. Suits longer stays.",
    description:
      "The largest of our Gold Crest one-bedrooms at 991 square feet, and the warmest of the three in feel, with a living room built around sitting in rather than passing through. It suits longer stays, where the evenings are spent in the apartment rather than out. Separate bedroom, two bathrooms and a full kitchen. Gold Crest Mall is downstairs, so groceries or a meal are a lift ride rather than a drive, and DHA Phase 4's commercial area is about three minutes out for anything the mall does not stock. Free parking across two basement levels, backup power, air conditioning throughout, and reception staffed around the clock.",
    amenities: [...COMMON, "Two bathrooms", "Full kitchen", "Gold Crest Mall downstairs"],
  },
  {
    slug: "zameen-opal-studio-apartment-cozy-vibe",
    summary:
      "A studio in Zameen Opal, Johar Town, set up for one or two people staying a while rather than a night.",
    description:
      "A studio in Zameen Opal, Johar Town, set up for one or two people staying a while rather than for a single night. The kitchen, the work space and the sleeping area share one well-planned room, with a full bathroom off it. Johar Town puts you near the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi, with Emporium Mall and the Johar Town markets close by, which is why this building suits business trips and longer family stays in equal measure. The building has a staffed reception and a proper lobby, working lifts, free parking across two basement levels, backup power and air conditioning throughout.",
    amenities: [...COMMON, "Full bathroom", "Kitchen", "Work space"],
  },
];

/** Owner-supplied: a Zameen Opal one-bedroom is 594 sq ft, not the 610 on record. */
const OPAL_ONE_BED_SQFT = 594;

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  for (const u of updates) {
    const [row] = await db.select().from(apartments).where(eq(apartments.slug, u.slug)).limit(1);
    if (!row) {
      console.log(`missing: ${u.slug}`);
      continue;
    }
    console.log(
      `${dryRun ? "would write" : "wrote"}: ${u.slug} — ${u.description.length} chars, ${u.amenities.length} amenities`,
    );
    if (!dryRun) {
      await db
        .update(apartments)
        .set({
          summary: u.summary,
          description: u.description,
          amenities: u.amenities,
          updatedAt: new Date(),
        })
        .where(eq(apartments.id, row.id));
    }
  }

  // Correct the one-bedroom floor area wherever it is wrong or missing.
  const opalOneBeds = (await db.select().from(apartments)).filter(
    (a) => a.buildingSlug === "zameen-opal" && a.bedrooms === 1 && a.area !== OPAL_ONE_BED_SQFT,
  );
  for (const row of opalOneBeds) {
    console.log(
      `${dryRun ? "would set" : "set"} area: ${row.slug} ${row.area} -> ${OPAL_ONE_BED_SQFT} sq ft`,
    );
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ area: OPAL_ONE_BED_SQFT, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
  }

  console.log("\nStill needs a number from you:");
  const gaps = (await db.select().from(apartments)).filter(
    (a) => a.published && (a.pricePkr === 0 || a.area === 0),
  );
  for (const g of gaps) {
    const missing = [g.pricePkr === 0 ? "price" : null, g.area === 0 ? "floor area" : null]
      .filter(Boolean)
      .join(" and ");
    console.log(`  ${g.slug} — no ${missing}`);
  }

  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
