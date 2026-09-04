/**
 * Corrects floor areas to the owner's figures, and rewrites the three
 * descriptions that quoted the old ones.
 *
 * Owner: Park House studio 450, Gold Crest one-bed 900, Gold Crest three-bed
 * 2,268, Zameen Opal one-bed 594.
 *
 * The rewrite is not optional. Those three descriptions each printed a
 * square-foot figure in the prose, and one of them used being "the largest"
 * as the thing that set it apart. With every Gold Crest one-bedroom at the
 * same 900, that sentence was not just out of date, it was false, and the
 * differentiator had to become something real: the palette, which is what
 * their names encode anyway.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/correct-floor-areas.ts [--dry-run]
 *
 * NOTE — writing to the database does not flush the page cache. Open any
 * listing in /admin and press Save to apply it to the live site.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

/** building slug + bedroom count -> square feet, as given. */
const AREAS: { building: string; bedrooms: number; sqft: number }[] = [
  { building: "park-house", bedrooms: 0, sqft: 450 },
  { building: "gold-crest", bedrooms: 1, sqft: 900 },
  { building: "gold-crest", bedrooms: 3, sqft: 2268 },
  { building: "zameen-opal", bedrooms: 1, sqft: 594 },
];

const REWRITES: Record<string, { summary: string; description: string }> = {
  "gold-crest-1bhk-blue": {
    summary:
      "A one-bedroom on the residency floors at Gold Crest, in a blue and white palette, with the mall downstairs.",
    description:
      "A one-bedroom on the residency floors at Gold Crest, finished in a blue and white palette. Nine hundred square feet, laid out so the bedroom and living room are separate rooms rather than one space divided by furniture, and there are two bathrooms, which matters more than it sounds when three of you are getting ready at the same time. The mall sits directly downstairs, so shops, food and a pharmacy do not involve going outside. DHA Phase 4's commercial area is about three minutes out, Packages Mall around twenty, and Allama Iqbal International Airport about thirty-five. Parking is free across two basement levels, and the building runs on backup power, so the air conditioning stays on when the city supply does not.",
  },
  "gold-crest-1bhk-dark-theme": {
    summary:
      "The darker of our Gold Crest one-bedrooms. Two bathrooms, a full kitchen, and the mall downstairs.",
    description:
      "The darker of our Gold Crest one-bedrooms, done in a deeper palette through the living space. If you sleep badly in bright rooms, this is the one to ask for. Nine hundred square feet across a separate bedroom and living room, two bathrooms, and a kitchen you can cook in properly rather than only reheat in. The rest is what the building gives every unit: Gold Crest Mall downstairs, free parking across two basement levels, backup power, air conditioning throughout, and a reception staffed at any hour. DHA Phase 4's commercial area is roughly three minutes away and the airport about thirty-five.",
  },
  "gold-crest-1bhk-cozy": {
    summary:
      "The warmest in feel of our Gold Crest one-bedrooms, built around evenings spent in rather than out.",
    description:
      "The warmest in feel of our Gold Crest one-bedrooms, with a living room built around sitting in rather than passing through. It suits longer stays, where the evenings are spent in the apartment rather than out. Nine hundred square feet, a separate bedroom, two bathrooms and a full kitchen. Gold Crest Mall is downstairs, so groceries or a meal are a lift ride rather than a drive, and DHA Phase 4's commercial area is about three minutes out for anything the mall does not stock. Free parking across two basement levels, backup power, air conditioning throughout, and reception staffed around the clock.",
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(apartments);

  for (const rule of AREAS) {
    for (const row of rows.filter(
      (r) => r.buildingSlug === rule.building && r.bedrooms === rule.bedrooms && r.area !== rule.sqft,
    )) {
      console.log(
        `${dryRun ? "would set" : "set"} ${row.slug.padEnd(50)} ${row.area} -> ${rule.sqft} sq ft`,
      );
      if (!dryRun) {
        await db
          .update(apartments)
          .set({ area: rule.sqft, updatedAt: new Date() })
          .where(eq(apartments.id, row.id));
      }
    }
  }

  for (const [slug, copy] of Object.entries(REWRITES)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) continue;
    console.log(`${dryRun ? "would rewrite" : "rewrote"} ${slug}`);
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ ...copy, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
  }

  // Nothing should still be quoting a figure that disagrees with its record.
  const after = await db.select().from(apartments);
  const mismatched = after.filter((a) => {
    const m = a.description.match(/([\d,]+)\s*square feet/i);
    return m && Number(m[1].replace(/,/g, "")) !== a.area;
  });
  console.log(
    mismatched.length
      ? `\nSTILL MISMATCHED: ${mismatched.map((m) => m.slug).join(", ")}`
      : "\nEvery square-foot figure in prose now matches its record.",
  );

  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
