import type { ApartmentRow, BuildingRow } from "@/db/schema";
import type { Faq } from "./faqs";
import { inArea } from "@/lib/areas";
import {
  AURUM_COUPLE_ID_RULE,
  GOLD_CREST_AIRPORT_SUMMARY,
  ID_SUMMARY,
  KITCHEN_KIT_SUMMARY,
  POWER_BACKUP_SUMMARY,
  RIDE_APPS_SUMMARY,
} from "./policies";

/**
 * The topic landing pages added 15 Dec 2026: the Lahore city page and four
 * pages for a kind of trip. One entry here is the whole page. The React page,
 * the Markdown version and the sitemap all read from it.
 *
 * Every fact comes from the owner (policies.ts and
 * ~/Desktop/Yolu Assets/research/owner-answers-2026-11-29.md). Prices are
 * worked out from the live listings, never typed in.
 */
export type LandingSection = {
  title: string;
  paragraphs: string[];
  links?: { href: string; label: string }[];
};

type Inventory = { apartments: ApartmentRow[]; buildings: BuildingRow[] };

export type LandingPage = {
  path: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  statLabel: string;
  listHeading?: string;
  /** Units the page is about, cheapest first. */
  units: (inv: Inventory) => ApartmentRow[];
  /** A subset to show as cards, where every unit would repeat another page. */
  pick?: (units: ApartmentRow[]) => ApartmentRow[];
  intro: string[];
  sections: (from: (bedrooms: number, buildingSlug?: string) => string) => LandingSection[];
  faqs: Faq[];
};

const byPrice = (a: ApartmentRow, b: ApartmentRow) => a.pricePkr - b.pricePkr;

function firstOf(units: ApartmentRow[], key: (u: ApartmentRow) => string) {
  const seen = new Set<string>();
  return units.filter((u) => !seen.has(key(u)) && seen.add(key(u)));
}

/** Units arrive cheapest first, so the first of each group is its cheapest. */
const cheapestPerBuilding = (units: ApartmentRow[]) => firstOf(units, (u) => u.buildingSlug);
const cheapestPerSize = (units: ApartmentRow[]) => firstOf(units, (u) => `${u.buildingSlug}:${u.bedrooms}`);

/** "PKR 9,500" for the cheapest unit of a size, city-wide or in one building. */
export function priceFrom(apartments: ApartmentRow[]) {
  return (bedrooms: number, buildingSlug?: string) => {
    const prices = apartments
      .filter((a) => a.bedrooms === bedrooms && (!buildingSlug || a.buildingSlug === buildingSlug))
      .map((a) => a.pricePkr);
    return prices.length ? `PKR ${Math.min(...prices).toLocaleString("en-US")}` : "a price we confirm on WhatsApp";
  };
}

export const landingPages = {
  lahore: {
    path: "/apartments-in-lahore",
    title: "Furnished apartments in Lahore",
    subtitle: "Compare areas, buildings and nightly prices across DHA, Gulberg and Johar Town, then book directly on WhatsApp.",
    breadcrumb: "Apartments in Lahore",
    statLabel: "furnished apartments in Lahore",
    listHeading: "One from each building",
    units: ({ apartments }) => [...apartments].sort(byPrice),
    pick: cheapestPerBuilding,
    intro: [
      "Lahore is a big city, and the area you pick decides how much of your trip you spend in the car. Start with where you need to be most days, then choose the building, then the size.",
      "Every apartment here is private and fully furnished, with its own Wi-Fi, AC, hot water and a kitchen. You can book for one night or stay for weeks.",
    ],
    sections: (from) => [
      {
        title: "On a budget, or coming from South Punjab: Johar Town",
        paragraphs: [
          `Many of our guests drive in from other cities and want a clean, private place at a fair price. We send them to Zameen Opal in Johar Town. Studios start from ${from(0, "zameen-opal")} a night and two-bedrooms from ${from(2, "zameen-opal")}.`,
          "It is close to the motorway and Thokar Niaz Baig, so you don't have to cross the city after a long drive. Shaukat Khanum hospital, the Expo Centre and Emporium Mall are on this side of Lahore too.",
        ],
        links: [
          { href: "/buildings/zameen-opal", label: "Zameen Opal" },
          { href: "/apartments-in-johar-town-lahore", label: "Apartments in Johar Town" },
        ],
      },
      {
        title: "Cafes, shopping and old Lahore: Gulberg",
        paragraphs: [
          "If you're here to shop, try the cafes and see the old city, stay in Gulberg. MM Alam Road and Liberty Market are close, Barkat Market and Garden Town are nearby, and androon Lahore is easier to reach than it is from DHA.",
          "Zameen Aurum is the more lavish choice, with a pool and gym guests can use and a cafe in the building. Its ID check is a little stricter, so see the check-in note below. Park House is right on the main road near MM Alam Road and suits couples and families who plan to be out most of the day. Indigo is close by as well.",
        ],
        links: [
          { href: "/buildings/zameen-aurum", label: "Zameen Aurum" },
          { href: "/buildings/park-house", label: "Park House" },
          { href: "/buildings/indigo", label: "Indigo" },
          { href: "/apartments-in-gulberg-lahore", label: "Apartments in Gulberg" },
        ],
      },
      {
        title: "Family or work in DHA: Gold Crest, Penta Square or DVA",
        paragraphs: [
          "If your relatives or your work are in DHA, stay there and save yourself the drive. Guests pick Gold Crest for a bit of luxury with a mall downstairs, and the shops of Y Block market are a short trip away.",
          "For families visiting from another country, our first suggestion is Penta Square, where international guests already stay. Gold Crest is our second. Defence View Apartments (DVA), just outside DHA, is the one to look at if you want to be near DHA for less.",
        ],
        links: [
          { href: "/buildings/gold-crest", label: "Gold Crest" },
          { href: "/buildings/penta-square", label: "Penta Square" },
          { href: "/buildings/defence-view-apartments-dva", label: "DVA" },
          { href: "/apartments-in-dha-lahore", label: "Apartments in DHA" },
        ],
      },
      {
        title: "Coming as a couple: Gold Crest, Park House or Zameen Opal",
        paragraphs: [
          "Gold Crest is the easy choice if you want a mall and food court downstairs. Park House puts you in Gulberg, close to the cafes and shops around MM Alam Road. At both, only one of you needs the original ID card, and a clear photo or copy is fine for the other. Zameen Opal costs the least, and there you should both bring your original ID cards.",
          "You don't need a nikah nama or marriage certificate at any of them.",
        ],
        links: [
          { href: "/buildings/gold-crest", label: "Gold Crest" },
          { href: "/buildings/park-house", label: "Park House" },
          { href: "/buildings/zameen-opal", label: "Zameen Opal" },
        ],
      },
      {
        title: "Parking and check-in",
        paragraphs: [
          "Parking is free with every apartment, so you can bring your own car. Check-in works in much the same way everywhere: the guest checking in shows an original CNIC or passport, and the others show a clear photo or copy. At Zameen Opal and Zameen Aurum, groups of friends need every guest's original.",
          AURUM_COUPLE_ID_RULE,
        ],
      },
      {
        title: "How much does each size cost?",
        paragraphs: [
          `Studios start from ${from(0)} a night, one-bedrooms from ${from(1)}, two-bedrooms from ${from(2)} and three-bedrooms from ${from(3)}. That is for the whole apartment, not per person.`,
          "Weekends, New Year and Eid can be a little higher. We confirm the exact price for your dates before you pay anything.",
        ],
        links: [
          { href: "/studio-apartments-lahore", label: "Studios" },
          { href: "/1-bedroom-apartments-lahore", label: "One-bedrooms" },
          { href: "/2-bedroom-apartments-lahore", label: "Two and three-bedrooms" },
        ],
      },
      {
        title: "What kind of trip is it?",
        paragraphs: ["Some trips need more than a price and a bed. These pages cover the details for each one."],
        links: [
          { href: "/apartments-near-lahore-airport", label: "Staying near the airport" },
          { href: "/family-apartments-lahore", label: "Travelling with family" },
          { href: "/wedding-group-apartments-lahore", label: "Weddings and groups" },
          { href: "/apartments-for-overseas-pakistanis-lahore", label: "Coming from abroad" },
        ],
      },
    ],
    faqs: [
      {
        q: "What is the best area in Lahore to rent an apartment for a few days?",
        a: "It depends on your plans. DHA is best for the airport and LUMS, Gulberg for food, shopping and meetings, and Johar Town for Shaukat Khanum, the Expo Centre and the lowest prices.",
      },
      {
        q: "Can I rent a furnished apartment in Lahore without an agent?",
        a: "Yes. You book directly with Yolu Stay on WhatsApp. There is no agent, no lease and no booking fee.",
      },
      {
        q: "Do apartments in Lahore have electricity backup?",
        a: POWER_BACKUP_SUMMARY,
      },
    ],
  },

  airport: {
    path: "/apartments-near-lahore-airport",
    title: "Apartments near Lahore airport",
    subtitle: "Furnished apartments in DHA, 10 to 13 minutes by car from Allama Iqbal International Airport outside rush hour.",
    breadcrumb: "Near Lahore airport",
    statLabel: "apartments near the airport",
    units: ({ apartments, buildings }) => inArea("dha", buildings, apartments).units,
    intro: [
      "After a long flight, the last thing you want is another hour in the car. Gold Crest and Penta Square in DHA are both a short drive from the airport, and guests check in at 2 or 3 AM all the time.",
      "Send us your flight time when you book and the apartment will be ready when you land.",
    ],
    sections: (from) => [
      {
        title: "How far is each building from the airport?",
        paragraphs: [
          GOLD_CREST_AIRPORT_SUMMARY,
          "Penta Square in DHA Phase 5 is about 10 km away: 11 to 13 minutes by car, or 15 to 20 between 4 and 10 PM.",
          "Defence View Apartments (DVA) is 15 km away, about a 20 minute drive, and Park House in Gulberg is 15.3 km, about 21 minutes. Both cost less per night, so they are worth a look if a few extra minutes in the car is fine.",
          `At Gold Crest, studios start from ${from(0, "gold-crest")} a night and one-bedrooms from ${from(1, "gold-crest")}. At Penta Square, one-bedrooms start from ${from(1, "penta-square")}. Studios start from ${from(0, "defence-view-apartments-dva")} at DVA and ${from(0, "park-house")} at Park House.`,
        ],
        links: [
          { href: "/buildings/gold-crest", label: "Gold Crest" },
          { href: "/buildings/penta-square", label: "Penta Square" },
          { href: "/buildings/defence-view-apartments-dva", label: "DVA" },
          { href: "/buildings/park-house", label: "Park House" },
        ],
      },
      {
        title: "Getting from the airport to your apartment",
        paragraphs: [
          "We do not offer airport pickup, so book a Careem, Uber or inDrive when you land, or ask family to bring you.",
          RIDE_APPS_SUMMARY,
        ],
      },
      {
        title: "Landing early or flying out late",
        paragraphs: [
          "Check-in is after 1 PM and check-out is before 11:59 AM. If you land in the morning, ask us about early check-in. It costs part of a night and depends on how busy we are that day.",
          "For a late flight home, half an hour or an hour extra is normally free. Ask us first, because it depends on when the next guest arrives.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which Yolu Stay building is closest to Lahore airport?",
        a: "Of our two DHA locations, Gold Crest in Phase 4 is the closer one, about 9 km from the airport. Penta Square in Phase 5 is about 10 km away.",
      },
      {
        q: "Can I book just one night before an early flight?",
        a: "Yes, one night is fine. If you only need to rest between flights, ask us about a few hours instead. It depends on what is free that day.",
      },
      {
        q: "Will someone be awake if I arrive at 3 AM?",
        a: "Yes. The buildings have security 24 hours a day, and our team is available on WhatsApp and by phone at any hour. Friday and Saturday nights are our busiest, so tell us your flight time early on a weekend.",
      },
    ],
  },

  family: {
    path: "/family-apartments-lahore",
    title: "Family apartments in Lahore",
    subtitle: "Two and three-bedroom apartments with a lounge and a kitchen, so the whole family stays in one place.",
    breadcrumb: "Family apartments",
    statLabel: "family apartments listed",
    units: ({ apartments }) => apartments.filter((a) => a.bedrooms >= 2).sort(byPrice),
    intro: [
      "With a family, the lounge matters as much as the bedrooms. Children can sleep while the adults sit up and talk, and nobody is eating dinner on the edge of a hotel bed.",
      "A two-bedroom sleeps up to 7 and a three-bedroom sleeps up to 9. You pay one price for the whole apartment.",
    ],
    sections: (from) => [
      {
        title: "Cooking, laundry and cleaning",
        paragraphs: [
          KITCHEN_KIT_SUMMARY,
          "At Gold Crest and Penta Square, every apartment also has a stove and a washing machine, which helps a lot with small children or a longer stay.",
          "Cleaning, fresh towels and clean bed sheets are free once a day when you ask.",
        ],
      },
      {
        title: "Staying near Shaukat Khanum for treatment",
        paragraphs: [
          "Zameen Opal in Johar Town is about a 10 minute drive from Shaukat Khanum. There are three passenger lifts and a cargo lift, and we keep a wheelchair in the basement.",
          "One gentleman from Faisalabad brings his wife for her checkups two or three times a month. She couldn't walk, so our caretaker met them with the wheelchair and took them up to the apartment. They stay with us every time now.",
        ],
        links: [{ href: "/buildings/zameen-opal", label: "Zameen Opal" }],
      },
      {
        title: "Which building suits your family?",
        paragraphs: [
          `Zameen Opal is the best value, with two-bedrooms from ${from(2, "zameen-opal")} a night. At Gold Crest, two-bedrooms start from ${from(2, "gold-crest")} and three-bedrooms from ${from(3, "gold-crest")}, with a mall and food court downstairs.`,
          "Penta Square also has two and three-bedroom apartments, and it is about 6 minutes from LUMS if you're visiting a son or daughter there.",
        ],
        links: [
          { href: "/buildings/gold-crest", label: "Gold Crest" },
          { href: "/buildings/penta-square", label: "Penta Square" },
        ],
      },
    ],
    faqs: [
      {
        q: "How many family members can stay in one apartment?",
        a: "Up to 7 in a two-bedroom and up to 9 in a three-bedroom. We can usually add one or two extra mattresses if you tell us when you book.",
      },
      {
        q: "Does every family member need an original CNIC?",
        a: "No. The person checking in shows their original CNIC or passport, and the rest of the family can show a clear photo or copy. That includes Zameen Opal and Zameen Aurum.",
      },
      {
        q: "Can relatives visit us at the apartment?",
        a: "Yes, visitors are allowed at all our apartments.",
      },
    ],
  },

  groups: {
    path: "/wedding-group-apartments-lahore",
    title: "Apartments for weddings and groups in Lahore",
    subtitle: "Keep your guests together in one building, from one family to a group of more than a hundred.",
    breadcrumb: "Weddings and groups",
    statLabel: "apartments at Zameen Opal and Gold Crest",
    listHeading: "One of each size to start with",
    units: ({ apartments }) =>
      apartments.filter((a) => ["zameen-opal", "gold-crest"].includes(a.buildingSlug)).sort(byPrice),
    pick: cheapestPerSize,
    intro: [
      "Wedding guests spread over five hotels means a week of phone calls about who is picking up whom. Put everyone in one building and most of that goes away.",
      "We once hosted about 116 people from the USA, visiting through the University of Lahore, in around 61 apartments at Zameen Opal at the same time.",
    ],
    sections: (from) => [
      {
        title: "A family from Islamabad, here for a cousin's wedding",
        paragraphs: [
          "In November, a family from Islamabad called us. Their cousin was getting married in DHA and they wanted a three-bedroom apartment. They weren't sure how booking an apartment worked, so we talked it through on the phone and showed them what we had. They stayed at Gold Crest.",
          "On the day they checked in, they needed a hair dryer, so we arranged one. After that, whenever they came back from the wedding, they brought food for our caretaker. He was very happy, and so were we.",
        ],
        links: [{ href: "/buildings/gold-crest", label: "Gold Crest" }],
      },
      {
        title: "How to plan apartments for a group",
        paragraphs: [
          "Count families, not just people. Give each family its own apartment, and put cousins and friends together in the bigger ones. A studio sleeps up to 3, a one-bedroom up to 3 or 4, a two-bedroom up to 7 and a three-bedroom up to 9.",
          `Studios start from ${from(0)} a night, one-bedrooms from ${from(1)}, two-bedrooms from ${from(2)} and three-bedrooms from ${from(3)}.`,
          "Zameen Opal and Gold Crest have the most apartments, so they are the easiest places to keep a large group together.",
        ],
        links: [
          { href: "/buildings/zameen-opal", label: "Zameen Opal" },
          { href: "/buildings/gold-crest", label: "Gold Crest" },
        ],
      },
      {
        title: "Book early for wedding season",
        paragraphs: [
          "December weddings and weekends fill up first. Send us your dates, the number of people and the area of the wedding hall, and we'll tell you what we can keep together.",
          "Book three or more apartments and you get a group discount. Send us your numbers and we'll give you the price.",
        ],
      },
      {
        title: "Functions and parties",
        paragraphs: [
          "Some apartments allow parties and some don't, so tell us your plans before you book. For events or larger groups we may ask for a refundable amount, and we always tell you before you confirm.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can all our wedding guests stay in the same building?",
        a: "Yes, if enough apartments are free on your dates. Message us early with your numbers, because December weekends go first.",
      },
      {
        q: "Do you give a discount for booking several apartments?",
        a: "Yes. Wedding groups that book three or more apartments get a discount. Send us your dates and the number of people, and we'll give you the group price.",
      },
      {
        q: "What ID does a group need at check-in?",
        a: ID_SUMMARY,
      },
    ],
  },

  overseas: {
    path: "/apartments-for-overseas-pakistanis-lahore",
    title: "Lahore apartments for overseas Pakistanis and foreign guests",
    subtitle: "Sort out your stay before you fly. See the apartment in photos, book on WhatsApp and check in with your passport.",
    breadcrumb: "Coming from abroad",
    statLabel: "one to three-bedroom apartments",
    listHeading: "One from each building",
    units: ({ apartments }) => apartments.filter((a) => a.bedrooms >= 1).sort(byPrice),
    pick: cheapestPerBuilding,
    intro: [
      "Coming home doesn't have to mean sleeping in a relative's spare room. With your own apartment you can see everyone, then close the door and rest.",
      "You can arrange it all from the UK, the Gulf, the USA or anywhere else before you travel.",
    ],
    sections: () => [
      {
        title: "Landing at 4 AM with a child",
        paragraphs: [
          "A mother flew in from the UK with her child and landed at 4 AM. Her brother called us at 6 AM needing a one-bedroom for 22 nights. We showed them two apartments at Zameen Aurum that morning and they moved into the first.",
          "After one night it didn't feel right to her, so we moved her to a nicer apartment at no extra cost. She stayed the full 22 nights.",
        ],
        links: [{ href: "/buildings/zameen-aurum", label: "Zameen Aurum" }],
      },
      {
        title: "Booking and paying from abroad",
        paragraphs: [
          "Message us your dates and we'll confirm the apartment and the price. A 50% advance holds it, and the rest is paid at check-in.",
          "You or your family can pay by direct bank transfer from abroad, and we send you an invoice that confirms your booking. If your plans change, cancel 24 hours or more before check-in and you get everything back.",
        ],
        links: [{ href: "/how-booking-works", label: "How booking works" }],
      },
      {
        title: "Your first day in Lahore",
        paragraphs: [
          "Every apartment has its own private Wi-Fi, so you can call home as soon as you arrive. The TV has Netflix and YouTube, and the backup generator runs the whole apartment, AC included.",
          "A passport is all a foreign guest needs at check-in. Overseas Pakistanis can use a CNIC or a passport. Gold Crest and Penta Square are the easiest choices after a long flight.",
        ],
        links: [{ href: "/apartments-near-lahore-airport", label: "Apartments near the airport" }],
      },
    ],
    faqs: [
      {
        q: "Can I book a Lahore apartment from the UK, UAE or USA?",
        a: "Yes. You book on WhatsApp from anywhere and have the apartment confirmed before you fly.",
      },
      {
        q: "Can I check in with a foreign passport?",
        a: "Yes. Bring the original passport. Nobody will ask for a marriage certificate.",
      },
      {
        q: "Can my family in Lahore see the apartment before I book?",
        a: "Yes, on weekdays, usually between 11 AM and 3 PM when apartments are between guests. We show whichever one is free that day.",
      },
    ],
  },
} satisfies Record<string, LandingPage>;

export type LandingKey = keyof typeof landingPages;
export const landingPageList: LandingPage[] = Object.values(landingPages);
