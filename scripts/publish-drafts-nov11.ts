/**
 * Publishes three apartment drafts, 11 Nov 2026, per .claude/skills/apartment-description.
 * Guests and bathrooms follow the owner's fixed rules. Sizes: Gold Crest 1-beds use the
 * building's common 980 sq ft; the Penta Square 2-bed with maid room is 1,702 sq ft per
 * the DHA Penta Square brochure (2022), with three bathrooms per portal listings.
 * Not published: one-bed-in-gold-crest, the same flat as the live gold-crest-1bhk-blue.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts-nov11.ts [--apply]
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
  guests: number;
  bathrooms: number;
  area: number;
};

const DRAFTS: Draft[] = [
  {
    draftSlug: "penta-square-2-bed-with-mad-room-7-sleeps",
    slug: "penta-square-2bhk-maid-room",
    name: "Penta Square 2BHK Maid Room",
    buildingSlug: "penta-square",
    guests: 7,
    bathrooms: 3,
    area: 1702,
    seoTitle: "2-Bed Apartment with Maid Room in Penta Square, DHA",
    seoFocusKeyword: "2 bed apartment penta square dha",
    seoDescription:
      "2 bed apartment in Penta Square, DHA Phase 5 with a maid room, a Persian rug lounge and dining for six. Sleeps up to seven, no deposit on standard stays.",
    summary: "A Persian rug lounge, dining for six and a maid room with its own bed. Our first two-bed in Penta Square.",
    description: `Cream sofas sit around a round wooden table on a red Persian rug in the lounge, with lit shelves on both sides of the TV. A wooden slatted screen splits it from the dining table, which seats six. The main bedroom has a tall cream headboard, royal blue velvet curtains, a small sofa by the window and an arched mirror. The second bedroom has a wooden headboard and two brass lamps, and there is a maid room with its own single bed, so a family can bring help along. The main bathroom is white marble with a glass shower. Two bedrooms plus the maid room, sleeps up to seven.

This is our first two-bedroom in Penta Square, DHA Phase 5, so it suits a family that has outgrown our one-beds here. The mall is inside the complex, there are cafes on the ground floor and the Main Boulevard is about two minutes away. Housekeeping comes daily, reception and security are there all night, and there is no deposit on standard stays.`,
    amenities: [
      "Maid room with single bed",
      "Two bedrooms",
      "Dining table for six",
      "Lounge with lit display shelves",
      "Glass shower",
      ...STANDARD,
    ],
    photoOrder: [1, 0, 4, 3, 8, 6, 9, 7, 5, 2],
    imageAlts: [
      "Lounge with cream sofas and a red Persian rug in a Penta Square two-bedroom, DHA Phase 5",
      "Dining table for six beside a wooden slatted screen and the lounge",
      "Beige sofa with peach cushions between brass table lamps",
      "Main bedroom with royal blue velvet curtains and an arched floor mirror",
      "Second bedroom with a wooden headboard and brass lamps",
      "Main bed with a tall channelled cream headboard",
      "Bed with a wooden headboard by the door to the hall",
      "Maid room with a single bed and a brass lamp",
      "Pink two seat sofa beside the slatted screen",
      "White marble bathroom with a glass shower",
    ],
  },
  {
    draftSlug: "one-bed-gold-crest",
    slug: "gold-crest-1bhk-wingback",
    name: "Gold Crest 1BHK Wingback",
    buildingSlug: "gold-crest",
    guests: 3,
    bathrooms: 1,
    area: 980,
    seoTitle: "Wingback 1-Bed Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "1 bed flat for rent dha phase 4",
    seoDescription:
      "1 bed flat for rent in DHA Phase 4: a gold wingback bed, two shell velvet chairs and a grey velvet lounge at Gold Crest. Sleeps three, mall downstairs.",
    summary: "A gold wingback bed, two shell shaped velvet chairs and grey sofas under a ring light. Gold Crest, DHA Phase 4.",
    description: `The bed is the first thing you see: a tall gold wingback headboard, buttoned all over, with two cream velvet chairs shaped like shells facing it across a wood floor laid in stripes. Gold curtains run the length of the window and there is a TV on the wall, so you can watch from the bed or from the chairs. The lounge is separate and calmer in colour, with two grey velvet sofas around a black square table, a ring light hanging from the ceiling and a small corner with black chairs. One bedroom, one bathroom, sleeps up to three.

Gold Crest is the DHA Phase 4 tower with the mall right underneath, so food, a pharmacy and coffee are a lift ride away. The Phase 4 commercial area is about three minutes out and the airport about 35. If you want a short-stay apartment in DHA that feels a bit grand without the price of the bigger flats, this is a good pick. Housekeeping comes daily and the generator takes over within about 30 seconds when the power goes.`,
    amenities: [
      "Separate bedroom",
      "Gold wingback bed",
      "Velvet lounge chairs",
      "Separate lounge",
      ...STANDARD,
    ],
    photoOrder: [1, 2, 0, 4, 3],
    imageAlts: [
      "Bed with a gold tufted wingback headboard and shell velvet chairs in a Gold Crest one-bedroom, DHA Phase 4",
      "Lounge with grey velvet sofas, a black coffee table and a ring pendant light",
      "Grey sofas and TV wall with black chairs in the corner",
      "Bed facing two shell shaped velvet chairs and a wall mounted TV",
      "Bedroom with a tall wardrobe, TV and velvet chairs",
    ],
  },
  {
    draftSlug: "luxury-on-bed-in-gold-crest",
    slug: "gold-crest-1bhk-fireplace",
    name: "Gold Crest 1BHK Fireplace",
    buildingSlug: "gold-crest",
    guests: 3,
    bathrooms: 1,
    area: 980,
    seoTitle: "1-Bed Apartment with Fireplace in Gold Crest, DHA",
    seoFocusKeyword: "gold crest 1 bed apartment with fireplace",
    seoDescription:
      "Gold Crest 1 bed apartment with an electric fireplace, a brown corner sofa and a bed by a tall window over DHA Phase 4. Sleeps three, mall downstairs.",
    summary: "An electric fireplace under the TV, a brown corner sofa and a bed by a tall window over DHA.",
    description: `An electric fireplace with a flame effect is set into the wall under the TV, and on a cold Lahore night it does a lot for the room. The lounge has a long brown corner sofa, a black marble coffee table and a stone feature wall with a horse sculpture on a shelf. The bedroom walls are wood panelled with light marble style inserts, and the bed sits right next to a tall window looking out over DHA. There is a TV on the bedroom wall too, a padded bench at the foot of the bed and a pair of orange velvet armchairs by the dining table. One bedroom, one bathroom, sleeps up to three.

Gold Crest is the tower in DHA Phase 4 with the mall downstairs, about three minutes from the Phase 4 commercial area. It is one of our warmer looking one-beds and a good daily rental apartment in Lahore for a winter trip. Reception and security are on all night, we reply on WhatsApp within five minutes, and there is no deposit on standard stays.`,
    amenities: [
      "Electric fireplace",
      "Separate bedroom",
      "Corner sofa",
      "City view from bedroom",
      "Dining table",
      ...STANDARD,
    ],
    photoOrder: [1, 0, 4, 2, 5, 3],
    imageAlts: [
      "Lounge with a brown corner sofa and a stone feature wall in a Gold Crest one-bedroom, DHA Phase 4",
      "Bed beside a tall window over DHA with wood panelled walls",
      "Electric fireplace below the TV with a black marble table in front",
      "Bed facing a TV on a wood and marble panelled wall",
      "Bed with the TV and a door through to the lounge",
      "Orange velvet armchairs by the dining table",
    ],
  },
];

const SIBLING_FIXES: { slug: string; from: string; to: string }[] = [];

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
      guests: d.guests,
      bathrooms: d.bathrooms,
      area: d.area,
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
  const file = join(dir, `publish-drafts-nov11.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Applied ${updates.length} updates.`);
  process.exit(0);
}

main();
