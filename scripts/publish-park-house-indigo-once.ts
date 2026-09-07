/**
 * Writes real, photo-grounded copy for the five apartments that had photos
 * but no description, and publishes them — three at Park House, two at
 * Indigo Heights.
 *
 * Written from the actual listing photos plus the two buildings' confirmed
 * facts (about.md / buildings table): Park House is studios and one-bedrooms
 * only over two basements near Main Boulevard and Liberty Market; Indigo
 * Heights runs twenty-two levels over three basements in Gulberg. Nothing
 * about floor number, view, or exact amenities is invented — where a photo
 * or a confirmed fact didn't cover it, it's left out rather than guessed.
 *
 * Also: the CORE amenity list every other listing carries was missing from
 * all five (an existing gap, not something these five did differently), and
 * one listing's name and slug both misspelled "Gulberg" as "guberg" — fixed
 * since it was never published, so no redirect is needed.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-park-house-indigo-once.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const CORE = [
  "High-speed Wi-Fi",
  "Smart TV with Netflix",
  "Air conditioning",
  "24/7 backup power",
  "Daily housekeeping",
  "24/7 reception & security",
];

const updates = [
  {
    slug: "studio-apartment-park-house",
    name: "Classic Studio",
    summary:
      "A straightforward studio at Park House — dark wood furniture, a kitchenette built into the same room, nothing extra.",
    description:
      "One open room at Park House: bed, a small seating corner, and a kitchenette along the back wall, all in the same space rather than separated off. Dark wood furniture, a black-and-cream patterned throw, marble-look tile. It's the plainer of our two Park House studios — no accent wall or statement art, just a clean, furnished room at the lower end of our price range. Park House was built as studios and one-bedrooms only, so units are compact by design, not by subdivision. Minutes from Main Boulevard and Liberty Market, with round-the-clock reception, free parking across two basement levels, and backup power throughout.",
  },
  {
    slug: "park-house-one-1bhk-cozy-flat-gulberg",
    name: "Cozy One Bed",
    summary:
      "A one-bedroom at Park House with a mustard-and-charcoal living room and a curved sofa that's the first thing you notice.",
    description:
      "The one-bedroom we'd actually call cozy rather than just name that way — a curved mustard sofa and matching armchair, a round coffee table, a patterned rug that does most of the work in the room. Smaller than our other Park House units at 450 sqft, which is honest: this suits one person or a couple who wants a well-decorated space, not a family stretching for room. Same building as our studios — minutes from Main Boulevard and Liberty Market, staffed reception around the clock, free basement parking, backup power throughout.",
  },
  {
    slug: "studio-apartment-park-house-cozy",
    name: "Designer Studio",
    summary:
      "A studio at Park House with an olive accent wall, a giraffe-print throw, and proper wall art instead of the usual print.",
    description:
      "The more deliberately decorated of our two Park House studios, at the same price as the plainer one. An olive-green accent wall behind the bed, a quilted cream headboard panel, pendant lights either side instead of a single overhead fixture, and real framed prints rather than a generic canvas. Same footprint and layout as our other Park House studio — this is a decor choice, not a size difference. Minutes from Main Boulevard and Liberty Market, round-the-clock reception, free basement parking, backup power throughout.",
  },
  {
    slug: "indigo-one-bed",
    name: "Boutique One Bed",
    summary:
      "A one-bedroom at Indigo Heights with warmer styling than most of our units — a proper dressing table, plants, and marble-look tile.",
    description:
      "A one-bedroom at Indigo Heights, styled a shade warmer than our other Indigo unit — a round mirror over a proper dressing table, a plant in the corner, a reading lamp on each side of the bed rather than one overhead light. Marble-look tile throughout, a separate bathroom, and enough wardrobe space that a week's stay doesn't mean living out of a suitcase. Indigo Heights runs to twenty-two levels with reception and security around the clock and three basement levels of parking, close to Gulberg's commercial stretch. Suits a couple or a solo guest who'd rather the room feel put together than just filled.",
  },
  {
    // Was one-bed-in-indigo-guberg-lahore — "Gulberg" misspelled in both the
    // name and the URL. Never published, so renaming needs no redirect.
    slug: "one-bed-in-indigo-guberg-lahore",
    newSlug: "indigo-open-plan-one-bed",
    name: "Open Plan One Bed",
    summary:
      "A one-bedroom at Indigo Heights with a long open-plan living room and space to actually spread out.",
    description:
      "The second one-bedroom we have at Indigo Heights, and a different mood from the first — a long grey sectional that runs the length of the room, a wall of colour rather than anything muted, and a small dining table near the kitchen end. The layout runs longer and narrower than a typical one-bed, which works in its favour: the living area and the bedroom feel properly separate instead of sharing one open room. Same building as our other Indigo unit — twenty-two levels, round-the-clock reception and security, three basement levels of parking, close to Gulberg's commercial stretch.",
  },
];

async function main() {
  for (const u of updates) {
    const [row] = await db.select().from(apartments).where(eq(apartments.slug, u.slug)).limit(1);
    if (!row) {
      console.log(`  ${u.slug} — not found, skipped`);
      continue;
    }

    await db
      .update(apartments)
      .set({
        slug: "newSlug" in u ? u.newSlug : u.slug,
        name: u.name,
        summary: u.summary,
        description: u.description,
        amenities: CORE,
        published: true,
        updatedAt: new Date(),
      })
      .where(eq(apartments.id, row.id));

    console.log(`  ${u.slug} → published as "${u.name}"${"newSlug" in u ? ` (slug fixed to ${u.newSlug})` : ""}`);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});
