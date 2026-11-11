/**
 * Publishes five apartment drafts, 9 Nov 2026. Copy is written from each
 * unit's photos per .claude/skills/apartment-description, in plain spoken
 * language at the owner's request.
 *
 * Floor area stays 0 on all five: the owner has not given a figure and the
 * page leaves area out when it is 0, so no size is guessed. Prices are left
 * exactly as entered.
 *
 * Not published:
 *   - zameen-aurum-one-bed: 9 of 10 frames match the live 1bhk-zameen-aurum.
 *   - park-house-studio: the same flat as the live
 *     studio-apartment-park-house-gulberg, relit pink.
 *   - luxury-one-bed-gold-crest: photos show two different lounges, teal sofas
 *     and cream sofas. Waiting on the owner to say which is current.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts-nov9.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts-nov9.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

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

type Draft = {
  draftSlug: string;
  slug: string;
  name: string;
  buildingSlug: string;
  seoTitle: string;
  seoFocusKeyword: string;
  seoDescription: string;
  summary: string;
  description: string;
  amenities: string[];
  /** Indexes into the uploaded images. The first one is the cover. */
  photoOrder: number[];
  /** Alt text, in the new photo order. */
  imageAlts: string[];
};

const DRAFTS: Draft[] = [
  {
    draftSlug: "gold-crest-two-bed-room-apartment",
    slug: "gold-crest-2bhk-black-velvet",
    name: "Gold Crest 2BHK Black Velvet",
    buildingSlug: "gold-crest",
    seoTitle: "Black Velvet 2-Bed Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "2 bed apartment gold crest dha lahore",
    seoDescription:
      "2 bed apartment in Gold Crest, DHA Lahore with black velvet sofas, a white marble TV wall and the mall downstairs. Sleeps four, cleaned every day.",
    summary: "Three black velvet sofas, a white marble TV wall with big black veins and two separate bedrooms in Gold Crest.",
    description: `You open the door and the lounge is all black velvet. Three sofas sit around a black marble coffee table, the cushions have a bit of gold in them, and the TV is on a white marble wall with big black veins running through it. A round black dining table sits next to the kitchen. The kitchen has a long white counter, a microwave and a washing machine. One bedroom has a black wall and a stitched velvet headboard. The other has wood floors, a black and gold striped headboard and an armchair in the corner. There is one bathroom with a glass shower and a granite counter, and the flat sleeps four.

This is a 2 bedroom apartment in DHA Phase 4, inside Gold Crest, so the mall is right downstairs and you don't need a car for food or shopping. The airport is 15 minutes at most and Packages Mall is about 20. Housekeeping comes every day, reception is there all night, and the generator keeps the AC running when the power goes.`,
    amenities: [
      "Two bedrooms",
      "Black velvet sofas",
      "White marble TV wall",
      "Round dining table",
      "Long kitchen counter",
      "Built-in microwave",
      "Washing machine",
      "Glass shower",
      ...STANDARD,
    ],
    photoOrder: [0, 1, 5, 2, 4, 8, 3, 6, 9, 7],
    imageAlts: [
      "Lounge with black velvet sofas in a two-bedroom Gold Crest apartment, DHA Phase 4",
      "Bedroom with a black wall and stitched velvet headboard at Gold Crest",
      "Second bedroom with a black and gold striped headboard and wood floor",
      "Black velvet sofas facing a white marble TV wall with black veins",
      "Second bedroom with an armchair and a painting of the sea",
      "TV on a white marble wall between black slatted panels",
      "Round black dining table beside the kitchen counter",
      "Kitchen with a long white counter and a washing machine",
      "Bathroom with a granite counter and a white vessel basin",
      "Glass shower and granite counter in the bathroom",
    ],
  },
  {
    draftSlug: "studio-in-indigo",
    slug: "indigo-wave-studio",
    name: "Indigo Wave Studio",
    buildingSlug: "indigo",
    seoTitle: "Wave Wall Studio Apartment in Indigo, Gulberg Lahore",
    seoFocusKeyword: "indigo studio apartment gulberg",
    seoDescription:
      "Indigo studio apartment in Gulberg, Lahore with a lit wave wall, red velvet sofa and rain shower. Sleeps two, housekeeping daily, near Liberty Market.",
    summary: "A wave shaped wall lit from behind, a red velvet sofa and a green armchair. Our first studio in Indigo, Gulberg.",
    description: `Behind the bed there is a ribbed wall cut like a wave, with a warm light running along the top of it, and at night that light is most of what you need. The bed has a soft curved headboard with grey and rust cushions, and there is a green armchair by the curtains. On the other side of the room you get a long red velvet sofa with a small marble table, a TV set into a lit panel and a tall arched mirror. It is a studio, so all of this is one room. The kitchen corner has a gas hob, a chimney and cupboards, and the bathroom has a rain shower. It sleeps two and suits a couple best.

This is our first studio apartment in Gulberg's Indigo Heights, a 22-level building close to Main Boulevard and Liberty Market. There is security around the clock and parking in the basement. We send housekeeping every day, and if you message us on WhatsApp you will hear back within five minutes, even at 3 in the morning.`,
    amenities: [
      "Open-plan studio",
      "Lit wave feature wall",
      "Red velvet sofa",
      "Green armchair",
      "Gas hob",
      "Chimney hood",
      "Rain shower",
      "Full-length arched mirror",
      ...STANDARD,
    ],
    photoOrder: [6, 0, 5, 1, 2, 4, 3],
    imageAlts: [
      "Bed under a lit wave shaped wall in a studio apartment at Indigo, Gulberg Lahore",
      "Red velvet sofa and small marble table under the lit wave wall",
      "Curved headboard with grey and rust cushions",
      "TV set into a lit panel beside a tall arched mirror",
      "Gas hob and kitchen utensils in the studio's kitchen corner",
      "Kitchen corner with a chimney hood and cupboards",
      "Rain shower in the bathroom",
    ],
  },
  {
    draftSlug: "one-bed-in-zameen-opal-with-snooker-table",
    slug: "zameen-opal-1bhk-snooker",
    name: "Zameen Opal 1BHK Snooker",
    buildingSlug: "zameen-opal",
    seoTitle: "1-Bed Apartment with Snooker Table in Zameen Opal, Lahore",
    seoFocusKeyword: "apartment with snooker table lahore",
    seoDescription:
      "Apartment with snooker table in Lahore: a Zameen Opal one-bed in Johar Town with a starlit ceiling, a separate bedroom and covered parking. Sleeps two.",
    summary: "A red snooker table under a ceiling full of stars. Yes, in a one-bed flat, at Zameen Opal in Johar Town.",
    description: `There is a red snooker table in the lounge, right under a ceiling full of little stars. Three hanging lamps sit low over the table, the walls are dark, and there is a big TV on one side and a sofa in the corner, so it feels more like a private games room than a flat. Visitors are allowed, so you can call your friends over for a game. The bedroom is separate and much calmer. It has a wooden headboard, white bedding, a black panel with a round Greek pattern on it and a lamp on a black horse head. One bedroom, one bathroom, for two people.

We have a lot of apartments in Johar Town but only one with a snooker table, and this is it. Zameen Opal is close to the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi, and Emporium Mall is nearby. You get covered parking and reception downstairs. Housekeeping is daily and the generator takes over about 30 seconds after the light goes.`,
    amenities: [
      "Snooker table",
      "Starlit ceiling",
      "Separate bedroom",
      "Lounge sofa",
      "Large wall-mounted TV",
      ...STANDARD,
    ],
    photoOrder: [4, 0, 1, 2, 5, 3],
    imageAlts: [
      "Red snooker table under a starlit ceiling in a Zameen Opal apartment, Johar Town",
      "Bedroom with a wooden headboard and a black panel with a round Greek pattern",
      "Lounge with snooker table, large TV and a lit round wall feature",
      "Bed with white bedding and a dark runner beside a tall curtained window",
      "Snooker table with cues under three hanging lamps",
      "Wooden headboard and a lamp on a black horse head",
    ],
  },
  {
    draftSlug: "one-bed-penta-squre",
    slug: "penta-square-1bhk-burgundy",
    name: "Penta Square 1BHK Burgundy",
    buildingSlug: "penta-square",
    seoTitle: "Burgundy 1-Bed Apartment in Penta Square, DHA Phase 5",
    seoFocusKeyword: "1 bed apartment penta square dha",
    seoDescription:
      "1 bed apartment in Penta Square, DHA Phase 5 with deep burgundy walls, a red rug and a courtyard view. Sleeps two, no deposit on standard stays.",
    summary: "Deep burgundy walls, a red bed and a window over the Penta Square courtyard. The one with real colour.",
    description: `All the walls in this flat are painted deep burgundy, with panel mouldings and small lights that throw a glow up and down. In the day the long cream curtains let plenty of light in, and you look down on the garden path in the Penta Square courtyard. The lounge has cream armchairs, a sofa, a red rug and a dining table, so there is room to eat together. The bed has red and white cushions and a matching red throw, with a tall mirror beside it. There is a kitchen with a sink and a tall fridge freezer, and a marble bathroom. One bedroom, one bathroom, sleeps two.

Our other Penta Square one-beds are mostly cream and grey, so pick this one if you like a room with some colour. It is a 1 bed apartment in DHA Phase 5, the mall is inside the complex, there are cafes on the ground floor and the Main Boulevard is about two minutes away. Housekeeping comes daily, reception is open all night, and there is no deposit on standard stays.`,
    amenities: [
      "Separate bedroom",
      "Burgundy panelled walls",
      "Courtyard view",
      "Dining table",
      "Cream armchairs and sofa",
      "Fridge freezer",
      "Full-length mirror",
      ...STANDARD,
    ],
    photoOrder: [3, 9, 4, 8, 2, 0, 7, 6, 1, 5],
    imageAlts: [
      "Bedroom with burgundy walls and a red bed in a Penta Square apartment, DHA Phase 5",
      "Lounge and dining area with burgundy panelled walls and cream chairs",
      "Bed with red and white cushions and a tall mirror beside it",
      "Lounge with cream sofa, red rug and long cream curtains",
      "Cream armchairs, a flowering plant and a TV against burgundy walls",
      "TV on a burgundy panelled wall above a cream cabinet",
      "Kitchen with a sink and a tall fridge freezer",
      "Marble bathroom with a white basin",
      "View of the apartment blocks from the window",
      "View down to the garden path in the Penta Square courtyard",
    ],
  },
  {
    draftSlug: "zameen-opal-one-bed",
    slug: "zameen-opal-1bhk-palm",
    name: "Zameen Opal 1BHK Palm",
    buildingSlug: "zameen-opal",
    seoTitle: "Bright 1-Bed Flat with Plants in Zameen Opal, Johar Town",
    seoFocusKeyword: "furnished 1 bed flat johar town",
    seoDescription:
      "Furnished 1 bed flat in Johar Town at Zameen Opal, full of plants and daylight, with an oak table and a glass shower. Sleeps two, cleaned every day.",
    summary: "White walls, lots of daylight, palms in baskets and an oak coffee table. The green one at Zameen Opal.",
    description: `Plants everywhere in this one. Palms in baskets, big leafy ones by the window, and white walls so the daylight goes all the way through. The lounge has a curved cream sofa, a second one opposite, an oval oak coffee table on a blue and cream rug, and a big TV. At the end is a white kitchen with a black counter, a black fridge and a kettle, with two cream seats pulled up beside it. The bedroom has a big window, an oak headboard, white sheets and a tall lamp, plus a floating shelf and a mirror you can get ready at. The shower is glass with a rain head. One bedroom, one bathroom, for two.

If you are looking for a 1 bedroom apartment in Johar Town that feels fresh in the morning, start here. Zameen Opal is near the Expo Centre, Emporium Mall and the Johar Town markets. There is covered parking, reception downstairs and someone in to clean every day. You can cancel up to 24 hours before check-in for a full refund.`,
    amenities: [
      "Separate bedroom",
      "Curved cream sofas",
      "Oak coffee table",
      "Open kitchen",
      "Fridge",
      "Kettle",
      "Glass shower",
      ...STANDARD,
    ],
    photoOrder: [0, 4, 1, 5, 2, 7, 3, 6],
    imageAlts: [
      "Bright bedroom with an oak headboard and plants in a Zameen Opal apartment, Johar Town",
      "Lounge with curved cream sofas and an oval oak coffee table",
      "Bed with white sheets beside a palm in a basket",
      "Curved cream sofa facing a large TV and an abstract painting",
      "White kitchen with a black counter and a black fridge",
      "Tall floor lamp and a floating shelf with a mirror",
      "Palm beside a black and white framed sketch",
      "Bathroom with a glass shower and rain head",
    ],
  },
];

/**
 * Indigo now has a studio as well, so "our other Indigo unit" is no longer
 * right on the two one-beds.
 */
const SIBLING_FIXES = [
  { slug: "indigo-one-bed", from: "than our other Indigo unit", to: "than our other Indigo one-bed" },
  { slug: "indigo-open-plan-one-bed", from: "Same building as our other Indigo unit", to: "Same building as our other Indigo one-bed" },
];

const BANNED = /\b(modern|contemporary|stylish|elegant|thoughtfully|welcoming|ideal|perfect|nestled|boasts|premium|state-of-the-art|airbnb|monthly|official)\b/i;
const opener = (text: string) => text.trim().split(/\s+/).slice(0, 2).join(" ").toLowerCase();

async function main() {
  const rows = await db.select().from(apartments);
  const problems: string[] = [];
  const openers = new Map<string, string>();
  const claimed = new Set(DRAFTS.map((d) => d.draftSlug));
  for (const r of rows) {
    if (claimed.has(r.slug)) continue;
    if (r.summary) openers.set(opener(r.summary), r.slug);
    if (r.description) openers.set(opener(r.description), r.slug);
  }
  const usedFocus = new Map(rows.filter((r) => r.seoFocusKeyword).map((r) => [r.seoFocusKeyword.trim().toLowerCase(), r.slug]));
  const backup: unknown[] = [];
  const updates: (() => Promise<unknown>)[] = [];

  for (const d of DRAFTS) {
    const row = rows.find((r) => r.slug === d.draftSlug);
    if (!row) {
      console.log(`${d.draftSlug}: not found, skipped`);
      continue;
    }
    if (row.published) {
      problems.push(`${d.draftSlug}: already published`);
      continue;
    }
    if (rows.some((r) => r.slug === d.slug && r.id !== row.id)) problems.push(`${d.slug}: slug in use`);

    const words = d.description.trim().split(/\s+/).length;
    if (words < 100 || words > 180) problems.push(`${d.slug}: description ${words} words`);
    if (d.description.split(/\n\s*\n/).length !== 2) problems.push(`${d.slug}: description should be two paragraphs`);
    if (d.summary.length > 125) problems.push(`${d.slug}: summary ${d.summary.length} chars`);
    if (d.seoDescription.length < 140 || d.seoDescription.length > 160) problems.push(`${d.slug}: meta ${d.seoDescription.length} chars`);
    if (d.seoTitle.length > 60) problems.push(`${d.slug}: title ${d.seoTitle.length} chars`);

    const texts = [d.summary, d.description, d.seoDescription, d.seoTitle, d.name, ...d.amenities, ...d.imageAlts];
    for (const text of texts) {
      const hit = text.match(BANNED);
      if (hit) problems.push(`${d.slug}: uses "${hit[0]}" in "${text.slice(0, 50)}"`);
      if (/[—–]| - /.test(text)) problems.push(`${d.slug}: dash in "${text.slice(0, 50)}"`);
    }
    for (const text of [d.summary, d.description]) {
      const o = opener(text);
      if (openers.has(o) && openers.get(o) !== d.slug) problems.push(`${d.slug}: opens "${o}" like ${openers.get(o)}`);
      openers.set(o, d.slug);
    }
    const focus = d.seoFocusKeyword.toLowerCase();
    if (usedFocus.has(focus) && usedFocus.get(focus) !== d.draftSlug) problems.push(`${d.slug}: focus keyword used by ${usedFocus.get(focus)}`);
    usedFocus.set(focus, d.draftSlug);

    const n = row.images.length;
    if (d.photoOrder.length !== n || new Set(d.photoOrder).size !== n || d.photoOrder.some((i) => i < 0 || i >= n)) {
      problems.push(`${d.slug}: photo order does not cover its ${n} images`);
    }
    if (d.imageAlts.length !== n) problems.push(`${d.slug}: ${d.imageAlts.length} alts for ${n} images`);

    const next = {
      slug: d.slug,
      name: d.name,
      buildingSlug: d.buildingSlug,
      seoTitle: d.seoTitle,
      seoH1: d.name,
      seoFocusKeyword: d.seoFocusKeyword,
      seoDescription: d.seoDescription,
      summary: d.summary,
      description: d.description,
      amenities: d.amenities,
      images: d.photoOrder.map((i) => row.images[i]),
      imageAlts: d.imageAlts,
      published: true,
    };
    console.log(`\n${d.draftSlug} -> /apartments/${d.slug} (${words} words, summary ${d.summary.length}, meta ${d.seoDescription.length}, title ${d.seoTitle.length}, cover photo ${d.photoOrder[0]})`);
    backup.push(row);
    updates.push(() => db.update(apartments).set({ ...next, updatedAt: new Date() }).where(eq(apartments.id, row.id)));
  }

  for (const fix of SIBLING_FIXES) {
    const row = rows.find((r) => r.slug === fix.slug);
    if (!row || !row.description.includes(fix.from)) {
      problems.push(`${fix.slug}: expected text not found`);
      continue;
    }
    backup.push(row);
    const description = row.description.replace(fix.from, fix.to);
    console.log(`\n${fix.slug}: "${fix.from}" -> "${fix.to}"`);
    updates.push(() => db.update(apartments).set({ description, updatedAt: new Date() }).where(eq(apartments.id, row.id)));
  }

  const snooker = rows.filter((r) => r.published && /snooker/i.test(r.description + r.summary)).map((r) => r.slug);
  if (snooker.length) problems.push(`"only one with a snooker table" is wrong, also in: ${snooker.join(", ")}`);

  if (problems.length) {
    console.error("\nPROBLEMS:\n" + problems.join("\n"));
    process.exit(1);
  }
  if (!apply) {
    console.log("\nAll checks passed. Dry run, pass --apply to write.");
    process.exit(0);
  }

  // Backups live outside the repo, with the other database backups.
  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `publish-drafts-nov9.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Applied ${updates.length} updates.`);
  process.exit(0);
}

main();
