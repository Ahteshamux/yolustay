/**
 * Publishes 13 apartment drafts, 24 Nov 2026, per .claude/skills/apartment-description,
 * in the owner's plain spoken voice. Guests and bathrooms follow the owner's fixed
 * rules; sizes are each building's standard size for the layout (DVA studio 625,
 * Gold Crest studio 756, 1-bed 980, 2-bed 1,237, Park House 1-bed 534).
 * DVA copy says one CNIC is enough for the booking (owner, 24 Nov 2026).
 * one-bed-gold-crest was entered at PKR 15,000,000; published at 15,000.
 * Not published: zameen-opal-one-bed, all 9 photos match the live zameen-opal-1bhk-walnut.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-drafts-nov24.ts [--apply]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
// tsx resolves this project's CJS-transpiled modules such that destructured
// named imports come back undefined, while a namespace import is fine. Keep
// these as namespace imports or every db.select() here fails at runtime.
import * as dbIndex from "../src/db/index";
import * as schema from "../src/db/schema";

const { db } = dbIndex;
const { apartments } = schema;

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
  bedrooms: number;
  /** Only when the entered price was wrong; USD is then recomputed at today's rate. */
  pricePkr?: number;
  bathrooms: number;
  area: number;
};

const DRAFTS: Draft[] = [
  {
    draftSlug: "studio-dva",
    slug: "dva-studio-city-view",
    name: "DVA Studio City View",
    buildingSlug: "defence-view-apartments-dva",
    bedrooms: 0, bathrooms: 1, guests: 3, area: 625,
    seoTitle: "DVA Studio with City View | Shanghai Road, Lahore",
    seoFocusKeyword: "dva studio apartment lahore",
    seoDescription:
      "DVA studio apartment in Lahore on Shanghai Road, opposite DHA Phase 4: a grey sofa, a green loveseat and a city view. Sleeps three, one CNIC is enough.",
    summary: "Grey sofa with mustard cushions, a green loveseat and a tall window over the city. A simple, comfy DVA studio.",
    description: `This one is a simple and comfortable studio. You walk in to a big grey L shaped sofa with mustard cushions and a small round table, and the bed is right behind it with a wooden headboard and a zebra print cover. Next to the bed there is a black and white striped wall with some art above it. On the other side you get a green velvet loveseat, the TV on the wall and a couple of plants. The window is tall and high up, so in the evening you see the city lights. The bathroom is clean with a granite basin. It is a studio so it is all one room, about 625 sq ft, and it sleeps up to three.

DVA is on Shanghai Road, right in front of DHA Phase 4, and the Ring Road is close by, so getting around Lahore is easy. One good thing here, you only need one CNIC for the booking, nobody asks for a second ID card. Housekeeping is daily and we reply on WhatsApp within five minutes.`,
    amenities: ["Open plan studio", "L shaped sofa", "Velvet loveseat", "City view", ...STANDARD],
    photoOrder: [0, 4, 3, 5, 6, 1, 2],
    imageAlts: [
      "Grey L shaped sofa with mustard cushions and the bed behind it in a DVA studio, Shanghai Road Lahore",
      "Bed with a wooden headboard and zebra print cover by a striped wall",
      "Green velvet loveseat beside the TV unit and plants",
      "Tall window looking over the city from a high floor",
      "Wall mounted TV above a dark wood unit with two plants",
      "Grey sofa with yellow cushions next to the bed",
      "Bathroom with a granite basin and toilet",
    ],
  },
  {
    draftSlug: "dva-studio-apartment",
    slug: "dva-studio-orange-velvet",
    name: "DVA Studio Orange Velvet",
    buildingSlug: "defence-view-apartments-dva",
    bedrooms: 0, bathrooms: 1, guests: 3, area: 625,
    seoTitle: "Orange Velvet Studio in Defence View (DVA), Lahore",
    seoFocusKeyword: "defence view apartments studio for rent",
    seoDescription:
      "Defence View apartments studio for rent: orange velvet chairs, a lit wavy mirror and teal curtains, opposite DHA Phase 4. Sleeps three, one CNIC only.",
    summary: "Two orange velvet chairs under a glowing wavy mirror, teal curtains and a black ceiling. A DVA studio with character.",
    description: `The first thing you notice are the two orange velvet chairs with big buttons, sitting under a wavy mirror that lights up at night. The ceiling is black, the curtains are teal and there is a gold patterned wall behind the TV, so the room has a lot going on in a good way. The bed has a blue cover and a black and white curved footboard, and there is a small dining table with two chairs by the window. The kitchen runs along one wall with wooden cabinets, a fridge and a sink. All of it is one open room, around 625 sq ft, and it sleeps up to three.

This is in Defence View Apartments on Shanghai Road, just across from DHA Phase 4, so DHA is a few minutes away without paying DHA tower prices. At DVA one CNIC is enough for the booking, you don't need ID cards for everyone. Housekeeping comes every day and you can message us on WhatsApp any time.`,
    amenities: ["Open plan studio", "Velvet armchairs", "Dining table for two", "Fridge", ...STANDARD],
    photoOrder: [4, 0, 5, 6, 2, 1, 7, 3],
    imageAlts: [
      "Studio with a blue bed, orange velvet chairs and teal curtains in Defence View Apartments, Lahore",
      "Two orange tufted velvet chairs under a lit wavy mirror",
      "Bed with a black and white curved footboard next to the kitchen",
      "TV on a gold patterned wall with a small dining set",
      "Wooden kitchen with a fridge along one wall",
      "Dining chairs with red cushions by teal curtains",
      "View across the studio to the TV wall and lit mirror",
      "Entrance door beside a striped feature wall",
    ],
  },
  {
    draftSlug: "studio-gold-crest-2",
    slug: "gold-crest-studio-orange",
    name: "Gold Crest Studio Orange",
    buildingSlug: "gold-crest",
    bedrooms: 0, bathrooms: 1, guests: 3, area: 756,
    seoTitle: "Orange Studio Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "gold crest studio apartment for rent",
    seoDescription:
      "Gold Crest studio apartment for rent: orange sofas, red and black walls and a kitchen island, with the mall downstairs in DHA Phase 4. Sleeps three.",
    summary: "Orange sofas, a red wall and a black wall, with a proper kitchen island. A Gold Crest studio with colour.",
    description: `This studio is not shy with colour. One wall is red, the other is black, and two orange sofas sit in the middle around a low coffee table facing the TV. The bed has a dark grey padded headboard with blue curtains behind it. The kitchen is better than most studios, it has a white island with a sink, a hob with a chimney and a built in microwave. Next to it there is a small round wooden table with stools that tuck under. It is one long open room, about 756 sq ft, and it sleeps up to three.

Gold Crest is in DHA Phase 4 and the mall is right downstairs, so food and shopping is a lift ride away. The Phase 4 commercial area is around three minutes and the airport about 35. Housekeeping is daily, reception and security are there 24/7, and the generator runs the AC too when the light goes.`,
    amenities: ["Open plan studio", "Kitchen island", "Built in microwave", "Two sofas", ...STANDARD],
    photoOrder: [3, 2, 4, 1, 0, 5],
    imageAlts: [
      "Orange sofas facing the TV on a black wall in a Gold Crest studio, DHA Phase 4",
      "Long open studio with the dining nook and the bed by the window",
      "Bed with a dark grey padded headboard and an orange sofa",
      "Orange sofa against a red wall with the kitchen beyond",
      "White kitchen island with a sink, hob and chimney",
      "Round wooden dining table with tuck under stools by the red wall",
    ],
  },
  {
    draftSlug: "studio-gold-crest",
    slug: "gold-crest-studio-red",
    name: "Gold Crest Studio Red",
    buildingSlug: "gold-crest",
    bedrooms: 0, bathrooms: 1, guests: 3, area: 756,
    seoTitle: "Red Studio Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "studio apartment dha phase 4 lahore",
    seoDescription:
      "Studio apartment in DHA Phase 4, Lahore: a red bedspread, shell velvet chairs and a glass shower at Gold Crest, mall downstairs. Sleeps three, on WhatsApp.",
    summary: "Red bedspread, a tufted brown headboard and two shell shaped velvet chairs. Warm and cosy, in Gold Crest.",
    description: `Warm is the word for this one. The bed has a tall brown tufted headboard and a red cover, and right in front of it there are two brown velvet chairs shaped like shells with a round wooden table. There is a TV on a wooden wall and some nice colourful art of faces. The kitchen is along the side with a black marble counter, a two plate hob, a microwave and a water dispenser. The bathroom has a glass shower and a basin that sits on top of the counter. One room, about 756 sq ft, and it sleeps up to three.

You are in Gold Crest, DHA Phase 4, with the mall underneath for food, coffee and a pharmacy. Packages Mall is around 20 minutes and the airport about 35. If you want a short-stay apartment in DHA at a studio price, this is a good one. Daily housekeeping, 24/7 reception, and we reply on WhatsApp within five minutes.`,
    amenities: ["Open plan studio", "Velvet lounge chairs", "Glass shower", "Water dispenser", ...STANDARD],
    photoOrder: [5, 3, 6, 4, 1, 0, 2],
    imageAlts: [
      "Two brown shell velvet chairs and a round table in front of the bed in a Gold Crest studio, DHA Phase 4",
      "Bed with a red cover facing the TV on a wooden wall",
      "Red bedspread under colourful art of faces",
      "Studio seen from the kitchen with the sofa and bed beyond",
      "Black marble kitchen counter with a sink and two plate hob",
      "Bathroom basin sitting on a granite counter",
      "Glass shower and toilet in the bathroom",
    ],
  },
  {
    draftSlug: "one-bed-gold-crest-2",
    slug: "gold-crest-1bhk-gilded",
    name: "Gold Crest 1BHK Gilded",
    buildingSlug: "gold-crest",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 980,
    seoTitle: "Gilded 1-Bed Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "gold crest 1 bedroom apartment per night",
    seoDescription:
      "Gold Crest 1 bedroom apartment per night: royal blue velvet sofas, a gilded mirror and a gold slatted bedroom wall in DHA Phase 4. Sleeps three, mall below.",
    summary: "Royal blue velvet sofas, a big gilded mirror and a gold slatted wall. The fancy one in Gold Crest.",
    description: `Two royal blue velvet sofas with gold cushions fill the lounge, with a big gold carved mirror on the wall above them and a wooden table with a blue runner in the middle. There is a jali arch leading to a mustard chaise and a tall plant, a nice corner to sit with your tea. The bedroom is calm, a white bed, a gold quilted bench at the end and a gold slatted wall with the TV on it. You also get a writing desk in the hall, an oval standing mirror and a white kitchen with a hob and microwave. One bedroom, one bathroom, about 980 sq ft, sleeps up to three.

Gold Crest is the DHA Phase 4 tower with the mall right underneath, and the Phase 4 commercial area is about three minutes away. Reception and security are on all night, housekeeping comes daily and there is no deposit on standard stays.`,
    amenities: ["Separate bedroom", "Velvet sofas", "Writing desk", "Chaise lounge", ...STANDARD],
    photoOrder: [2, 3, 7, 6, 4, 1, 0],
    imageAlts: [
      "Royal blue velvet sofas under a gilded carved mirror in a Gold Crest one-bedroom, DHA Phase 4",
      "White bed with a gold quilted bench against a slatted wall",
      "Jali arch opening onto a mustard chaise and a tall plant",
      "TV on a gold slatted wall with a white side table",
      "Oval standing mirror and a brass lamp",
      "Hallway with a writing desk and black pendant lights",
      "White kitchen with a hob, sink and built in microwave",
    ],
  },
  {
    draftSlug: "one-bed-gold-crest",
    slug: "gold-crest-1bhk-peacock",
    name: "Gold Crest 1BHK Peacock",
    buildingSlug: "gold-crest",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 980,
    pricePkr: 15000,
    seoTitle: "Peacock Blue 1-Bed Apartment in Gold Crest, DHA",
    seoFocusKeyword: "1 bed apartment with washing machine dha",
    seoDescription:
      "1 bed apartment with washing machine in DHA: peacock blue walls, an orange corner sofa and a black padded bed at Gold Crest. Sleeps three, mall downstairs.",
    summary: "Peacock blue walls, a burnt orange corner sofa and a black padded bed. Bold colour in Gold Crest.",
    description: `Deep peacock blue covers every wall in the lounge, and the burnt orange corner sofa really stands out against it. There is a glass coffee table with gold edges, a painting of Venice and a big colourful face painting. The bedroom has a black padded headboard with a painting of running horses above it, a wardrobe and a round mirror. There is a black slatted wall with the TV and a gold bird cage shelf, and the kitchen is white with a washing machine, which helps when you are staying a few days. One bedroom, one bathroom, about 980 sq ft, sleeps up to three.

It is in Gold Crest, DHA Phase 4, with the mall downstairs and the Phase 4 commercial area about three minutes away. Packages Mall is around 20 minutes. Housekeeping is daily, reception is 24/7, and if the light goes the generator kicks in within about 30 seconds.`,
    amenities: ["Separate bedroom", "Washing machine", "Corner sofa", "Wardrobe", ...STANDARD],
    photoOrder: [0, 1, 4, 7, 2, 8, 6, 5, 3, 9],
    imageAlts: [
      "Orange corner sofa against peacock blue walls in a Gold Crest one-bedroom, DHA Phase 4",
      "Bed with a black padded headboard under a painting of running horses",
      "Orange sofa and gold edged glass table under a Venice painting",
      "TV on a black slatted wall beside a gold bird cage shelf",
      "Lounge with a wooden slatted divider and the blue walls",
      "Colourful face painting above the corner sofa",
      "Bedroom with a wardrobe and a round mirror by the door",
      "White kitchen with a washing machine and water dispenser",
      "Black padded bed and wooden wardrobe",
      "Bed facing the round mirror and console",
    ],
  },
  {
    draftSlug: "two-bed-gold-crest",
    slug: "gold-crest-2bhk-mustard",
    name: "Gold Crest 2BHK Mustard",
    buildingSlug: "gold-crest",
    bedrooms: 2, bathrooms: 3, guests: 7, area: 1237,
    seoTitle: "Family 2-Bed Apartment in Gold Crest, DHA Phase 4",
    seoFocusKeyword: "2 bedroom apartment for families dha lahore",
    seoDescription:
      "2 bedroom apartment for families in DHA Lahore: walnut dining for six, mustard armchairs and three bathrooms at Gold Crest. Sleeps seven, mall downstairs.",
    summary: "A walnut dining table for six, mustard velvet armchairs and two quiet bedrooms. Gold Crest, DHA Phase 4.",
    description: `Walk in and it feels like a proper home. The lounge has a grey corner sofa by big windows, two mustard velvet armchairs next to a wooden slatted divider, and a TV wall with lit shelves full of vases and plants. The dining table is solid walnut with six chairs in mustard and grey, so the whole family can eat together. The main bedroom has a grey padded wall behind the bed with two oval lights, and the second bedroom has wood floors and a soft rug. Two bedrooms, three bathrooms, about 1,237 sq ft, sleeps up to seven.

Gold Crest is in DHA Phase 4 with the mall right downstairs, so you are not going out every time you need something. The Phase 4 commercial area is about three minutes and the airport about 35. We send housekeeping daily, reception and security are there 24/7, and there is no deposit on standard stays.`,
    amenities: ["Two bedrooms", "Three bathrooms", "Dining table for six", "Lounge with display shelves", ...STANDARD],
    photoOrder: [2, 1, 9, 4, 0, 6, 7, 5, 3, 8],
    imageAlts: [
      "Lounge with a TV wall of lit shelves and mustard armchairs in a Gold Crest two-bedroom, DHA Phase 4",
      "Walnut dining table with six mustard and grey chairs",
      "Grey corner sofa by tall windows at night",
      "Two mustard velvet armchairs beside a wooden slatted divider",
      "Main bedroom with a grey padded wall and oval lights",
      "Second bedroom with wood floors and a soft rug",
      "TV between lit shelves of vases and plants",
      "Main bed and bedside table under a slatted wall",
      "Hallway with grey panelling and framed art",
      "Long hallway leading to the bedrooms",
    ],
  },
  {
    draftSlug: "two-bed-gold-crest-with-snooker-table",
    slug: "gold-crest-2bhk-snooker",
    name: "Gold Crest 2BHK Snooker",
    buildingSlug: "gold-crest",
    bedrooms: 2, bathrooms: 3, guests: 7, area: 1237,
    seoTitle: "2-Bed Apartment with Snooker Table, Gold Crest DHA",
    seoFocusKeyword: "gold crest apartment with snooker table",
    seoDescription:
      "Gold Crest apartment with snooker table: two bedrooms, three bathrooms and a balcony over DHA Phase 4, with the mall downstairs. Sleeps seven, on WhatsApp.",
    summary: "A full snooker table under leaf wallpaper and a balcony over DHA. Two bedrooms in Gold Crest.",
    description: `A full size snooker table sits in this flat, red cloth, in front of a big wall of gold and grey leaf wallpaper. So if you are coming with friends or cousins, your evenings are sorted. The lounge has two grey sofas, a glass table and a TV, and there is a balcony with wooden chairs and a view right across DHA. The main bedroom has a tall black tufted headboard with salt lamps on both sides, and the second one has a black bed with gold lamps. Two bedrooms, three bathrooms, about 1,237 sq ft, sleeps up to seven.

This is Gold Crest in DHA Phase 4, and the mall is downstairs for food and coffee. The Phase 4 commercial area is around three minutes away. Visitors are allowed, housekeeping is daily, and we reply on WhatsApp within five minutes, any hour.`,
    amenities: ["Snooker table", "Balcony", "Two bedrooms", "Three bathrooms", ...STANDARD],
    photoOrder: [6, 0, 1, 3, 9, 7, 2, 5, 8, 4],
    imageAlts: [
      "Full size snooker table in front of leaf wallpaper in a Gold Crest two-bedroom, DHA Phase 4",
      "Lounge with grey sofas, a glass table and a TV",
      "Balcony with wooden chairs and a view across DHA",
      "Main bedroom with a black tufted headboard and salt lamps",
      "Second bedroom with a black bed and gold lamps",
      "Snooker table with cues and a framed print",
      "Grey sofas facing the TV in the lounge",
      "Two black velvet chairs with gold frames under a painting",
      "Round mirror and plant above a console in the hall",
      "Wooden ladder shelf with flowers by the door",
    ],
  },
  {
    draftSlug: "gold-crest-one-bed-royal-green",
    slug: "gold-crest-1bhk-royal-green",
    name: "Gold Crest 1BHK Royal Green",
    buildingSlug: "gold-crest",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 980,
    seoTitle: "Royal Green 1-Bed Apartment in Gold Crest, DHA",
    seoFocusKeyword: "gold crest 1 bed green apartment",
    seoDescription:
      "Gold Crest 1 bed green apartment: bottle green walls, teal velvet sofas and a teal velvet bed in DHA Phase 4, with the mall downstairs. Sleeps three, daily.",
    summary: "Deep green walls, teal velvet sofas and a teal velvet bed. The Gold Crest one-bed in royal green.",
    description: `Green is the theme here and it is done properly. The walls are a deep bottle green with panel mouldings, the sofas are teal velvet and there is a tan tufted bench in the middle with gold nesting tables. Big framed paintings hang all around, including one of two horses in the hallway. The bedroom matches, with a teal velvet bed frame, beige bedding, a walnut wardrobe and its own TV. The kitchen is open at the end of the lounge, with a TV on a wooden wall facing the sofas. One bedroom, one bathroom, about 980 sq ft, sleeps up to three.

It is in Gold Crest, the DHA Phase 4 tower with the mall underneath, so there are cafes and a pharmacy without leaving the building. The airport is about 35 minutes. Housekeeping comes daily, reception and security are 24/7, and the generator takes over in about 30 seconds when there is load shedding.`,
    amenities: ["Separate bedroom", "Velvet sofas", "TV in bedroom", "Open kitchen", ...STANDARD],
    photoOrder: [0, 1, 4, 2, 6, 3, 7, 5, 8],
    imageAlts: [
      "Teal velvet sofas and a tan tufted bench against bottle green walls in a Gold Crest one-bedroom, DHA Phase 4",
      "Bed with a teal velvet frame and a walnut wardrobe",
      "Lounge with gold nesting tables and the open kitchen behind",
      "TV on a wooden wall facing the teal sofas",
      "Teal velvet bed with beige bedding under a framed painting",
      "Long lounge with green panelled walls and framed art",
      "Bedroom with a walnut wardrobe and its own TV",
      "Hallway with a painting of two horses",
      "Lounge seen from the TV wall",
    ],
  },
  {
    draftSlug: "one-bed-parkhouse-2",
    slug: "park-house-arches-one-bed",
    name: "Park House Arches One Bed",
    buildingSlug: "park-house",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 534,
    seoTitle: "1-Bed Flat with Lit Arches in Park House, Gulberg",
    seoFocusKeyword: "park house 1 bed apartment gulberg",
    seoDescription:
      "Park House 1 bed apartment in Gulberg: glowing arches, a wavy lit headboard and maroon velvet, near Liberty Market. Sleeps three, no deposit on standard stays.",
    summary: "Glowing arches, a wavy lit headboard and maroon velvet cushions. A cosy Park House one-bed for the evenings.",
    description: `At night this flat glows. Behind the bed there is a wavy plaster panel with soft light running under it, and the bed has maroon velvet cushions and a red throw. The TV sits on a textured wall that looks a bit like the moon, and in the sitting area there are two tall lit arches behind a dark sofa with more maroon cushions. The window by the bed looks over the Gulberg lights. There is a small kitchenette with a sink, a kettle and a microwave. One bedroom, one bathroom, about 534 sq ft, sleeps up to three.

Park House is in Gulberg, a few minutes from Main Boulevard and Liberty Market, so food and shopping are close. The building was made for studios and one-beds only. Housekeeping is daily, reception and security are on 24/7, and there is no deposit on standard stays.`,
    amenities: ["Separate bedroom", "Kitchenette", "Lit feature walls", "City view", ...STANDARD],
    photoOrder: [2, 5, 6, 4, 1, 0, 3, 7, 8],
    imageAlts: [
      "Bed with maroon velvet cushions under a wavy lit headboard in Park House, Gulberg Lahore",
      "Dark sofa with maroon cushions in front of a lit arch",
      "Two tall glowing arches behind the sofa",
      "Bed by the window with the Gulberg lights outside",
      "TV set into a textured plaster wall with plants",
      "TV on a yellow lit textured wall",
      "TV and bed lit by candles",
      "Kitchenette with a sink, kettle and microwave",
      "TV beside dried flowers in a white vase",
    ],
  },
  {
    draftSlug: "one-bed-parkhouse",
    slug: "park-house-half-moon-one-bed",
    name: "Park House Half Moon One Bed",
    buildingSlug: "park-house",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 534,
    seoTitle: "Half Moon 1-Bed Flat in Park House, Gulberg Lahore",
    seoFocusKeyword: "apartment in gulberg lahore near liberty",
    seoDescription:
      "Apartment in Gulberg Lahore near Liberty: a lit half moon headboard, an arched window and a green plaster lounge at Park House. Sleeps three, on WhatsApp.",
    summary: "A big lit half moon behind the bed, an arched window and a beige sofa on a green wall. Park House, Gulberg.",
    description: `A big half moon panel that lights up around the edge sits behind the bed, and next to it is a tall arched window, so the bedroom gets nice light in the day. The bedding is black with white checks and there is a padded bench at the foot of the bed. In the sitting area a beige L shaped sofa runs along a dark green plaster wall, with a round wooden table in front. There is a TV on its own wall, a tall standing mirror and a small kitchenette with yellow cabinets, a hob and a fridge. One bedroom, one bathroom, about 534 sq ft, sleeps up to three.

You are in Park House, Gulberg, close to Main Boulevard and Liberty Market. Housekeeping is every day, reception is open all night and we answer WhatsApp within five minutes.`,
    amenities: ["Separate bedroom", "L shaped sofa", "Kitchenette", "Arched window", ...STANDARD],
    photoOrder: [6, 1, 8, 2, 9, 4, 7, 5, 3, 0],
    imageAlts: [
      "Bed under a lit half moon headboard beside an arched window in Park House, Gulberg Lahore",
      "Beige L shaped sofa against a dark green plaster wall",
      "Half moon headboard with black checked bedding and a padded bench",
      "Kitchenette with yellow cabinets, a hob and a kettle",
      "TV on a dark wood unit with a tall mirror",
      "TV above a low wooden unit with small plants",
      "Bed facing long curtains under the lit half moon",
      "Tall standing mirror and a plant",
      "Beige sofa with a round wooden table",
      "Bathroom shelf with toiletries under a mirror",
    ],
  },
  {
    draftSlug: "park-house-one-bed-2",
    slug: "park-house-red-velvet-one-bed",
    name: "Park House Red Velvet One Bed",
    buildingSlug: "park-house",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 534,
    seoTitle: "Red Velvet 1-Bed Flat in Park House, Gulberg",
    seoFocusKeyword: "1 bed flat gulberg lahore per night",
    seoDescription:
      "1 bed flat in Gulberg, Lahore per night: a red velvet sofa under a glowing moon light and a curved lit headboard at Park House. Sleeps three, on WhatsApp.",
    summary: "Red velvet sofa under a glowing full moon light, and a curved lit headboard. Park House in Gulberg.",
    description: `Under a big round moon light on the wall sits a deep red velvet sofa, with an arc lamp and a black coffee table. It is the kind of room you want to sit in at night with the lights low and a film on. The bedroom has a curved panel behind the bed with light along the edge, a padded headboard and soft grey and cream bedding with a chunky throw. The TV sits on a curved wall with a lit shelf under it and a few candles. One bedroom, one bathroom, about 534 sq ft, sleeps up to three.

Park House is in Gulberg, a few minutes from Main Boulevard and Liberty Market. The building is studios and one-beds only, with reception and security around the clock and parking in the basement. We send housekeeping daily and there is no deposit on standard stays.`,
    amenities: ["Separate bedroom", "Velvet sofa", "Feature lighting", ...STANDARD],
    photoOrder: [2, 1, 3, 4, 0],
    imageAlts: [
      "Red velvet sofa under a glowing moon light in Park House, Gulberg Lahore",
      "Bed with grey and cream bedding under a curved lit panel",
      "Red sofas and a black coffee table facing the TV",
      "Red velvet sofa with an arc lamp and a plant",
      "TV on a curved wall with a lit shelf and candles",
    ],
  },
  {
    draftSlug: "park-house-one-bed",
    slug: "park-house-mountain-one-bed",
    name: "Park House Mountain One Bed",
    buildingSlug: "park-house",
    bedrooms: 1, bathrooms: 1, guests: 3, area: 534,
    seoTitle: "Mountain Mural 1-Bed Flat in Park House, Gulberg",
    seoFocusKeyword: "cosy 1 bedroom apartment gulberg",
    seoDescription:
      "Cosy 1 bedroom apartment in Gulberg: a dark mountain mural, charcoal sofas and candlelight at Park House, near Main Boulevard. Sleeps three, daily rates.",
    summary: "A dark mountain mural, charcoal sofas with rust cushions and candles on every table. Park House, Gulberg.",
    description: `One whole wall here is a dark painting of mountains, and the room is done to match, charcoal sofas, rust orange cushions, chunky throws and candles on every table. The wall behind the bed is a silver textured panel that looks like snowy peaks, with dark bedding and a lamp on each side. There is a TV on a dark wall with a low cabinet, a small kitchen in the corner and a marble basin in the bathroom. It is a good pick if you want something cosy for a winter trip to Lahore. One bedroom, one bathroom, about 534 sq ft, sleeps up to three.

Park House is in Gulberg, close to Main Boulevard and Liberty Market. Housekeeping comes daily, reception is 24/7, and the generator runs everything, AC included, when the power goes.`,
    amenities: ["Separate bedroom", "Feature mural", "Kitchenette", ...STANDARD],
    photoOrder: [6, 3, 4, 2, 0, 5, 1],
    imageAlts: [
      "Charcoal sofas under a dark mountain mural in Park House, Gulberg Lahore",
      "Bed with dark bedding under a silver textured headboard wall",
      "Charcoal sofa with rust orange cushions and a candle",
      "Mountain mural above the sofa and coffee table",
      "TV on a dark wall above a low cabinet with candles",
      "TV beside the kitchen corner",
      "Marble basin in the bathroom with candles",
    ],
  },
];

const SIBLING_FIXES: { slug: string; from: string; to: string }[] = [];

const BANNED = /\b(modern|contemporary|stylish|elegant|thoughtfully|welcoming|ideal|perfect|nestled|boasts|premium|state-of-the-art|airbnb|monthly|official)\b/i;
const opener = (text: string) => text.trim().split(/\s+/).slice(0, 2).join(" ").toLowerCase();

async function main() {
  const pkrPerUsd: number = (await (await fetch("https://open.er-api.com/v6/latest/USD")).json()).rates.PKR;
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
    // A photo left out of photoOrder is dropped (a repeat of another frame).
    if (new Set(d.photoOrder).size !== d.photoOrder.length || d.photoOrder.some((i) => i < 0 || i >= n)) {
      problems.push(`${d.slug}: bad photo order for its ${n} images`);
    }
    if (n - d.photoOrder.length > 2) problems.push(`${d.slug}: drops ${n - d.photoOrder.length} photos`);
    if (d.imageAlts.length !== d.photoOrder.length) problems.push(`${d.slug}: ${d.imageAlts.length} alts for ${d.photoOrder.length} photos`);

    const next = {
      slug: d.slug,
      name: d.name,
      buildingSlug: d.buildingSlug,
      seoTitle: d.seoTitle,
      seoH1: d.name,
      guests: d.guests,
      bedrooms: d.bedrooms,
      ...(d.pricePkr && { pricePkr: d.pricePkr, priceUsd: Math.round(d.pricePkr / pkrPerUsd) }),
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
  const file = join(dir, `publish-drafts-nov24.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));
  console.log(`\nBackup of previous values: ${file}`);
  for (const run of updates) await run();
  console.log(`Applied ${updates.length} updates.`);
  process.exit(0);
}

main();
