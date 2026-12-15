/**
 * Publishes the six Gold Crest drafts the owner added on 14 Dec 2026, with the
 * best photo first, and swaps the home page "Handpicked" six for the listings
 * with the strongest cover photos (owner's request, 15 Dec 2026).
 *
 * Floor area stays 0 where the owner hasn't given it (the card then hides it).
 * Guests and bathrooms follow the owner's rules: studio and 1-bed 3, Gold
 * Crest 2-bed 3 bathrooms and 7 guests. PKR and USD are left as entered.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-gold-crest-dec15.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-gold-crest-dec15.ts --apply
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
    draft: "gold-crest-one-bed",
    slug: "gold-crest-1bhk-city-lights",
    name: "Gold Crest 1BHK City Lights",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Blue 1-Bed Apartment with City View Balcony, Gold Crest DHA",
    seoFocusKeyword: "1 bed apartment with city view dha lahore",
    seoDescription:
      "1 bed apartment with city view in DHA Lahore at Gold Crest: a royal blue bed, grey corner sofa and a balcony over the lights. Sleeps three, no deposit.",
    summary: "A royal blue tufted bed, a grey corner sofa and a balcony with a wooden table over the city lights, at Gold Crest.",
    description: `Blue is the thread through this one-bedroom. The bed has a royal blue tufted headboard, two blue velvet chairs sit by the window, and a blue and gold painting hangs over the grey corner sofa and ottoman in the lounge. A round gold mirror by the door catches the whole room. Step out to the balcony and there is a wooden folding table with two chairs, and at night the city lights run all the way to the horizon. The kitchen has a hob, a built-in microwave and mosaic tiles, and the bathroom has a glass shower with a stone bench. One bedroom, one bathroom, sleeps up to three.

It is a Gold Crest apartment in DHA Phase 4, with the mall directly below for groceries and food, and the Phase 4 commercial area about three minutes away. Housekeeping comes every day, reception is staffed around the clock, and the generator takes over in about 30 seconds if the power goes.`,
    amenities: ["Separate bedroom", "Balcony with city view", "Corner sofa", "Built-in microwave", "Glass shower", "Wardrobe", ...SERVICE],
    photoOrder: [1, 7, 6, 4, 2, 5, 3, 0, 8],
    imageAlts: [
      "Grey corner sofa and ottoman under a blue and gold painting in a Gold Crest one-bedroom, DHA Phase 4",
      "Bed with a royal blue tufted headboard and a brass lamp",
      "Balcony with a wooden folding table and chairs over Lahore at night",
      "Bedroom with two blue velvet chairs and a tall wooden wardrobe",
      "The lounge seen in a round gold mirror",
      "Kitchen with a built-in microwave, hob and mosaic tiles",
      "Glass shower with a stone bench beside a granite counter",
      "Blue velvet bed and chairs by the window",
      "White and walnut kitchen cupboards",
    ],
  },
  {
    draft: "one-bed-gold-crest",
    slug: "gold-crest-1bhk-saffron",
    name: "Gold Crest 1BHK Saffron",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Saffron 1-Bed Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "colourful 1 bed apartment gold crest",
    seoDescription:
      "Colourful 1 bed apartment in Gold Crest, DHA Phase 4: saffron walls, a green velvet corner sofa and a breakfast bar with blue stools. Sleeps three.",
    summary: "Saffron walls, a green velvet corner sofa and blue bar stools: the most colourful of our Gold Crest one-beds.",
    description: `Warm yellow walls set the tone the moment you walk in. A green velvet corner sofa sits under a row of black and white eagle prints, the TV hangs on an arched wall of wooden slats, and two blue velvet stools pull up to the breakfast bar by the kitchen. The bedroom has a cream padded headboard, red cushions, an abstract silver painting and a gold bird cage stand in the corner. The bathroom has a glass shower and a bowl basin on a granite counter. One bedroom, one bathroom, sleeps up to three.

If you are after a short stay apartment in DHA with some colour to it, this is a good one to start with. Gold Crest Mall is downstairs, so groceries and dinner never mean going outside, and the DHA Phase 4 commercial area is about three minutes away. Rooms are cleaned daily, reception never closes, and there is no deposit on standard stays.`,
    amenities: ["Separate bedroom", "Corner sofa", "Breakfast bar", "Water dispenser", "Glass shower", ...SERVICE],
    photoOrder: [5, 7, 2, 3, 8, 4, 6, 1, 0],
    imageAlts: [
      "Green corner sofa under black and white eagle prints in a Gold Crest one-bedroom, DHA Phase 4",
      "Cream headboard bed with red cushions and a gold bird cage stand",
      "Breakfast bar with blue velvet stools by the kitchen",
      "TV on an arched wooden slat wall with a gold table lamp",
      "Bedroom with saffron walls and an abstract painting over the bed",
      "Open lounge with saffron walls and a water dispenser by the bar",
      "Arched TV wall seen from the green sofa",
      "Bathroom with a bowl basin on a granite counter",
      "Glass shower with patterned tiles",
    ],
  },
  {
    draft: "one-bed-gold-crest-with-marron-theme",
    slug: "gold-crest-1bhk-maroon",
    name: "Gold Crest 1BHK Maroon",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Maroon 1-Bed Flat in Gold Crest, DHA Phase 4, Lahore",
    seoFocusKeyword: "maroon 1 bed flat gold crest dha",
    seoDescription:
      "Maroon 1 bed flat in Gold Crest, DHA Phase 4, with charcoal panels, a beige sectional and a gold swirl painting over the bed. Sleeps three, cleaned daily.",
    summary: "Maroon and charcoal walls, a big beige sectional and a gold swirl painting over a cream headboard, in Gold Crest.",
    description: `Maroon walls with charcoal panels give this one-bedroom a lot of drama. The lounge is long and open, with a big beige sectional, a dark chaise, a white coffee table and small framed artwork running along the red wall. In the bedroom, a gold swirl painting hangs over a cream channel headboard, with navy sheets, dark lamps, a white standing mirror and two yellow stools. A glass partition at the entrance, a ship's wheel clock and a gold shelf finish it off. One bedroom, one bathroom, sleeps up to three.

It sits in Gold Crest, DHA Phase 4, a 1 bed flat in DHA with the mall directly below for food and shopping. The Phase 4 commercial area is about three minutes by car. Daily housekeeping is included, reception and security are there 24/7, and the basement generator keeps the AC running through load shedding.`,
    amenities: ["Separate bedroom", "Sectional sofa", "Standing mirror", ...SERVICE],
    photoOrder: [0, 1, 2, 3, 4],
    imageAlts: [
      "Beige sectional sofa against maroon walls in a Gold Crest one-bedroom, DHA Phase 4",
      "Cream channel headboard bed under a gold swirl painting",
      "Bed with navy sheets beside a white standing mirror",
      "Bedroom with maroon walls, a wall TV and two yellow stools",
      "Entrance with a glass partition, a ship's wheel clock and a gold shelf",
    ],
  },
  {
    draft: "studio-apartment-gold-crest",
    slug: "gold-crest-studio-corner",
    name: "Gold Crest Studio Corner",
    bedrooms: 0,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Corner Studio Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "corner studio apartment gold crest",
    seoDescription:
      "Corner studio apartment in Gold Crest, DHA Phase 4, with windows on two sides, grey velvet sofas and a round dining table. Sleeps three, cleaned daily.",
    summary: "Windows on two sides, grey velvet sofas and a tall padded headboard, in a corner studio at Gold Crest.",
    description: `Corner units get light from two sides, and in this one the windows run along both walls. Grey velvet sofas and a stone coffee table face the wall TV at one end, a round white table with grey velvet chairs sits in the middle, and the bed is at the far end under a tall grey padded headboard, with a wooden wardrobe beside it. The bathroom has a glass shower and a granite counter. One open room, one bathroom, sleeps up to three.

As a studio apartment in Gold Crest it gives you the mall right downstairs and the DHA Phase 4 commercial area about three minutes away. We reply on WhatsApp within five minutes at any hour, the room is cleaned every day, and the generator takes over in about 30 seconds when the power goes.`,
    amenities: ["Corner windows", "Round dining table", "Wardrobe", "Glass shower", ...SERVICE],
    photoOrder: [5, 3, 4, 1, 0, 2],
    imageAlts: [
      "Corner studio in Gold Crest, DHA Phase 4, with windows on two sides, sofas and the bed",
      "Bed with a tall grey padded headboard and a wooden wardrobe",
      "Grey velvet sofas and a stone coffee table facing the wall TV",
      "Round table with grey velvet chairs in front of the bed",
      "Bed by the window with the city outside",
      "Bathroom with a glass shower and a granite counter",
    ],
  },
  {
    draft: "studio-gold-crest-barbie-and-royal-theme",
    slug: "gold-crest-studio-rose",
    name: "Gold Crest Studio Rose",
    bedrooms: 0,
    bathrooms: 1,
    guests: 3,
    seoTitle: "Pink and Olive Studio Apartment in Gold Crest, DHA",
    seoFocusKeyword: "pink and green studio apartment dha",
    seoDescription:
      "Pink and green studio apartment in DHA at Gold Crest: olive walls trimmed in gold, pink velvet sofas and a pink velvet bed. Sleeps three, cleaned daily.",
    summary: "Olive walls trimmed in gold, pink velvet sofas and a pink velvet bed: the most dressed up of our Gold Crest studios.",
    description: `Pink and green is a bold mix, and here it works. The walls are olive green with thin gold frames, the sofas are dusty pink velvet piled with emerald cushions, and the curtains are pink too, floor to ceiling. Gold and marble side tables, botanical prints and a sunburst mirror over a gold ring console fill in the rest. The bed sits in the same open room under a pink velvet headboard, with green cushions to match. One bathroom, sleeps up to three.

For a studio apartment in DHA with real character, this is the one to look at. It is in Gold Crest, DHA Phase 4, with the mall directly below and the Phase 4 commercial area about three minutes away. Housekeeping is daily, reception is open 24/7, and there is no deposit on standard stays.`,
    amenities: ["Velvet sofas", "Floor to ceiling curtains", ...SERVICE],
    photoOrder: [1, 2, 0],
    imageAlts: [
      "Dusty pink velvet sofas with emerald cushions against olive green walls in a Gold Crest studio, DHA Phase 4",
      "Pink velvet bed beyond the sofa, with pink curtains and botanical prints",
      "Gold ring console under a pink, green and gold painting and a sunburst mirror",
    ],
  },
  {
    draft: "two-bed-with-message-chair-and-snooker-table-gold-crest",
    slug: "gold-crest-2bhk-massage-chair",
    name: "Gold Crest 2BHK Massage Chair",
    bedrooms: 2,
    bathrooms: 3,
    guests: 7,
    seoTitle: "2-Bed with Snooker and Massage Chair, Gold Crest DHA",
    seoFocusKeyword: "gold crest 2 bed apartment with massage chair",
    seoDescription:
      "Gold Crest 2 bed apartment with a massage chair and a blue snooker table in DHA Phase 4. Three bathrooms, sleeps seven, cleaned every day, no deposit.",
    summary: "A blue snooker table, a massage chair and two bedrooms with curved headboards, in a Gold Crest 2BHK for families.",
    description: `Bring the whole group for this one. The lounge has a blue snooker table, a black massage chair next to the TV, and a long beige sofa facing a wooden slat wall with dark shelves of gold figures. One bedroom has a curved boucle headboard, a blue check bedspread and two white armchairs by the window, and the other keeps it calm with a white duvet against a brown wall. Two bedrooms, three bathrooms, sleeps up to seven.

A 2 bedroom apartment in DHA for families, and our second Gold Crest 2BHK with a snooker table: this one is blue and comes with the massage chair, the other is red. Gold Crest is in DHA Phase 4, with the mall downstairs and the Phase 4 commercial area about three minutes away. Rooms are cleaned daily, reception is staffed 24/7, and the generator covers every room, AC included.`,
    amenities: ["Two bedrooms", "Snooker table", "Massage chair", "Three bathrooms", ...SERVICE],
    photoOrder: [4, 3, 6, 1, 2, 5, 0, 7],
    imageAlts: [
      "Blue snooker table in the lounge of a two-bedroom Gold Crest apartment, DHA Phase 4",
      "Beige sofa and glass coffee table facing a slatted TV wall with shelves",
      "Black massage chair beside the TV wall",
      "Bedroom with a curved boucle headboard and a blue check bedspread",
      "Second bedroom with a white duvet and a brown feature wall",
      "Bedroom with two white armchairs by the curtains",
      "Wooden slat TV wall with gold figures on dark shelves",
      "White armchairs and a side table in the bedroom",
    ],
  },
];

/** Strongest cover photos on the site, chosen from a contact sheet of every listing. */
const HANDPICKED = [
  "park-house-arches-one-bed",
  "park-house-mountain-one-bed",
  "1bhk-penta-square",
  "gold-crest-1bhk-balcony",
  "gold-crest-2-5-bed-slate",
  "penta-square-2bhk-maid-room",
];
/** Slate's lounge with the city view leads instead of the bed. */
const SLATE_ORDER = [3, 0, 1, 2, 4, 5, 6, 7, 8, 9];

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

  for (const s of HANDPICKED) if (!rows.some((r) => r.slug === s && r.published)) problems.push(`handpicked ${s} not live`);
  const slate = rows.find((r) => r.slug === "gold-crest-2-5-bed-slate");
  if (!slate || slate.images.length !== SLATE_ORDER.length || slate.imageAlts.length !== SLATE_ORDER.length) problems.push("slate photo count changed");

  if (problems.length) {
    console.error("PROBLEMS:\n" + problems.join("\n"));
    process.exit(1);
  }
  console.log(`Handpicked now: ${rows.filter((r) => r.featured).map((r) => r.slug).join(", ")}`);
  console.log(`Handpicked after: ${HANDPICKED.join(", ")}`);
  if (!apply) {
    console.log("All checks passed. Dry run, pass --apply to write.");
    process.exit(0);
  }

  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `publish-gold-crest-dec15.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(rows, null, 2));
  console.log(`Backup of every apartment row: ${file}`);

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

  for (const r of rows) {
    const want = HANDPICKED.includes(r.slug);
    if (r.featured !== want) {
      await db.update(apartments).set({ featured: want, updatedAt: new Date() }).where(eq(apartments.id, r.id));
      console.log(`${want ? "Featured" : "Unfeatured"} ${r.slug}`);
    }
  }
  await db
    .update(apartments)
    .set({
      images: SLATE_ORDER.map((i) => slate!.images[i]),
      imageAlts: SLATE_ORDER.map((i) => slate!.imageAlts[i]),
      updatedAt: new Date(),
    })
    .where(eq(apartments.id, slate!.id));
  console.log("Slate: lounge photo moved to the front.");
  process.exit(0);
}

main();
