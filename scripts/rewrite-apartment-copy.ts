/**
 * Rewrites the card summary, page description, meta description and focus
 * keyword of every apartment, 15 Oct 2026.
 *
 * Why: about twenty listings had been filled from one template, so the grid
 * read "Modern 1BHK… Modern studio… Modern 2BHK…" card after card, and the
 * page copy was four interchangeable lines ("Contemporary interiors create a
 * welcoming atmosphere"). Two of them described the wrong flat: the plain
 * Zameen Opal 2BHK and Light Heaven were both called bright and light-themed;
 * one is maroon and black, the other strictly monochrome.
 *
 * How it was written (and how to write the next one): .claude/skills/
 * apartment-description/SKILL.md. Every visual detail below was read off that
 * unit's own photos; every building fact comes from the buildings table or the
 * owner-confirmed service standard in scripts/update-serviced-post.ts.
 *
 * Deliberately NOT claimed, because nothing confirms them:
 *   - the Gold Crest "duplex": the old copy said two bedrooms upstairs, the
 *     record says one bedroom, and no photo shows a staircase.
 *   - washing machines, Netflix accounts and similar extras that only appear
 *     in the seeded amenity lists.
 *   - anything about who usually books a unit.
 *
 * Left alone: slugs, names, titles, H1s, prices, room counts, amenities.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/rewrite-apartment-copy.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/rewrite-apartment-copy.ts --apply
 */
import { writeFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const apply = process.argv.includes("--apply");

type Copy = {
  seoFocusKeyword: string;
  seoDescription: string;
  summary: string;
  /** Two paragraphs separated by a blank line: the room, then the building and the stay. */
  description: string;
};

export const COPY: Record<string, Copy> = {
  /* ── Gold Crest, DHA Phase 4 ── */

  "2-bhk-gold-crest-apartment": {
    seoFocusKeyword: "2 bedroom apartment in gold crest",
    seoDescription:
      "2-bedroom apartment in Gold Crest, DHA Phase 4: 1,237 sq ft, a long dining table, a balcony and the mall downstairs. Daily or monthly, booked on WhatsApp.",
    summary:
      "A long dining table under three black pendants sets the tone: a Gold Crest 2-bed for groups who eat in together.",
    description: `Two bedrooms, 1,237 sq ft, and a dining table long enough that the whole group sits down to dinner together instead of eating off the sofa. Three black pendant lamps hang over it, the living room beyond has a deep navy sofa, and the main bedroom pairs a black quilted headboard with a parquet-pattern floor. The kitchen cupboards are stocked with plates, bowls and glassware for a full table, not a token set for two.

It sits on the residency floors of Gold Crest Mall & Residency in DHA Phase 4, so groceries and food are a lift ride down. DHA's Phase 4 commercial area is about three minutes away and the airport roughly thirty-five. For a family that wants a short-term rental apartment in DHA Lahore with room to spread out, it's one of our larger options: a balcony, daily housekeeping, and a basement generator that keeps the air conditioning running through load-shedding.`,
  },

  "2bhk-gold-crest-apartment": {
    seoFocusKeyword: "gold crest 2 bhk apartment for rent",
    seoDescription:
      "Gold Crest 2BHK for rent in DHA Phase 4, high up with a view across DHA, a galley kitchen and six-seat dining. Daily housekeeping, booked on WhatsApp.",
    summary:
      "High up in Gold Crest with a view across DHA's rooftops and trees, a galley kitchen and a six-seat dining table.",
    description: `From the window, DHA Phase 4 spreads out in rooftops and trees with a park in the middle, which is the first thing most guests photograph. Inside, a long hallway separates the two bedrooms from the living space. The kitchen is a proper galley with an induction hob and a built-in microwave, and the dining table seats six on upholstered chairs beside a walnut slatted screen. One bedroom has a green velvet sofa of its own, useful when one person wants to read while another sleeps.

This is the Gold Crest apartment for people staying more than a night or two: business teams, families in town for a wedding, anyone who would rather cook than order in every evening. Gold Crest Mall is directly below, DHA's commercial area about three minutes out, and parking is free in the basement. Housekeeping comes daily, reception is staffed around the clock, and the generator takes over within about thirty seconds when the power goes.`,
  },

  "3-bhk-furnished-apartment-in-goldcrest-dha-lahore": {
    seoFocusKeyword: "3 bedroom apartment in dha lahore for monthly rent",
    seoDescription:
      "3-bedroom apartment in DHA Lahore for monthly rent: 2,264 sq ft in Gold Crest with a breakfast-bar kitchen and the mall below. Weekly and monthly stays.",
    summary:
      "At 2,264 sq ft, our largest Gold Crest flat: three bedrooms off a gallery hallway and a kitchen with a breakfast bar.",
    description: `At 2,264 sq ft this is the biggest apartment we have in Gold Crest, and it is laid out like a house rather than a hotel suite. The living room has three grey sofas around a marble-topped table, the kitchen opens onto it over a breakfast bar, and a hallway hung with framed lion and chess prints leads to the three bedrooms. The bedrooms have wood floors, one has a pair of armchairs by the window, and the bathroom has a walk-in glass shower.

It is the flat we point people to when they ask for a 3-bedroom apartment in DHA for monthly rent: families relocating to Lahore, relatives visiting for a season, project teams. Gold Crest Mall is downstairs, Packages Mall about twenty minutes away and the airport about thirty-five. Housekeeping is daily, parking is free in the basement, and the backup power covers the air conditioning, not only the lights.`,
  },

  "gold-crest-1bhk-blue": {
    seoFocusKeyword: "daily basis apartments for rent in lahore",
    seoDescription:
      "Daily rental apartment in DHA Lahore: a Gold Crest one-bed with a navy velvet lounge, two bathrooms and the mall downstairs. By the night or longer.",
    summary:
      "Navy velvet, jewel-toned cushions and a window over DHA: a one-bed with two bathrooms and the mall below.",
    description: `The boldest of our Gold Crest one-bedrooms: a navy velvet sectional piled with emerald, ruby and gold cushions, a patterned rug, and a full-height window looking out over DHA. The bedroom has a brown velvet headboard and its own window, and it is a separate room rather than a corner of the living space. There are two bathrooms, which matters more than it sounds when three of you are getting ready at the same time.

Gold Crest Mall sits directly below the apartments, so shops, food and a pharmacy do not involve going outside. DHA Phase 4's commercial area is about three minutes out, Packages Mall around twenty, and Allama Iqbal International Airport about thirty-five. It books by the night as easily as by the week, so it is a straightforward daily rental apartment in DHA. Parking is free across two basement levels, and the building runs on backup power, so the air conditioning stays on when the city supply does not.`,
  },

  "gold-crest-1bhk-cozy": {
    seoFocusKeyword: "gold crest 1bhk apartment for rent",
    seoDescription:
      "Gold Crest 1BHK apartment for rent in DHA Phase 4: a warm one-bed with two bathrooms and a full kitchen, made for longer stays. Booked on WhatsApp.",
    summary:
      "The warmest in feel of our Gold Crest one-bedrooms, built around evenings spent in rather than out.",
    description: `The warmest in feel of our Gold Crest one-bedrooms, with a living room built around sitting in rather than passing through. A separate bedroom, two bathrooms and a full kitchen mean it holds up on longer stays, where the evenings are spent in the apartment rather than out.

Gold Crest Mall is downstairs, so groceries or a meal are a lift ride rather than a drive, and DHA Phase 4's commercial area is about three minutes out for anything the mall does not stock. If you want a 1BHK apartment in Gold Crest for a few weeks or a month, this is the one we suggest first. Free parking across two basement levels, backup power, air conditioning throughout, and reception staffed around the clock.`,
  },

  "gold-crest-1bhk-dark-theme": {
    seoFocusKeyword: "gold crest short stay apartments for rent",
    seoDescription:
      "Short-stay apartment in Gold Crest, DHA Phase 4: a dark-toned 1BHK with two bathrooms and a full kitchen, for a night or a month. Daily housekeeping.",
    summary:
      "The darker of our Gold Crest one-bedrooms. Two bathrooms, a full kitchen, and the mall downstairs.",
    description: `The darker of our Gold Crest one-bedrooms, done in a deeper palette through the living space. If you sleep badly in bright rooms, this is the one to ask for. A separate bedroom and living room, two bathrooms, and a kitchen you can cook in properly rather than only reheat in.

The rest is what the building gives every unit: the mall downstairs, free parking across two basement levels, backup power, air conditioning throughout, and a reception staffed at any hour. DHA Phase 4's commercial area is roughly three minutes away and the airport about thirty-five, which makes it an easy short-stay apartment in DHA for a night between flights or a week of meetings.`,
  },

  "gold-crest-classic-1-bedroom": {
    seoFocusKeyword: "gold crest apartments dha lahore",
    seoDescription:
      "1-bedroom apartment in Gold Crest, DHA Lahore, with caramel chesterfield sofas, wood-panelled walls and a vessel-basin bathroom. Daily or monthly stays.",
    summary:
      "Caramel chesterfield sofas, chocolate curtains and a wood-panelled TV wall: the most traditional of our Gold Crest one-beds.",
    description: `Where most of our Gold Crest flats lean toward black panelling and LED strips, this one goes the other way. Two caramel chesterfield sofas with round button cushions, a matching ottoman at the foot of the bed, floor-length chocolate curtains, and a TV set into a warm wood panel. The bed has a cream channelled headboard and the wardrobes are tall and full-width, so unpacking for a week is realistic. The bathroom has a granite counter with a vessel basin and a glass shower.

At 750 sq ft it suits a couple, or a solo business traveller who wants an apartment in DHA with a classic look rather than a dramatic one. Gold Crest Mall is downstairs and DHA Phase 4's commercial area about three minutes away. Daily housekeeping, reception and security around the clock, and a basement generator that keeps the AC on through outages.`,
  },

  "gold-crest-duplex-2-bed": {
    seoFocusKeyword: "luxury 1 bed flat gold crest dha",
    seoDescription:
      "Luxury 1-bed flat in Gold Crest, DHA Lahore: a tufted cream lounge with emerald accents, two bathrooms, sleeps four. Mall downstairs, booked on WhatsApp.",
    summary:
      "An L-shaped tufted sofa, emerald cushions and two bathrooms: a Gold Crest one-bed that sleeps four.",
    description: `The living room is the reason to book this one: a long cream tufted sofa wrapped around a marble-and-gold coffee table, black velvet armchairs with emerald cushions, a patterned rug, and a walnut slatted wall behind the TV. The kitchen opens onto it over a counter. The bedroom is quieter, in soft grey with textured wallpaper and wood-look floors, and with two bathrooms in the flat, four guests are not queueing in the morning.

Gold Crest is the DHA Phase 4 tower with the mall directly underneath, so a meal or a pharmacy is a lift ride rather than a drive. It works for two couples or a small family who want a luxury apartment in Lahore for a weekend or a few weeks. Housekeeping comes daily, reception and security are on duty around the clock, and the generator keeps the air conditioning running when the grid drops.`,
  },

  "gold-crest-studio-suite": {
    seoFocusKeyword: "gold crest suite apartment dha lahore",
    seoDescription:
      "Gold Crest suite in DHA Lahore with a backlit arched TV wall, gold-legged tables and a teal-ceilinged bedroom. Mall downstairs, daily housekeeping.",
    summary:
      "Backlit black slats arch around the TV, with gold-legged tables in the lounge and a bedroom under a teal ceiling.",
    description: `The black slatted arch behind the TV, lit from behind, is what you will remember about this suite. Around it, a beige sofa set, glass-and-gold coffee tables and a patterned rug make the lounge feel more like a hotel suite than a rental. The kitchen sits at the far end under a row of pendant lights, and the bedroom has its own TV, a teal ceiling panel and heavy gold curtains that hold back the afternoon sun.

For anyone weighing a luxury Airbnb-style apartment in DHA against a hotel, this is the middle ground: a private, self-contained flat, with daily housekeeping, reception downstairs at all hours, and a host who replies on WhatsApp within five minutes. Gold Crest Mall is directly below and DHA Phase 4's commercial area about three minutes out.`,
  },

  /* ── Indigo Heights, Gulberg ── */

  "indigo-one-bed": {
    seoFocusKeyword: "indigo boutique apartments gulberg lahore",
    seoDescription:
      "Boutique 1-bedroom apartment in Indigo Heights, Gulberg Lahore: a dressing table, reading lamps both sides and marble-look floors. Short or long stays.",
    summary:
      "Warmer styling than most of our units: a proper dressing table, a plant, and a reading lamp each side of the bed.",
    description: `A one-bedroom at Indigo Heights, styled a shade warmer than our other Indigo unit: a round mirror over a proper dressing table, a plant in the corner, a reading lamp on each side of the bed rather than one overhead light. Marble-look tile throughout, a separate bathroom, and enough wardrobe space that a week's stay does not mean living out of a suitcase.

Indigo Heights runs to twenty-two levels with reception and security around the clock and three basement levels of parking, close to Gulberg's commercial stretch. As a short-term rental in Gulberg it suits a couple or a solo guest who would rather the room feel put together than just filled. Housekeeping is daily and the building's generator keeps the AC on through power cuts.`,
  },

  "indigo-open-plan-one-bed": {
    seoFocusKeyword: "indigo open plan one bed apartment gulberg lahore",
    seoDescription:
      "Open-plan 1-bed apartment in Indigo Heights, Gulberg Lahore, with a long grey sectional and a dining corner. Daily housekeeping, short or long stays.",
    summary:
      "Room to spread out: a long grey sectional, a wall of colour and a small dining table in an open-plan one-bed.",
    description: `The second one-bedroom we have at Indigo Heights, and a different mood from the first: a long grey sectional that runs the length of the room, a wall of colour rather than anything muted, and a small dining table near the kitchen end. The layout runs longer and narrower than a typical one-bed, which works in its favour, because the living area and the bedroom feel properly separate instead of sharing one room.

Same building as our other Indigo unit: twenty-two levels, round-the-clock reception and security, three basement levels of parking, close to Gulberg's commercial stretch. If you want an apartment in Gulberg with more floor to move around on than the usual one-bed, this is it. Daily housekeeping and backup power are included.`,
  },

  /* ── Park House, Gulberg ── */

  "minimal-one-bed-room-flat-in-parkhouse-gulberg": {
    seoFocusKeyword: "affordable 1 bedroom flat in gulberg",
    seoDescription:
      "Affordable 1-bedroom flat in Gulberg at Park House: plain, practical, sleeps three, minutes from Main Boulevard and Liberty Market. Daily or monthly.",
    summary:
      "Pared back on purpose: a Park House one-bed in Gulberg that sleeps three, at the lower end of our Gulberg range.",
    description: `Kept deliberately plain, this Park House one-bedroom in Gulberg has what you need and not much you do not, which is why it sits at the lower end of our Gulberg range. A separate bedroom, its own bathroom and a kitchen, and it sleeps three, so it takes a small family rather than only a couple.

Park House was built as studios and one-bedrooms only, so the apartments are compact by design rather than by subdivision. Main Boulevard and Liberty Market are both minutes away, which makes it an affordable 1-bedroom flat in Gulberg for a week of errands or a month of work. Reception is staffed around the clock, parking is free across two basement levels, and the building runs on backup power with air conditioning throughout.`,
  },

  "park-house-one-1bhk-cozy-flat-gulberg": {
    seoFocusKeyword: "cozy 1 bedroom flat park house gulberg",
    seoDescription:
      "Cozy 1-bedroom flat in Park House, Gulberg Lahore, with a curved mustard sofa and a patterned rug. 450 sq ft for one or two, booked on WhatsApp.",
    summary:
      "Mustard and charcoal, with a curved sofa you notice first: a small, well-dressed Park House one-bed.",
    description: `The one-bedroom we would actually call cozy rather than just name that way: a curved mustard sofa and matching armchair, a round coffee table, and a patterned rug that does most of the work in the room. At 450 sq ft it is smaller than our other Park House one-bed, and that is the honest pitch: it suits one person or a couple who want a well-decorated space, not a family stretching for room.

Same building as our studios, minutes from Main Boulevard and Liberty Market, with staffed reception around the clock, free basement parking and backup power throughout. A good short-term rental apartment in Lahore for a weekend in Gulberg's restaurants or a fortnight of meetings. Housekeeping is daily.`,
  },

  "studio-apartment-park-house": {
    seoFocusKeyword: "classic studio apartment park house gulberg",
    seoDescription:
      "Classic studio apartment in Park House, Gulberg Lahore: dark wood, a built-in kitchenette and nothing extra, at the lower end of our price range.",
    summary:
      "Dark wood, a kitchenette in the same room and nothing extra: the plainest of our three Park House studios.",
    description: `One open room at Park House: bed, a small seating corner, and a kitchenette along the back wall, all in the same space rather than separated off. Dark wood furniture, a black-and-cream patterned throw, marble-look tile. It is the plainest of our three Park House studios, with no accent wall or statement art, just a clean, furnished room at the lower end of our price range.

Park House was built as studios and one-bedrooms only, so units are compact by design, not by subdivision. It is minutes from Main Boulevard and Liberty Market, with round-the-clock reception, free parking across two basement levels and backup power throughout, which is most of what a studio apartment in Gulberg needs to get right. Housekeeping comes every day.`,
  },

  "studio-apartment-park-house-cozy": {
    seoFocusKeyword: "designer studio apartment lahore",
    seoDescription:
      "Designer studio apartment in Lahore at Park House, Gulberg: an olive accent wall, a quilted headboard and real framed prints. Short stays and work trips.",
    summary:
      "An olive accent wall, a giraffe-print throw and real framed prints: the most decorated of our Park House studios.",
    description: `Of our three Park House studios, this is the most deliberately decorated, at the same price as the plainest. An olive-green accent wall behind the bed, a quilted cream headboard panel, pendant lights either side instead of a single overhead fixture, and real framed prints rather than a generic canvas.

It has the same footprint and layout as our Classic Studio; the difference is a decor choice, not a size difference. Minutes from Main Boulevard and Liberty Market, with round-the-clock reception, free basement parking and backup power throughout. For a designer studio apartment in Lahore on a business trip or a short city break, it is the one with the most character for the money. Housekeeping is daily.`,
  },

  "studio-apartment-park-house-gulberg": {
    seoFocusKeyword: "studio apartment for rent in gulberg lahore",
    seoDescription:
      "Studio apartment for rent in Gulberg, Lahore at Park House: copper velvet, rust boucle and warm plaster walls, under PKR 10,000 a night. Book on WhatsApp.",
    summary:
      "Copper velvet behind the bed, rust bouclé on the sofa and warm plaster walls: our warmest Park House studio.",
    description: `Warm colours set this studio apart from the other two at Park House. The bed sits in a backlit copper velvet alcove with oversized paper flowers at its corners, the cushions and throws are rust-coloured bouclé, and one wall is hand-textured plaster that catches the light from the slim wall lamps. The sofa is a deep grey sectional, the bathroom has a marble basin and a wall-mounted hair dryer, and the kitchen comes with a fridge and a microwave.

At 402 sq ft and at the bottom of our price range, it is the studio apartment in Gulberg we suggest to solo travellers and couples on a budget who still want the room to look cared for. Park House has a staffed marble reception desk, gated basement parking and backup power, and Main Boulevard and Liberty Market are minutes away. Housekeeping is daily.`,
  },

  /* ── Zameen Aurum, Gulberg ── */

  "1bhk-zameen-aurum": {
    seoFocusKeyword: "zameen aurum 1bhk apartment gulberg",
    seoDescription:
      "Zameen Aurum 1BHK in Gulberg, Lahore: floor-to-ceiling glass, a balcony over the treetops and a calm cream bedroom. Short stays or monthly rent.",
    summary:
      "Floor-to-ceiling glass and a balcony over Gulberg's treetops, in a calm cream one-bed at Zameen Aurum.",
    description: `The bedroom wall is mostly glass, opening onto a balcony that looks out over Gulberg's trees and rooftops, and the rest of the apartment is kept light to match: a cream channelled headboard, white linen with a navy stripe, pale floors, and a single black floating shelf under the TV. It is 640 sq ft with a separate bedroom, a living area and its own bathroom, and it sleeps two.

Zameen Aurum stands eleven floors above three basements, a few minutes from Main Boulevard and Liberty Market, with Gaddafi Stadium a short drive away. If you are comparing an Airbnb in Lahore with a serviced apartment, this is the kind of flat where the difference shows: daily housekeeping, staffed reception and lifts, free basement parking, and a generator that keeps the AC on through load-shedding.`,
  },

  "one-bed-room-apartment-1bhk-flat-in-gulberg": {
    seoFocusKeyword: "1 bedroom apartment in gulberg lahore",
    seoDescription:
      "1-bedroom apartment in Gulberg, Lahore at Zameen Aurum: a proper one-bed with a dining table for four, minutes from Main Boulevard. Daily or monthly.",
    summary:
      "Blue botanical prints, a timber table for four and grey armchairs: a real one-bed, not a partitioned studio.",
    description: `A proper one-bedroom rather than a studio with a partition: a separate bedroom with blue botanical prints over a pale wood bed, its own bathroom, and a living room with grey armchairs, a geometric rug and a wooden dining table that seats four. It sleeps two.

Main Boulevard is a few minutes away, Liberty Market is close by for shopping, and Gaddafi Stadium a short drive when there is cricket on. Zameen Aurum runs to eleven floors above ground over three basements, with reception staffed around the clock, working lifts, free parking across two basement levels, backup power and air conditioning throughout. Book it by the night, or take it as a 1-bedroom apartment in Gulberg for the month.`,
  },

  /* ── Zameen Opal, Johar Town ── */

  "zameen-opal-1bhk": {
    seoFocusKeyword: "1 bedroom flat for rent in zameen opal lahore",
    seoDescription:
      "1-bedroom flat for rent in Zameen Opal, Johar Town Lahore: caramel boucle, a scalloped bed and backlit wave walls, close to the Expo Centre.",
    summary:
      "Curves everywhere: a scalloped caramel bed, a bouclé sofa and wavy backlit walls in a warm-toned one-bed.",
    description: `Almost everything in this one-bedroom is curved. The bed sits in a caramel frame of rounded velvet cushions, the living room wall is cut into backlit waves, the sofa is a soft caramel bouclé, and the full-length mirror by the wardrobe is outlined in light. The open kitchen has white gloss cupboards and a black counter you can eat breakfast at, with a cage pendant over it and a round marble-topped table for two.

It is 610 sq ft with a 55-inch Android TV, inverter AC and Wi-Fi, in Zameen Opal, Johar Town. The Expo Centre, Emporium Mall and the hospitals along Khayaban-e-Firdousi are all close, and Raiwind Road is easy to reach. A comfortable short-term rental apartment in Lahore for couples and business visitors, with housekeeping every day and a reply on WhatsApp within five minutes.`,
  },

  "zameen-opal-1bhk-apartment": {
    seoFocusKeyword: "1bhk flat in zameen opal johar town",
    seoDescription:
      "1BHK flat in Zameen Opal, Johar Town Lahore, in blush and taupe with a low modular sofa and globe pendant lamps. Daily housekeeping, booked on WhatsApp.",
    summary:
      "Blush panelled walls, a low modular sofa and houndstooth cushions: the softest-coloured of our Opal one-beds.",
    description: `This one-bedroom is done in blush and taupe. The living area has a padded, panelled wall with thin lines of light running through it, a low modular sofa in blush and grey with houndstooth cushions, and a tall banana plant in the corner. In the bedroom, a tan channelled headboard and black bedding sit between glass globe pendants, with layered blush and chocolate curtains at the window and a curved black mirror outlined in light.

Zameen Opal is a Johar Town building with staffed reception, lifts and covered parking, close to the Expo Centre and the offices and hospitals along Khayaban-e-Firdousi. As an apartment in Johar Town for a couple or a solo guest, it is a calm room to come back to after a long day at an exhibition. Housekeeping is daily and the backup power keeps the AC running.`,
  },

  "zameen-opal-1bhk-cozy": {
    seoFocusKeyword: "cozy 1bhk apartment in johar town lahore",
    seoDescription:
      "Cozy 1BHK apartment in Johar Town, Lahore: a black stone wall, a starlit lounge and lamps that throw patterned light. Made for properly dark nights.",
    summary:
      "Black stone wall behind the bed, a starlit lounge and lamps that throw lattice shadows: dark, not dim.",
    description: `The name might have you expecting pastels; this is one of our darkest units. A rough black stone wall is lit from behind the bed, geometric pendant lamps throw lattice shadows across the walls, and the lounge has a starlit ceiling and a black marble TV wall with blue-lit shelves. A pop-art Marilyn Monroe hangs by the sofa. The kitchen counter is black marble too, and the bathroom is the opposite: bright white tiles and a frameless glass shower.

It is cozy in the sense of a room you can make properly dark at night, which suits light sleepers and anyone landing on a late flight. Zameen Opal is in Johar Town, close to the Expo Centre and Emporium Mall. Reception is staffed around the clock, housekeeping comes daily, and the generator takes over in about thirty seconds when the power drops.`,
  },

  "zameen-opal-1bhk-opal-vista": {
    seoFocusKeyword: "1bhk apartment zameen opal",
    seoDescription:
      "1BHK apartment in Zameen Opal, Johar Town: walnut, green velvet and a live-edge table. Good value for short stays and monthly rent near the Expo Centre.",
    summary:
      "Walnut, green velvet and a live-edge timber table: Opal Vista is the earthy one, and one of our best-value one-beds.",
    description: `Opal Vista swaps the LED strips you see in a lot of Johar Town apartments for wood and green. The bed has a walnut frame against a slatted timber wall, the lounge has two green velvet sofas with wooden arms around a live-edge coffee table, and a large tiger painting hangs over the sofa between two potted palms. The kitchen runs open along one wall with black counters, and the bathroom has a corner glass shower and a black vanity.

At 594 sq ft it is one of the better-value one-bedrooms we have in Zameen Opal, which makes it a sensible pick for longer stays and monthly rental in Johar Town. The Expo Centre and Khayaban-e-Firdousi are close, there is covered parking and staffed reception downstairs, and housekeeping runs daily.`,
  },

  "zameen-opal-1bhk-star-light-dark-theme": {
    seoFocusKeyword: "zameen opal 1bhk flat star light theme",
    seoDescription:
      "Zameen Opal 1BHK flat with a star-light ceiling, charcoal walls and a cream headboard, in Johar Town, Lahore. Separate lounge, full kitchen.",
    summary:
      "Fibre-optic stars over the sofa, charcoal walls, and a cream headboard between two reading lamps.",
    description: `The lounge ceiling is set with hundreds of tiny fibre-optic lights, so with the main lights off it looks like a night sky over the sofa. The rest of the flat is charcoal: dark walls, black bedding against a tall cream channelled headboard, and a pair of shaded lamps on cream bedside tables for reading. The kitchen pairs white cupboards with black counters and grey marble-effect tiles, with a microwave, a kettle and a water dispenser.

It is 610 sq ft, with one bedroom and a separate living room, in Zameen Opal, Johar Town. It suits a couple's weekend away from home, or a quiet base for a few days at the Expo Centre. Lifts, parking and round-the-clock security are in the building, and housekeeping comes every day.`,
  },

  "zameen-opal-1bhk-xvz": {
    seoFocusKeyword: "short stay apartments in zameen opal lahore",
    seoDescription:
      "Short-stay apartment in Zameen Opal, Lahore: a dark-theme 1BHK with a starlit lounge, a glowing arch behind the bed and a 55-inch Android TV.",
    summary:
      "Built for a night in: a glowing arch behind the bed, a starlit lounge and a cream sofa against black walls.",
    description: `Black walls with stepped mouldings outlined in warm light, a starlit ceiling, and a long cream L-shaped sofa: the lounge here is designed for a film and a takeaway. The bedroom is the showpiece, with a backlit arch of slats behind a hexagon-quilted headboard and a lit column on either side. It has a 55-inch Android TV, inverter AC and 30 Mbps Wi-Fi.

Of our two starlight one-beds in Zameen Opal, this is the more dramatic; the Star Light & Dark Theme flat has the calmer bedroom. It is set up for short stays of a night or a few, and the building has a café and a rooftop garden for the morning after. Johar Town puts you near the Expo Centre and Emporium Mall, with reception, security and backup power on site.`,
  },

  "zameen-opal-2bhk-opal-nest": {
    seoFocusKeyword: "furnished 2bhk apartment in zameen opal",
    seoDescription:
      "Furnished 2BHK apartment in Zameen Opal, Johar Town: white panelling, an emerald velvet sofa and rattan dining chairs. Sleeps four, two bathrooms.",
    summary:
      "White panelled walls, an emerald velvet sofa and rattan dining chairs: Opal Nest is our brightest 2-bed.",
    description: `Opal Nest is the bright one. The walls are white panelling, the sofa is emerald velvet piled with orange and red cushions, and the dining corner has blush rattan-backed chairs around a marble pedestal table. Pleated lamps on brass stands do the evening lighting. The two bedrooms differ from each other: one has a cream headboard trimmed in gold under a round gold mirror, the other a tall mocha velvet headboard with black-shaded lamps. Two bathrooms, 1,202 sq ft, sleeps four.

Families and friends travelling together use it as a base in Johar Town, close to Emporium Mall, the Expo Centre and the hospitals on Khayaban-e-Firdousi. Book it as a short-term rental for a few nights or by the month; either way housekeeping is daily, parking is covered, and the AC keeps running on generator power.`,
  },

  "zameen-opal-apartment-2bhk": {
    seoFocusKeyword: "2bhk apartment for rent in zameen opal",
    seoDescription:
      "2BHK apartment for rent in Zameen Opal, Johar Town: maroon walls, a cream tufted sectional and a backlit marble TV wall. Sleeps four, two bathrooms.",
    summary:
      "Deep maroon walls, a cream tufted sofa and framed art in gold: the richest-coloured of our Zameen Opal 2-beds.",
    description: `This two-bedroom is dressed in maroon, black and gold. The lounge wall is deep maroon with framed art set into moulded panels, a cream tufted sectional runs along it, and the TV sits against a backlit gold-veined marble wall with two Greek-key ottomans in front. One bedroom is all black, with a damask appliqué curtain behind the bed; the other has magenta bedding and a gold-trimmed headboard.

It is 1,202 sq ft with two bathrooms and room for four, in Zameen Opal, Johar Town. It suits families in town for a wedding or an event at the Expo Centre who want a luxury apartment in Lahore that does not look like every other rental. Reception and security are staffed day and night, parking is covered, and housekeeping is included every day.`,
  },

  "zameen-opal-apartment-2bhk-light-heaven": {
    seoFocusKeyword: "2 bedroom apartment in johar town lahore",
    seoDescription:
      "2-bedroom apartment in Johar Town, Lahore, in strict black and white: black bed frames, white panelled walls and a marble TV wall. Two bathrooms.",
    summary:
      "Strict black and white: black bed frames, white panelled walls and a black marble TV wall. Two beds, two baths.",
    description: `Light Heaven is a monochrome flat: black bed frames and quilted charcoal bedspreads against white panelled walls, blackout curtains, a curved mirror outlined in light, and a lounge built around a black marble-effect TV wall with a velvet accent chair beside it. The kitchen keeps the theme with white cupboards and black counters, and has a microwave, an extractor hood and a fridge. The bathroom has a frameless glass shower.

At 1,202 sq ft with two bedrooms and two bathrooms, it is a strong pick for a two-bedroom apartment in Johar Town shared by friends or colleagues, since nobody sleeps in the lounge. Zameen Opal is close to the Expo Centre and Emporium Mall, with staffed reception, lifts and backup power. Housekeeping is daily, and messages to us get a reply within five minutes.`,
  },

  "zameen-opal-apartment-2bhk-opal-haven": {
    seoFocusKeyword: "2bhk apartment zameen opal lahore",
    seoDescription:
      "2BHK apartment in Zameen Opal, Lahore: a black velvet lounge with gold piping, charcoal walls and two bedrooms with gold-inlaid headboards.",
    summary:
      "Charcoal and gold: a black velvet sofa with gold piping, art in gold-edged panels and warm cove lighting.",
    description: `Opal Haven is charcoal and gold. A black velvet sectional with gold piping fills one corner of the lounge, gold nesting tables sit in front of it, and the walls carry framed art set into gold-edged textured panels. Warm cove lighting runs around the ceiling. Both bedrooms have grey channelled headboards with thin gold inlays, geometric cage pendants on either side, and heavy patterned curtains in plum.

It sleeps four across two bedrooms and two bathrooms, 1,202 sq ft, and the lounge seats everyone at once, which matters on a longer, monthly stay. Zameen Opal is in Johar Town, close to the Expo Centre, Emporium Mall and Raiwind Road. Daily housekeeping, covered parking, round-the-clock reception and generator backup.`,
  },

  "zameen-opal-studio-apartment": {
    seoFocusKeyword: "studio apartment for rent in johar town lahore",
    seoDescription:
      "Studio apartment for rent in Johar Town, Lahore: a burnt-orange sofa, charcoal wave walls and a kitchen along the back wall. 456 sq ft, sleeps two.",
    summary:
      "Burnt orange against charcoal: a tufted sofa, wave-carved walls, a tall cream headboard and a kitchen along the back.",
    description: `One room, used well. A tall cream channelled headboard anchors the bed, a burnt-orange tufted sofa and a black oval coffee table sit on a grey rug beside it, and the charcoal wall behind is carved into long waves. The kitchen runs along the back wall with white cupboards, a microwave and a fridge, and a white wardrobe stands by the window under sheer curtains.

At 456 sq ft it is sized for one or two people, and it is one of the better-value studio apartments we have in Johar Town, close to the Expo Centre and the offices on Khayaban-e-Firdousi. Zameen Opal has staffed reception, lifts and parking, and housekeeping is daily.`,
  },

  "zameen-opal-studio-apartment-cozy-vibe": {
    seoFocusKeyword: "studio apartment in zameen opal lahore",
    seoDescription:
      "Studio apartment in Zameen Opal, Lahore, set up for longer stays: a work space, kitchen and full bathroom in one well-planned room. Near the Expo Centre.",
    summary:
      "Kitchen, work space and bed in one well-planned room: a Zameen Opal studio for staying a while, not a night.",
    description: `A studio in Zameen Opal, Johar Town, set up for one or two people staying a while rather than for a single night. The kitchen, the work space and the sleeping area share one well-planned room, with a full bathroom off it.

Johar Town puts you near the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi, with Emporium Mall and the Johar Town markets close by, which is why it suits business trips and longer stays in equal measure. As a studio apartment for a month in Lahore, it covers the basics properly: reception staffed around the clock, working lifts, free parking across two basement levels, daily housekeeping, and backup power with air conditioning throughout.`,
  },

  "zameen-opal-studio-star-lights-dark-theme": {
    seoFocusKeyword: "zameen opal studio apartment",
    seoDescription:
      "Zameen Opal studio apartment with a starlit ceiling, black velvet bed and tufted sofa, in Johar Town, Lahore. For couples, short stays or longer.",
    summary:
      "Stars on the ceiling, a black velvet bed below, and Michelangelo's Creation of Adam on the wall.",
    description: `Turn the lights off and the ceiling fills with stars. Underneath, the studio is black and grey: a black velvet bed with a tall channelled headboard, a black tufted sofa with white cushions, a wooden oval coffee table, and a print of Michelangelo's Creation of Adam above it all. The kitchen corner has grey marble-effect tiles, a kettle, plates, mugs and cutlery, and the bathroom has a glass shower.

It is our only Zameen Opal studio with the starlight ceiling, and at 456 sq ft it suits a couple looking for an Airbnb-style apartment in Lahore with a bit of theatre, at studio prices. Johar Town puts the Expo Centre and Emporium Mall nearby. Reception, lifts, security and parking are in the building, and housekeeping is daily.`,
  },

  /* ── Penta Square, DHA Phase 5 ── */

  "1bhk-penta-square": {
    seoFocusKeyword: "1bhk apartment penta square for rent",
    seoDescription:
      "1BHK apartment for rent in Penta Square, DHA Phase 5: 1,203 sq ft with a curved terracotta loveseat, walnut and wood floors. Daily or monthly stays.",
    summary:
      "Terracotta and cream curves, walnut everywhere, and 1,203 sq ft: our roomiest one-bed, in Penta Square.",
    description: `At 1,203 sq ft this is a big one-bedroom, and it is furnished to use the space rather than fill it. The bed is low and rounded in cream, with framed abstract paintings above it and a full walnut wardrobe wall. The lounge has a curved loveseat in cream and terracotta, an arc floor lamp, small brass side tables, and a walnut slatted TV unit with open shelves. Warm wood floors run throughout.

Penta Square is the DHA Phase 5 complex with the mall in its own block, and our apartments are on the upper residential floors, away from the shopping traffic. For a couple, or a business traveller who wants a quiet luxury apartment in DHA with room to work, it is one of our best. Reception, lifts, covered parking, daily housekeeping and backup power are all included.`,
  },

  "3bhk-cozy-vibe-apartment": {
    seoFocusKeyword: "3bhk apartment penta square for rent",
    seoDescription:
      "3BHK apartment for rent in Penta Square, DHA Phase 5: three bedrooms, three bathrooms, six-seat dining, 2,423 sq ft. Sleeps six, short or long term.",
    summary:
      "Three bedrooms, three bathrooms and a six-seat dining table in 2,423 sq ft: room for six in Penta Square.",
    description: `This is the apartment for when the whole family is coming. Three bedrooms, each with its own bathroom, a six-seat dining table with brown velvet chairs, a kitchen with dark wood cupboards and granite counters under two cage pendant lights, and a living room with a deep beige sectional. Two of the bedrooms have sage-green panelled walls and wood headboards with built-in reading lights, and the floors are pale marble throughout. In all, 2,423 sq ft for up to six guests.

Penta Square sits in DHA Phase 5, with the mall in a separate block and our apartments on the quieter residential floors above. Families in town for a wedding, relatives visiting from abroad and groups who would otherwise book two hotel rooms can all stay under one roof, short-term or by the month. Housekeeping is daily, parking is covered, and the generator keeps every room's AC running.`,
  },

  /* Added 16 Oct 2026: the two Penta Square drafts, published by
   * scripts/publish-penta-drafts.ts. */

  "penta-square-one-bed-apartment-dha": {
    seoFocusKeyword: "furnished 1 bed apartment penta square dha",
    seoDescription:
      "Furnished 1-bed apartment in Penta Square, DHA Phase 5: gold-flecked walls, a quilted bed, a bay-window lounge and a washing machine. Daily or monthly.",
    summary:
      "Gold-flecked wallpaper, a quilted headboard with brass inlays and a bay window: the compact Penta Square one-bed.",
    description: `Gold-flecked wallpaper runs through the whole flat and sets the look: a cream quilted headboard with thin brass inlays, gold lamps either side of the bed, a cream dressing table with a framed mirror, and an arched floor mirror by the window. The bedroom is a separate room with wood floors. The lounge has a grey velvet L-shaped sofa around a glass-and-gold coffee table, tucked into a bay window, and the speckled granite kitchen counter doubles as a breakfast bar for two. There is a ceramic hob, a water dispenser and a washing machine, and the bathroom has a vessel basin and a glass shower.

At 797 sq ft it is the smallest of our Penta Square one-bedrooms, sized for a couple or a solo guest rather than a family. Penta Square is in DHA Phase 5, with its own mall on the ground and second floors, so food and groceries do not need a car. The washing machine makes it a practical monthly rental in DHA; housekeeping is still daily, reception is staffed around the clock, and the generator keeps the AC on through load-shedding.`,
  },

  "studio-penta-square": {
    seoFocusKeyword: "studio apartment penta square dha lahore",
    seoDescription:
      "Studio apartment in Penta Square, DHA Lahore: a black-and-gold bed, tub chairs at a checkerboard table and a Smeg hob, with a mall in the complex.",
    summary:
      "Green floral bedding, a black-and-gold headboard and two tub chairs at a checkerboard table: our only Penta Square studio.",
    description: `One long room, laid out in zones. At one end is the bed, with a black headboard trimmed in gold, green floral bedding, two spiral pendant lights and a red waterfall painting above. In the middle, two black tub chairs face each other across a checkerboard side table under a brass arc lamp, beside a walnut slatted panel and a floating TV shelf. The kitchen runs along the opposite wall: granite counters, a Smeg ceramic hob and a washing machine. The bathroom has marble-look walls, a glass shower and a vessel basin.

This is our only studio in Penta Square, the DHA Phase 5 complex with a mall on its ground and second floors. It suits one person or a couple, for a short stay, a work trip or a month in DHA, and the washing machine means a longer booking does not involve a laundry run. Reception is staffed around the clock, parking is covered, housekeeping comes daily, and a message to us gets a reply within five minutes.`,
  },

  /* Added 17 Oct 2026, published by scripts/publish-drafts.ts. */

  "zameen-opal-2bhk-gallery": {
    seoFocusKeyword: "2 bed flat for rent in johar town",
    seoDescription:
      "2-bed flat for rent in Johar Town at Zameen Opal: a gallery-wall lounge, a cream scalloped bedroom and a sage one. Sleeps four, booked on WhatsApp.",
    summary:
      "A gallery wall of framed art over a taupe bubble sofa, then two bedrooms in cream and sage.",
    description: `Four framed pieces hang in a row like a small gallery above a deep taupe sofa built from soft rounded cushions, with a round marble table in front and a wall-mounted TV against dark stone. Mocha curtains run floor to ceiling. The two bedrooms are a step lighter. One has a cream scalloped bed under a backlit arched panel, a white wardrobe wall and a full-length mirror outlined in light; the other has sage walls, a banana-leaf panel set into an arch behind the headboard, and a glass pendant lamp.

At around 885 sq ft, with two bedrooms and one bathroom for up to four guests, it is the most compact of our Zameen Opal two-beds, and a sensible pick for a family or friends who would rather spend on the trip than on floor space. Zameen Opal is in Johar Town, close to the Expo Centre, Emporium Mall and the hospitals on Khayaban-e-Firdousi. Staffed reception, lifts and covered parking are in the building, housekeeping comes daily, and the generator keeps the AC running through load-shedding.`,
  },

  "dva-cinema-studio": {
    seoFocusKeyword: "studio apartment defence view lahore",
    seoDescription:
      "Studio apartment in Defence View (DVA), Lahore, opposite DHA Phase 4: a projector screen, a starlit ceiling and black bubble sofas. Daily or monthly.",
    summary:
      "A pull-down cinema screen, a starlit ceiling and black bubble sofas: a DVA studio built for film nights.",
    description: `The main wall of this studio is a pull-down projector screen, and the room is arranged around it: black bubble sofas with cream cushions, a round black-and-gold coffee table, floor lamps for low light, and a ceiling set with fibre-optic stars. Blackout curtains close the room off completely, so a film at 3pm looks like a film at midnight. The bed sits at the far end under a black tufted headboard, and the kitchen is an L of dark wood and granite with a two-burner gas hob, an extractor hood, a microwave and a fridge.

Studios at Defence View Apartments run to about 625 sq ft, generous for two. The building stands on Shanghai Road directly opposite DHA Phase 4, with Lahore Ring Road close by, so it is an easy short-term rental for anyone who wants DHA within reach without paying DHA tower rates. Housekeeping comes daily, and a message to us on WhatsApp gets a reply within five minutes, at any hour.`,
  },

  /* Added 18 Oct 2026, published by scripts/publish-drafts.ts. */

  "gold-crest-1bhk-charcoal": {
    seoFocusKeyword: "1 bedroom apartment in dha phase 4",
    seoDescription:
      "1 bedroom apartment in DHA Phase 4: 1,120 sq ft in Gold Crest with charcoal walls, a cream L-shaped sofa and an open kitchen. Daily or monthly stays.",
    summary:
      "Charcoal walls with everything light against them: a cream L-sofa, white lilies and a round timber table in Gold Crest.",
    description: `Every wall in the lounge is charcoal, and everything set against it is light: a cream L-shaped sofa piled with grey and sand cushions, white lilies in tall black vases, and framed abstract art in green and gold. A round timber dining table with two black velvet chairs sits between the sofa and the open kitchen, which has a breakfast counter, a hob and a built-in oven. The bedroom keeps the dark wall behind a grey tufted headboard, with a gold-framed painting of figures under umbrellas above it, a velvet bench at the foot of the bed and floor-length striped curtains.

At 1,120 sq ft for one bedroom, it gives a couple far more room than a hotel suite, and where our Dark Theme flat goes dark on the furniture too, this one keeps it pale. Gold Crest Mall is directly downstairs and DHA Phase 4's commercial area about three minutes away. The kitchen makes it a good monthly rental, not only a weekend base. Housekeeping comes daily, and the basement generator keeps the AC on when the grid drops.`,
  },
  /* Added 22 Oct 2026 from the Slack channel (catch up), published by scripts/publish-drafts.ts. */

  "gold-crest-studio-monochrome": {
    seoFocusKeyword: "studio apartment in gold crest dha",
    seoDescription:
      "Studio apartment in Gold Crest DHA: 756 sq ft in black and white, with velvet sofas, an island kitchen and night views. Mall downstairs, daily or monthly.",
    summary:
      "Black velvet sofas, houndstooth cushions and a moulded black wall: a Gold Crest studio in strict black and white.",
    description: `Black and white, and nothing in between. The wall behind the bed is black with white picture-frame mouldings, the grey channelled headboard sits against it, and the lounge in front is four black velvet sofas and armchairs dressed in houndstooth and chevron cushions around a carved black coffee table. It is one open room, so the bed, the sofas and the kitchen share the same lit ceiling. The kitchen is an island with a white counter, an induction hob and three cone pendants, plus a built-in oven, and a round timber table with four stools tucked beneath it seats four. The bathroom has a glass shower and a granite vanity.

At 756 sq ft it is a generous studio, and from this height the window looks out over the lights of DHA at night. Gold Crest Mall is directly downstairs and DHA Phase 4's commercial area about three minutes away. As a studio apartment in DHA it suits one guest or a couple, for a few nights or a month. Housekeeping comes daily and reception is staffed around the clock.`,
  },

  "gold-crest-1bhk-balcony": {
    seoFocusKeyword: "gold crest apartment with balcony",
    seoDescription:
      "Gold Crest apartment with balcony in DHA Phase 4: a one-bed with a turfed balcony, a breakfast bar and a walk-in shower. Mall below, booked on WhatsApp.",
    summary:
      "Sliding glass from the bedroom onto a turfed balcony, a navy-cushioned bed and a breakfast bar with two black stools.",
    description: `A run of sliding glass opens the bedroom onto the balcony, a strip of green artificial turf with a potted palm and the neighbouring towers beyond. Inside, the bed has a caramel channelled headboard and navy cushions on wood floors, with a full-height walnut wardrobe beside it. A hallway hung with framed prints leads past the kitchen, where white cabinets and a microwave sit over a breakfast counter laid for two, with two black swivel stools. The lounge has white panelled walls, navy velvet armchairs, a pair of black tub chairs and a palm in the corner. The bathroom is a walk-in glass shower against white sculpted tiles.

Of our Gold Crest one-bedrooms, this is the one for guests who want outside air: coffee on the balcony in the morning, fresh air at the end of the day. Gold Crest Mall is directly below, Packages Mall about twenty minutes away and the airport about thirty-five, so it works as a short-stay apartment in DHA between flights or meetings. Housekeeping comes daily, and a WhatsApp message gets a reply within five minutes, at any hour.`,
  },

  "gold-crest-1bhk-forest-green": {
    seoFocusKeyword: "furnished 1 bed flat in gold crest",
    seoDescription:
      "Furnished 1-bed flat in Gold Crest, DHA Phase 4: forest-green panelling, a sage L-sofa and leather lounge chairs. Mall downstairs, daily or monthly stays.",
    summary:
      "Forest-green panelled walls, a white bed against a tan headboard and a sage L-sofa: the green Gold Crest one-bed.",
    description: `Forest green runs through this flat on panelled feature walls, arched in the lounge and squared off in the bedroom. The bedroom pairs a white upholstered bed with a tan headboard, two tan leather sling chairs by sliding glass doors, and a parquet floor laid in mixed browns, with a walnut wardrobe along one wall. In the lounge, a sage-green L-shaped sofa faces a walnut-and-black coffee table and a long black TV unit, beside a rattan-fronted sideboard and a framed portrait of a man in a flat cap and overcoat. The kitchen is white, with a hob, a built-in microwave and a counter facing the room.

It is the calmest of our Gold Crest one-bedrooms, and the colour does most of that work. Gold Crest Mall is downstairs, so groceries and dinner are a lift ride away, and DHA Phase 4's commercial area is about three minutes out. As a 1-bedroom apartment in DHA it suits a weekend or a few weeks. Reception and security are staffed around the clock, housekeeping comes daily, and the basement generator keeps the AC running when the grid drops.`,
  },

  "gold-crest-2bhk-champagne": {
    seoFocusKeyword: "2 bhk apartment in dha phase 4",
    seoDescription:
      "2 BHK apartment in DHA Phase 4 at Gold Crest: champagne velvet sofas, gold leaf art and a breakfast bar. Sleeps four, with the mall downstairs.",
    summary:
      "Champagne velvet, teal cushions and gold metal leaves on the wall: a soft-toned Gold Crest two-bed with a breakfast bar.",
    description: `Everything here is in champagne and cream. The lounge has channel-tufted champagne velvet sofas and armchairs with teal cushions around a marble-and-gold coffee table, a marble-effect TV wall, and a lit sculpture of gold rings hanging over a potted monstera. The main bedroom has a tall channelled velvet headboard, gold metal leaves spread across the wall beside it and geometric brass pendants either side of the bed, with long curtains to the window. The kitchen is open to the room, white and pale oak, with a hob, a built-in microwave and a breakfast bar with two black stools, and the bathroom has a glass shower in warm beige stone.

With two bedrooms in 1,237 sq ft, it suits a family of four or two couples travelling together, and it is softer in tone than our other Gold Crest two-beds. Gold Crest Mall is directly below, DHA Phase 4's commercial area about three minutes away and Packages Mall about twenty. As a 2-bedroom apartment in DHA it works for a weekend or a month. Housekeeping is daily, and the only spare key stays with the host.`,
  },

  "gold-crest-2-5-bed-slate": {
    seoFocusKeyword: "gold crest 2.5 bed apartment dha",
    seoDescription:
      "Gold Crest 2.5 bed apartment in DHA Phase 4: slate-blue walls, curved grey sofas and a dining table at a city-view window. Sleeps four; daily or monthly.",
    summary:
      "Slate-blue walls, curved grey sofas and a round dining table at a high window over Lahore: a Gold Crest flat with a view.",
    description: `Slate blue and soft grey set the tone. The lounge has curved grey sofas and a matching tub chair around a faceted black coffee table, a walnut floating TV unit against a slate-blue wall, and a round black dining table with four tan and cream chairs set against tall windows over the city. One bedroom has a curved grey upholstered bed, two grey armchairs and a zebra blind; the other has a navy headboard against a navy panelled wall and its own door to the balcony. The kitchen is an L of walnut and white with an induction hob and a built-in oven, and a wavy black mirror hangs in the long hallway.

The window table is where its 1,600 sq ft shows: four can eat with Lahore laid out below, and three bathrooms mean nobody queues in the morning. Gold Crest Mall is directly downstairs, DHA Phase 4's commercial area about three minutes away and the airport about thirty-five. It suits a family or small team as a monthly rental. Housekeeping comes daily, and the generator takes over within about thirty seconds of a power cut.`,
  },

  "gold-crest-3bhk-olive": {
    seoFocusKeyword: "3 bhk apartment gold crest dha",
    seoDescription:
      "3 BHK apartment in Gold Crest, DHA Phase 4: an olive velvet lounge and three individually styled bedrooms, with the mall downstairs. Sleeps six.",
    summary:
      "Olive velvet, black shell chairs and three bedrooms, one dressed entirely in navy: our colourful Gold Crest 3-bed.",
    description: `Olive-green velvet runs the length of the lounge on a long sofa, with two black scalloped shell chairs, round wooden coffee tables, a white TV wall framed in slatted oak and a large abstract in gold and teal. The three bedrooms are each done differently. One has a tan leather bed and a matching leather armchair on parquet floors; one has a grey channelled bed, a white lounge chair and floor-length grey curtains; and the third is in navy, with a velvet channelled headboard between slatted oak panels and caged pendant lights, a navy armchair and a dressing table under a wavy lit mirror. The kitchen is white, with an induction hob and a microwave.

Where our other Gold Crest three-bed is grey and gallery-like, this one is warmer and more colourful, and it sleeps a family or group of six. Gold Crest Mall is directly below, DHA Phase 4's commercial area about three minutes away and the airport about thirty-five. It works as a 3-bedroom apartment in DHA for a holiday or a longer stay. Housekeeping is daily, and we answer WhatsApp within five minutes at any hour.`,
  },

  "penta-square-1bhk-marble": {
    seoFocusKeyword: "luxury 1 bedroom apartment penta square",
    seoDescription:
      "Luxury 1 bedroom apartment in Penta Square, DHA Phase 5: grey marble walls, a dining table for six and a kitchen with a dishwasher. Daily or monthly.",
    summary:
      "Grey marble with gold inlay, a dining table for six and a painted golden tree: the grandest of our Penta Square one-beds.",
    description: `Grey marble covers the main walls, cut with thin gold strips, and a painting of a glowing blue-and-yellow tree hangs in a gold frame over the dining table. The table seats six on cream bouclé tub chairs, and beyond it a grey L-shaped sofa sits under a brass globe chandelier by a white latticed window, facing a walnut-slatted TV wall. The bedroom has a cream curved bed and its own latticed window. The kitchen is fully fitted, with an induction hob, a built-in oven and microwave, a dishwasher and an integrated fridge, and the bathroom is white marble with a walk-in glass shower and a vessel basin.

This is the one-bed to book when guests are coming over, since few one-bedrooms have a table for six. Penta Square is in DHA Phase 5, with its own mall in the complex, cafés on the ground floor and the Main Boulevard about two minutes away. It is a luxury apartment in DHA without a second bedroom to pay for. Housekeeping comes daily, reception is staffed around the clock, and the generator keeps the AC on through load-shedding.`,
  },

  "zameen-aurum-1bhk-black-gold": {
    seoFocusKeyword: "luxury 1 bed apartment zameen aurum gulberg",
    seoDescription:
      "Luxury 1-bed apartment in Zameen Aurum, Gulberg: a gold-pleated headboard, black glass, bouclé sofas and a lakeside mural. Near Liberty Market.",
    summary:
      "A gold-pleated headboard, black glass and a lakeside mural behind cream bouclé sofas: Zameen Aurum in black and gold.",
    description: `Gold and black, carried all the way through. The bed sits against a pleated cream headboard crossed by a polished gold bar, flanked by black glass panels trimmed in gold and loop pendant lights, with black bedding and a bronze bull on the nightstand. In the lounge, curved cream bouclé sofas and black velvet poufs gather round a glass coffee table on a black panther base, in front of a wall-sized mural of a lake at sunset. The kitchen has brown marble walls, a three-burner gas hob and a breakfast bar with two teal velvet stools, and the bathroom carries the same brown marble into a glass shower.

It is the most dramatic of our Zameen Aurum one-beds, for a couple who want somewhere memorable rather than plain. Zameen Aurum is in Gulberg, a few minutes from Main Boulevard and Liberty Market, with Gaddafi Stadium a short drive away. Reception, lifts, backup power and basement parking are in the building, so it works as a short-term rental apartment in Lahore for a night or a week. Housekeeping comes daily.`,
  },

  "zameen-aurum-1bhk-panelled": {
    seoFocusKeyword: "zameen aurum apartment gulberg lahore",
    seoDescription:
      "Zameen Aurum apartment in Gulberg, Lahore: a panelled one-bed with rust velvet dining chairs, mustard curtains and a copper basin. Near Liberty Market.",
    summary:
      "White Parisian wall mouldings, rust velvet dining chairs and mustard linen curtains: a warm, panelled Zameen Aurum one-bed.",
    description: `Raised Parisian-style mouldings line the white bedroom walls, around a cream channel-tufted bed with black bedding and a wall of tall white wardrobes. The lounge is warmer: a cream channel-tufted L-shaped sofa with chocolate cushions, a round marble table, mustard linen curtains floor to ceiling and three geometric lantern pendants. A round marble dining table seats four on rust velvet tulip chairs. The kitchen is an L in grey and brown marble with a gas hob and a red glass fridge, and the bathroom has a copper vessel basin under a brown marble wall, with a glass shower.

With a proper table for four and a separate bedroom, it is the Zameen Aurum one-bed for guests who cook and eat in. Zameen Aurum is in Gulberg, a few minutes from Main Boulevard and Liberty Market, with reception, lifts and basement parking in the building. It is a 1-bedroom apartment in Gulberg with room to live in, for a short stay or a long one. Housekeeping comes daily, and a WhatsApp message gets an answer within five minutes, at any hour.`,
  },

  "park-house-stone-wall-one-bed": {
    seoFocusKeyword: "dark theme 1 bedroom flat gulberg",
    seoDescription:
      "Dark theme 1 bedroom flat in Gulberg at Park House: a backlit stone wall, charcoal velvet sofas and a screen fireplace. Near Liberty Market.",
    summary:
      "A backlit stone-textured wall behind the bed, charcoal velvet sofas and a screen fireplace: Park House after dark.",
    description: `Dim the lights and the wall behind the bed glows: a backlit panel of rough, rock-textured plaster above a cream padded headboard, with black bedding below. The rest of the flat stays dark on purpose. The walls are charcoal, the sitting room has a charcoal velvet sofa and armchair with brass candlesticks on the coffee table, a carved leaf panel hangs on the wall, and the TV sits inside a black stepped frame with shelving, where a fireplace video looks the part. The kitchen is a black counter with a two-ring induction hob, a microwave and a sink, and the bathroom has grey stone-look tiles and a floating marble basin.

It is the darkest of our Park House one-bedrooms, made for late nights and slow mornings rather than bright days. Park House is in Gulberg, minutes from Main Boulevard and Liberty Market, and was built as studios and one-bedrooms, so the flats are compact by design. As a short-stay apartment in Gulberg it suits a couple or a solo traveller for a night or a week. Housekeeping comes daily, and the generator keeps the AC on through load-shedding.`,
  },

  "park-house-taupe-one-bed": {
    seoFocusKeyword: "furnished 1 bed apartment park house gulberg",
    seoDescription:
      "Furnished 1-bed apartment in Park House, Gulberg: a taupe bedroom with a sofa bed, a separate sitting room and a kitchenette. Sleeps three.",
    summary:
      "Taupe linen, a channelled headboard under gold discs and a tufted sofa in its own sitting room: the soft Park House one-bed.",
    description: `Taupe, cream and brushed gold, kept quiet. The bed has a tall channelled taupe headboard under a sculpture of gold discs, with a taupe cover, a cream throw and a tray of rolled towels and candles waiting at the foot. The bedroom also has a dark brown sofa bed, a cream dresser with a mirror and a wall-mounted TV. Through the doorway is a separate sitting room with a button-tufted taupe sofa and matching armchair, nested marble-and-gold side tables, a floor lamp and a small framed painting. The kitchen is an L of beige cabinets with a black counter, a two-ring induction hob, a kettle and a water dispenser.

The sofa bed means a third person can stay without crowding the sitting room. Park House is in Gulberg, minutes from Main Boulevard and Liberty Market, so food and shopping are a short walk or ride away. It works as a daily rental apartment in Lahore or as a base for a few weeks in Gulberg. Housekeeping comes daily, the only spare key is held by the host, and we reply on WhatsApp within five minutes.`,
  },

  "park-house-hexagon-one-bed": {
    seoFocusKeyword: "1 bhk flat for rent in gulberg lahore",
    seoDescription:
      "1 BHK flat for rent in Gulberg, Lahore at Park House: hexagon mirrors, a navy velvet sofa and a dining nook for two. Daily housekeeping, near Liberty Market.",
    summary:
      "Hexagon mirrors on teal-grey wallpaper, a navy velvet sofa and a dining nook: the most colourful Park House one-bed.",
    description: `Three hexagon mirrors hang on teal-grey textured wallpaper above the bed, which has a padded beige headboard and matching footboard and a navy throw. Opposite is a navy tufted velvet sofa, a wall-mounted TV and a tall gold-framed mirror wound with trailing ivy. In the corner, a small dining nook has two rattan-seated chairs, a round black-and-gold table, a patterned kilim ottoman and a black cage pendant overhead. The galley kitchen runs along one wall with a sink, an induction hob and a kettle, and the bathroom has grey stone-look tiles, an open shower and a floating marble basin. At night the window looks down on the lights of the traffic below.

The dining nook makes it easy to eat in rather than order every meal. Park House is in Gulberg, minutes from Main Boulevard and Liberty Market and the restaurants around them, so it suits a short stay or a few weeks. Housekeeping comes daily, reception and security are staffed around the clock, and the generator takes over within about thirty seconds of a power cut.`,
  },

  "park-house-silver-leaf-one-bed": {
    seoFocusKeyword: "short term rental apartment gulberg lahore",
    seoDescription:
      "Short-term rental apartment in Gulberg, Lahore: a Park House one-bed with a lit silver-leaf wall, a green bouclé bed and a lounge window onto trees.",
    summary:
      "A lit strip of silver leaf beside the bed, a bottle-green bouclé headboard and a lounge window full of trees.",
    description: `Silver leaf runs up the wall beside the bed and across the ceiling, lit from behind so it shimmers at night. The bed has a curved bottle-green bouclé headboard and charcoal bedding, with an arched floor mirror by the long taupe curtains. The lounge has a charcoal velvet sofa and armchair, a black marble coffee table with a dark globe and a black-and-white city skyline across one wall, and its tall window looks straight into the trees. The kitchen is one long beige counter with a flush black hob and a chimney hood. It is 534 sq ft, one bedroom and one bathroom, for two.

Where our Stone Wall flat is charcoal throughout, this one brings in silver and green. Park House is in Gulberg, minutes from Main Boulevard and Liberty Market, and was built as studios and one-bedrooms only. As a short-term rental apartment in Lahore it covers the basics: daily housekeeping, reception and security around the clock, and a generator that keeps the AC on through load-shedding.`,
  },

  "penta-square-1bhk-terracotta": {
    seoFocusKeyword: "1 bedroom apartment in dha phase 5",
    seoDescription:
      "1 bedroom apartment in DHA Phase 5 at Penta Square: white panelled walls, a terracotta bouclé sofa and an oak kitchen. Daily or monthly, on WhatsApp.",
    summary:
      "Panelled white walls, a curved terracotta sofa and linen curtains floor to ceiling: the palest of our Penta Square one-beds.",
    description: `Box mouldings panel every wall in white, and nearly everything else is cream or oak, so the colour comes from one piece: a curved terracotta bouclé sofa with round cream cushions. Linen curtains run floor to ceiling across the lounge window. The bedroom keeps the same palette, with a cream upholstered bed, white bedding and one rust cushion, and a vase of dried pampas. The kitchen has oak cabinets, a granite counter, a black glass hob and glass-fronted cupboards stacked with white cups. It is 1,130 sq ft, one bedroom and one bathroom, for two.

Without the marble or dark wood of our other Penta Square one-beds, it is the light, quiet one. Penta Square is a complex in DHA Phase 5, with the mall in its own block, cafés on the ground floor and the Main Boulevard about two minutes away, and our apartments are on the upper residential floors, away from the mall traffic. As a 1 bedroom apartment in DHA Phase 5 it suits a weekend or a month, with daily housekeeping and WhatsApp replies within five minutes.`,
  },

  "zameen-opal-1bhk-walnut": {
    seoFocusKeyword: "1 bedroom apartment in johar town lahore",
    seoDescription:
      "1 bedroom apartment in Johar Town, Lahore at Zameen Opal: wood floors, a chocolate L-shaped sofa, sketches of old Lahore and an open kitchen.",
    summary:
      "Wood floors, a chocolate L-shaped sofa and three ink sketches of old Lahore: the warm, brown Zameen Opal one-bed.",
    description: `Three ink sketches of old Lahore, all domes, minarets and balconied houses, hang in dark frames above the sofa, and the lounge takes its browns from them: a chocolate L-shaped sofa, a round walnut coffee table and a walnut-slatted TV wall. The kitchen opens off it in white gloss, with a black granite breakfast counter, a hob, a microwave and a fridge. In the bedroom, a white channel-quilted bed sits under a tall fluted arch, with chocolate striped bedding and a bare bulb hanging low on each side. It is 610 sq ft, one bedroom and one bathroom.

Most of our Zameen Opal flats are white tile; this one has wood-look floors throughout, which makes it the warmest of them. Zameen Opal is in Johar Town, handy for the Expo Centre and the hospitals along Khayaban-e-Firdousi, with Emporium Mall close by. With a real kitchen and a separate bedroom it works as a monthly rental as well as for a few nights. Housekeeping comes daily, and the generator takes over within about thirty seconds of a power cut.`,
  },
};

/* ── Checks: the script refuses to write copy that breaks the skill's rules. ── */

const BANNED = /\b(modern|contemporary|stylish|elegant|thoughtfully|welcoming|ideal|perfect|nestled|boasts|premium|state-of-the-art)\b/i;
const opener = (s: string) => s.toLowerCase().split(/\s+/).slice(0, 2).join(" ");

export function check() {
  const problems: string[] = [];
  const openers = new Map<string, string>();
  for (const [slug, c] of Object.entries(COPY)) {
    if (c.seoDescription.length > 160) problems.push(`${slug}: meta description ${c.seoDescription.length} chars`);
    if (c.summary.length > 125) problems.push(`${slug}: summary ${c.summary.length} chars`);
    const words = c.description.split(/\s+/).length;
    if (words < 90 || words > 190) problems.push(`${slug}: description ${words} words`);
    if (c.description.split(/\n\s*\n/).length !== 2) problems.push(`${slug}: description should be two paragraphs`);
    for (const [field, text] of Object.entries(c)) {
      const hit = text.match(BANNED);
      if (hit) problems.push(`${slug}: ${field} uses "${hit[0]}"`);
      if (/[—–]| - /.test(text)) problems.push(`${slug}: ${field} has a long or spaced dash`);
    }
    for (const text of [c.summary, c.description]) {
      const o = opener(text);
      if (openers.has(o) && openers.get(o) !== slug) problems.push(`${slug}: opens "${o}" like ${openers.get(o)}`);
      openers.set(o, slug);
    }
  }
  const focus = Object.values(COPY).map((c) => c.seoFocusKeyword.toLowerCase());
  const dupes = focus.filter((k, i) => focus.indexOf(k) !== i);
  if (dupes.length) problems.push(`duplicate focus keywords: ${dupes.join(", ")}`);
  return problems;
}

type Change = { table: string; key: string; field: string; from: unknown; to: unknown };

async function main() {
  const problems = check();
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  const changes: Change[] = [];
  const updates: (() => Promise<unknown>)[] = [];
  const rows = await db.select().from(apartments);

  for (const row of rows) {
    const next = COPY[row.slug];
    if (!next) continue;
    const c = Object.entries(next)
      .filter(([field, to]) => row[field as keyof Copy] !== to)
      .map(([field, to]) => ({ table: "apartments", key: row.slug, field, from: row[field as keyof Copy], to }));
    if (c.length) {
      changes.push(...c);
      updates.push(() =>
        db.update(apartments).set({ ...next, updatedAt: new Date() }).where(eq(apartments.id, row.id)),
      );
    }
  }

  for (const c of changes) {
    if (c.field === "description") continue;
    console.log(`${c.key} ${c.field}\n    - ${JSON.stringify(c.from)}\n    + ${JSON.stringify(c.to)}`);
  }
  const missing = Object.keys(COPY).filter((s) => !rows.some((r) => r.slug === s));
  const uncovered = rows.filter((r) => !COPY[r.slug]).map((r) => r.slug);
  console.log(`\n${changes.length} field changes across ${updates.length} apartments (descriptions omitted above).`);
  if (missing.length) console.log(`In this script but not in the database: ${missing.join(", ")}`);
  if (uncovered.length) console.log(`In the database with no copy here: ${uncovered.join(", ")}`);

  if (!apply) {
    console.log("Dry run. Pass --apply to write.");
    process.exit(0);
  }

  const backup = `scripts/rewrite-apartment-copy.backup-${Date.now()}.json`;
  writeFileSync(backup, JSON.stringify(changes, null, 2));
  console.log(`Backup of previous values: ${backup}`);

  for (const run of updates) await run();
  console.log(`Wrote ${updates.length} apartments.`);
  process.exit(0);
}

// Only when run directly, so other scripts can import COPY and check().
if (process.argv[1]?.endsWith("rewrite-apartment-copy.ts")) main();
