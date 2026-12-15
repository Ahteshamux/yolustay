/**
 * Publishes the two Zameen Opal drafts (Nov 2026) on the owner's go, 15 Dec
 * 2026, with the best photo first. The PlayStation listing's photo of a guest
 * playing is kept but not used as the cover. Same checks as
 * publish-gold-crest-dec15.ts.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-zameen-opal-dec15.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-zameen-opal-dec15.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const apply = process.argv.includes("--apply");

const SERVICE = [
  "High-speed Wi-Fi",
  "Smart TV",
  "Air conditioning",
  "Backup power",
  "Daily housekeeping",
  "24/7 reception & security",
  "Covered parking",
  "Lift access",
];

type Listing = {
  draft: string;
  slug: string;
  name: string;
  bedrooms: number;
  bathrooms: number;
  guests: number;
  seoTitle: string;
  seoFocusKeyword: string;
  seoDescription: string;
  summary: string;
  description: string;
  amenities: string[];
  /** Indexes into the draft's photos, best first. */
  photoOrder: number[];
  /** One per photo, in the new order. */
  imageAlts: string[];
};

const LISTINGS: Listing[] = [
  {
    draft: "zameen-opal-one-bed",
    slug: "zameen-opal-1bhk-cocoa",
    name: "Zameen Opal 1BHK Cocoa",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Brown 1-Bed Apartment in Zameen Opal, Johar Town",
    seoFocusKeyword: "1 bed apartment in johar town with open kitchen",
    seoDescription:
      "1 bed apartment in Johar Town with an open kitchen at Zameen Opal: a brown L-shaped sofa, white panelled walls and an arched headboard. Sleeps three.",
    summary: "A brown L-shaped sofa, white wall panels and an arched wooden headboard, with an open kitchen, at Zameen Opal.",
    description: `Chocolate brown and white is the look here. The lounge has a brown L-shaped sofa with white cushions, white panelling on the lower walls, three framed prints of old city streets and a wooden slat TV wall with shelves to one side. The kitchen is open to the lounge, with white cupboards and a black counter. In the bedroom, a white padded bed sits under a tall arched wooden headboard with a pendant light hanging on each side. The bathroom has a corner glass shower and a black vanity. One bedroom, one bathroom, sleeps up to three.

It is a Zameen Opal apartment in Johar Town, close to the Expo Centre and Emporium Mall. Housekeeping is daily, reception and security are there 24/7, and the generator picks up in about 30 seconds when the power cuts.`,
    amenities: ["Separate bedroom", "Open kitchen", "L-shaped sofa", "Glass shower", ...SERVICE],
    photoOrder: [0, 2, 1, 8, 3, 6, 4, 5, 7],
    imageAlts: [
      "Brown L-shaped sofa and a slatted TV wall in a Zameen Opal one-bedroom, Johar Town",
      "White padded bed under an arched wooden headboard with two pendant lights",
      "Open kitchen with white cupboards and a black counter behind the sofa",
      "Lounge with white wall panels, framed prints and a long mirror",
      "Round wooden coffee table in front of the brown sofa",
      "TV on a wooden slat wall with shelves beside it",
      "Bathroom basin on a black counter",
      "Corner glass shower",
      "Bathroom with a glass shower and a black vanity",
    ],
  },
  {
    draft: "one-bed-zameen-opal-with-playstation",
    slug: "zameen-opal-1bhk-playstation",
    name: "Zameen Opal 1BHK PlayStation",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    seoTitle: "1-Bed Apartment with PlayStation, Zameen Opal Johar Town",
    seoFocusKeyword: "apartment with playstation lahore",
    seoDescription:
      "Apartment with PlayStation in Lahore at Zameen Opal, Johar Town: a backlit TV wall, white curved sofas and a black and white bedroom. Sleeps three.",
    summary: "A PlayStation under a backlit TV wall, white curved sofas and black bedding against white panels, at Zameen Opal.",
    description: `Pick up a controller and settle in. The TV in this one-bedroom sits in a backlit frame on the lounge wall with a PlayStation set up underneath, facing white curved sofas and a round black coffee table, with tall plants in the corners. The floor is glossy white and the walls are panelled, so the room stays bright even at night. The kitchen has white cupboards and a black counter. The bedroom flips the colours: black sheets and pillows on a padded white bed, dark curtains, a floor lamp and a white wardrobe. One bedroom, one bathroom, sleeps up to three.

For a 1 bedroom apartment in Johar Town that is made for a few nights in, this is the fun one. Zameen Opal is close to the Expo Centre and Emporium Mall. Rooms are cleaned every day, we reply on WhatsApp within five minutes, and there is no deposit on standard stays.`,
    amenities: ["Separate bedroom", "PlayStation", "Backlit TV wall", "Wardrobe", ...SERVICE],
    photoOrder: [2, 3, 6, 4, 0, 5, 1],
    imageAlts: [
      "White lounge with curved sofas and a backlit TV wall in a Zameen Opal one-bedroom, Johar Town",
      "Bed with black sheets and a padded white frame by dark curtains",
      "Backlit TV wall with plants and a round black table",
      "Bedroom with white wall panels, a floor lamp and a bedside table",
      "Guest playing on the PlayStation in the lounge",
      "Bedroom with a white wardrobe and black bedding",
      "Lounge, kitchen and bedroom of the apartment",
    ],
  },
];

const BANNED = /\b(modern|contemporary|stylish|elegant|thoughtfully|welcoming|ideal|perfect|nestled|boasts|premium|state-of-the-art|airbnb|monthly|official)\b/i;
const opener = (t: string) => t.trim().split(/\s+/).slice(0, 2).join(" ").toLowerCase();

async function main() {
  const rows = await db.select().from(apartments);
  const problems: string[] = [];
  const mine = new Set(LISTINGS.map((l) => l.draft));
  const others = rows.filter((r) => !mine.has(r.slug));

  for (const l of LISTINGS) {
    const row = rows.find((r) => r.slug === l.draft);
    const p = (m: string) => problems.push(`${l.draft}: ${m}`);
    if (!row || row.published) { p("not a draft any more"); continue; }
    if (rows.some((r) => r.slug === l.slug)) p("slug in use");
    if (others.some((r) => r.seoFocusKeyword.trim().toLowerCase() === l.seoFocusKeyword)) p("focus keyword in use");
    if (LISTINGS.filter((x) => x.seoFocusKeyword === l.seoFocusKeyword).length > 1) p("focus keyword repeated");
    const words = l.description.trim().split(/\s+/).length;
    if (words < 100 || words > 180) p(`description ${words} words`);
    if (l.description.split(/\n\s*\n/).length !== 2) p("description should be two paragraphs");
    if (l.summary.length > 125) p(`summary ${l.summary.length}`);
    if (l.seoDescription.length < 140 || l.seoDescription.length > 160) p(`meta ${l.seoDescription.length}`);
    if (l.seoTitle.length > 60) p(`title ${l.seoTitle.length}`);
    for (const t of [l.summary, l.description, l.seoDescription, l.seoTitle, l.name, ...l.amenities, ...l.imageAlts]) {
      const hit = t.match(BANNED);
      if (hit) p(`uses "${hit[0]}"`);
      if (/[—–]| - /.test(t)) p(`dash in "${t.slice(0, 40)}"`);
    }
    const all = [...others, ...LISTINGS.filter((x) => x !== l).map((x) => ({ slug: x.slug, summary: x.summary, description: x.description }))];
    for (const r of all) {
      for (const t of [r.summary, r.description]) {
        if (t && (opener(t) === opener(l.summary) || opener(t) === opener(l.description))) p(`opens like ${r.slug}`);
      }
    }
    const n = row.images.length;
    if (l.photoOrder.length !== n || new Set(l.photoOrder).size !== n || l.photoOrder.some((i) => i >= n)) p(`photo order vs ${n} images`);
    if (l.imageAlts.length !== n) p(`${l.imageAlts.length} alts for ${n} images`);
    if (!row.priceUsd) p("USD price empty");
    console.log(`${l.draft} -> /apartments/${l.slug} (${words} words, summary ${l.summary.length}, meta ${l.seoDescription.length}, title ${l.seoTitle.length})`);
  }

  if (problems.length) {
    console.error("PROBLEMS:\n" + problems.join("\n"));
    process.exit(1);
  }
  for (const l of LISTINGS) {
    const row = rows.find((r) => r.slug === l.draft)!;
    if (row.bathrooms !== l.bathrooms) console.log(`NOTE ${l.draft}: record says ${row.bathrooms} bathrooms`);
  }
  if (!apply) {
    console.log("All checks passed. Dry run, pass --apply to write.");
    process.exit(0);
  }
  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `publish-zameen-opal-dec15.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(rows.filter((r) => mine.has(r.slug)), null, 2));
  console.log(`Backup: ${file}`);
  for (const l of LISTINGS) {
    const row = rows.find((r) => r.slug === l.draft)!;
    await db
      .update(apartments)
      .set({
        slug: l.slug,
        name: l.name,
        bedrooms: l.bedrooms,
        bathrooms: l.bathrooms,
        guests: l.guests,
        seoTitle: l.seoTitle,
        seoH1: l.name,
        seoFocusKeyword: l.seoFocusKeyword,
        seoDescription: l.seoDescription,
        summary: l.summary,
        description: l.description,
        amenities: l.amenities,
        images: l.photoOrder.map((i) => row.images[i]),
        imageAlts: l.imageAlts,
        published: true,
        updatedAt: new Date(),
      })
      .where(eq(apartments.id, row.id));
    console.log(`Published ${l.slug}`);
  }
  process.exit(0);
}

main();
