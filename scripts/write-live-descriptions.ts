/**
 * Descriptions for the six live listings that had none.
 *
 * No square-foot figure appears in any of this prose. The specification table
 * on the page already shows the area, and copy that repeats a number goes
 * stale the moment the number is corrected — which happened earlier the same
 * day, when three descriptions quoted areas that turned out to be wrong and
 * one used "the largest" as its whole reason for existing.
 *
 * No pool, gym, spa or sauna: the buildings have them, short-stay guests do
 * not get access.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/write-live-descriptions.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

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

const COPY: Record<string, { summary: string; description: string; extra: string[] }> = {
  "gold-crest-1bhk-blue": {
    summary:
      "A one-bedroom on the residency floors at Gold Crest, in a blue and white palette, with the mall downstairs.",
    description:
      "A one-bedroom on the residency floors at Gold Crest, finished in a blue and white palette. The bedroom and living room are separate rooms rather than one space divided by furniture, and there are two bathrooms, which matters more than it sounds when three of you are getting ready at the same time. Gold Crest Mall sits directly below the apartments, so shops, food and a pharmacy do not involve going outside. DHA Phase 4's commercial area is about three minutes out, Packages Mall around twenty, and Allama Iqbal International Airport about thirty-five. Parking is free across two basement levels and the building runs on backup power, so the air conditioning stays on when the city supply does not.",
    extra: ["Two bathrooms", "Separate living room", "Gold Crest Mall downstairs"],
  },
  "gold-crest-1bhk-dark-theme": {
    summary:
      "The darker of our Gold Crest one-bedrooms. Two bathrooms, a full kitchen, and the mall downstairs.",
    description:
      "The darker of our Gold Crest one-bedrooms, done in a deeper palette through the living space. If you sleep badly in bright rooms, this is the one to ask for. A separate bedroom and living room, two bathrooms, and a kitchen you can cook in properly rather than only reheat in. The rest is what the building gives every unit: the mall downstairs, free parking across two basement levels, backup power, air conditioning throughout, and a reception staffed at any hour. DHA Phase 4's commercial area is roughly three minutes away and the airport about thirty-five.",
    extra: ["Two bathrooms", "Separate living room", "Full kitchen"],
  },
  "gold-crest-1bhk-cozy": {
    summary:
      "The warmest in feel of our Gold Crest one-bedrooms, built around evenings spent in rather than out.",
    description:
      "The warmest in feel of our Gold Crest one-bedrooms, with a living room built around sitting in rather than passing through. It suits longer stays, where the evenings are spent in the apartment rather than out. A separate bedroom, two bathrooms and a full kitchen. Gold Crest Mall is downstairs, so groceries or a meal are a lift ride rather than a drive, and DHA Phase 4's commercial area is about three minutes out for anything the mall does not stock. Free parking across two basement levels, backup power, air conditioning throughout, and reception staffed around the clock.",
    extra: ["Two bathrooms", "Full kitchen", "Gold Crest Mall downstairs"],
  },
  "zameen-opal-studio-apartment-cozy-vibe": {
    summary:
      "A studio in Zameen Opal, Johar Town, set up for one or two people staying a while rather than a night.",
    description:
      "A studio in Zameen Opal, Johar Town, set up for one or two people staying a while rather than for a single night. The kitchen, the work space and the sleeping area share one well-planned room, with a full bathroom off it. Johar Town puts you near the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi, with Emporium Mall and the Johar Town markets close by, which is why the building suits business trips and longer family stays in equal measure. Reception is staffed around the clock, the lifts work, parking is free across two basement levels, and there is backup power with air conditioning throughout.",
    extra: ["Full bathroom", "Kitchen", "Work space"],
  },
  "minimal-one-bed-room-flat-in-parkhouse-gulberg": {
    summary:
      "A pared-back one-bedroom at Park House in Gulberg, sleeping three, at the lower end of our Gulberg range.",
    description:
      "A one-bedroom at Park House in Gulberg, kept deliberately plain: what you need and not much you do not, which is why it sits at the lower end of our Gulberg range. A separate bedroom, its own bathroom and a kitchen, and it sleeps three, so it takes a small family rather than only a couple. Park House was built as studios and one-bedrooms only, so the apartments are compact by design rather than by subdivision. Main Boulevard and Liberty Market are both minutes away. Reception is staffed around the clock, parking is free across two basement levels, and the building runs on backup power with air conditioning throughout.",
    extra: ["Separate bedroom", "Full kitchen", "Sleeps three"],
  },
  "one-bed-room-apartment-1bhk-flat-in-gulberg": {
    summary: "A one-bedroom at Zameen Aurum in Gulberg, a few minutes from Main Boulevard.",
    description:
      "A one-bedroom at Zameen Aurum in Gulberg. It is a proper one-bedroom rather than a studio with a partition: a separate bedroom, its own bathroom and a kitchen, sleeping two. Main Boulevard is a few minutes away, Liberty Market is close by for shopping, and Gaddafi Stadium a short drive when there is cricket on. The building runs to eleven floors above ground over three basements, with reception staffed around the clock, working lifts, free parking across two basement levels, backup power and air conditioning throughout.",
    extra: ["Separate bedroom", "Full kitchen", "Own bathroom"],
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(apartments);

  for (const [slug, copy] of Object.entries(COPY)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) {
      console.log(`missing: ${slug}`);
      continue;
    }
    const amenities = [...COMMON, ...copy.extra];
    console.log(
      `${dryRun ? "would write" : "wrote"} ${slug} — ${copy.description.length} chars, ${amenities.length} amenities`,
    );
    if (!dryRun) {
      await db
        .update(apartments)
        .set({
          summary: copy.summary,
          description: copy.description,
          amenities,
          updatedAt: new Date(),
        })
        .where(eq(apartments.id, row.id));
    }
  }

  if (!dryRun) {
    const live = (await db.select().from(apartments)).filter((a) => a.published);
    console.log(`\nlive listings with no description: ${live.filter((a) => !a.description.trim()).length}`);
    const banned = live.filter((a) =>
      /gym|pool|sauna|spa\b/i.test(a.summary + " " + a.description + " " + a.amenities.join(" ")),
    );
    console.log(`live listings claiming unavailable facilities: ${banned.length}`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
