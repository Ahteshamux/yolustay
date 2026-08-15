/**
 * The editorial pipeline.
 *
 * Full briefs (angle, key points, what to verify) live in content/blog-plan.md.
 * This file is the publishing queue: it controls what the site actually shows.
 *
 * status "planned"   → invisible to visitors, invisible to Google
 * status "published" → appears on /blog and gets its own page
 *
 * To publish: write the post body into `body`, set status to "published",
 * set `date`, and it goes live on the next build. Nothing else to touch.
 */

export type PostStatus = "planned" | "published";

export type Post = {
  slug: string;
  title: string;
  /** Shown on the blog index card and used as the meta description. */
  excerpt: string;
  /** The one head term this post is aiming at. */
  headKeyword: string;
  /** The specific phrases that should realistically bring traffic first. */
  longTailKeywords: string[];
  /** Which reader this is for — keeps the writing pointed at one person. */
  audience: string;
  /** Roughly how long the finished post should run. */
  targetWords: number;
  /** Where this post should link internally, to pass authority to money pages. */
  internalLinks: string[];
  status: PostStatus;
  /** ISO date. Set when publishing. */
  date?: string;
  /** Markdown-ish body, added when the post is written. */
  body?: string;
};

export const posts: Post[] = [
  // ── Wave 1: commercial intent — these earn money soonest ──────────
  {
    slug: "serviced-apartment-vs-hotel-lahore-cost",
    title: "Serviced apartment vs hotel in Lahore: what ten nights actually costs",
    excerpt:
      "We priced the same ten-night trip both ways — room rate, breakfast, laundry, and the meals you stop eating out once there's a kitchen.",
    headKeyword: "serviced apartments Lahore",
    longTailKeywords: [
      "serviced apartment vs hotel Lahore",
      "cheaper than hotel Lahore long stay",
      "10 night stay Lahore cost",
      "apartment hotel DHA Lahore price comparison",
    ],
    audience: "Someone with a 1–3 week trip already booked, comparing options",
    targetWords: 1400,
    internalLinks: ["/apartments", "/buildings/gold-crest"],
    status: "planned",
  },
  {
    slug: "furnished-apartment-dha-lahore-monthly-cost",
    title: "What a furnished apartment in DHA Lahore really costs per month",
    excerpt:
      "Honest price bands by phase and size, what's genuinely included, and the charges that get added after you say yes.",
    headKeyword: "furnished apartment DHA Lahore",
    longTailKeywords: [
      "monthly furnished apartment DHA Lahore price",
      "1 bed furnished apartment DHA Phase 5 rent",
      "monthly rent Gold Crest apartment Lahore",
      "furnished apartment Lahore per month rate",
    ],
    audience: "Long-stay renter deciding between agents and operators",
    targetWords: 1600,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "dha-phase-4-vs-5-vs-6-where-to-stay",
    title: "DHA Phase 4, 5 or 6: which one you actually want to stay in",
    excerpt:
      "Noise, traffic at 9am, what's open after midnight, and how far you really are from the airport. Written by people who manage units in all three.",
    headKeyword: "where to stay in DHA Lahore",
    longTailKeywords: [
      "DHA Phase 5 vs Phase 6 Lahore living",
      "best DHA phase to stay Lahore",
      "DHA Phase 4 Lahore area guide",
      "quietest area DHA Lahore",
    ],
    audience: "First-time visitor who knows they want DHA but not where",
    targetWords: 1800,
    internalLinks: ["/buildings", "/apartments"],
    status: "planned",
  },
  {
    slug: "what-serviced-actually-means-lahore",
    title: "What \"serviced\" is supposed to mean, and what it means in Lahore",
    excerpt:
      "How often the linen really changes, who has a key, what happens when the power cuts at 2am, and the questions to ask before you pay anyone.",
    headKeyword: "serviced apartment meaning",
    longTailKeywords: [
      "what is a serviced apartment Pakistan",
      "questions to ask before renting apartment Lahore",
      "housekeeping serviced apartment Lahore",
      "is serviced apartment safe Lahore",
    ],
    audience: "Sceptical buyer who has been burned by an agent before",
    targetWords: 1300,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },

  // ── Wave 2: supply and high-value segments ────────────────────────
  {
    slug: "renting-out-your-empty-dha-apartment",
    title: "Your DHA apartment is empty eleven months a year. Here's the maths.",
    excerpt:
      "For overseas owners: what nightly management actually returns versus a yearly tenant, minus the parts nobody mentions — wear, voids, and the 3am phone call.",
    headKeyword: "rent out apartment DHA Lahore",
    longTailKeywords: [
      "property management DHA Lahore overseas owner",
      "short term rental income Lahore apartment",
      "rental yield DHA Phase 5 apartment",
      "who manages my apartment Lahore while abroad",
    ],
    audience: "Overseas Pakistani who owns a unit in one of our buildings",
    targetWords: 1700,
    internalLinks: ["/contact", "/buildings"],
    status: "planned",
  },
  {
    slug: "wedding-season-renting-apartments-not-hotel-rooms",
    title: "Wedding season: why families book three apartments instead of a hotel floor",
    excerpt:
      "Where the clothes get steamed, where the aunties sit, and why the bride's side always needs the unit with two bathrooms.",
    headKeyword: "wedding accommodation Lahore",
    longTailKeywords: [
      "apartments for wedding guests Lahore",
      "family accommodation Lahore wedding December",
      "where to put baraat guests Lahore",
      "book multiple apartments Lahore wedding",
    ],
    audience: "The family member organising accommodation for a shaadi",
    targetWords: 1500,
    internalLinks: ["/apartments", "/rent-a-car", "/security"],
    status: "planned",
  },
  {
    slug: "staying-near-shaukat-khanum-doctors-hospital",
    title: "Staying in Lahore for treatment: what to look for near the hospitals",
    excerpt:
      "Distance is the least of it. Kitchens for restricted diets, quiet floors, lifts that work, and month-long stays that don't need renegotiating weekly.",
    headKeyword: "accommodation near Shaukat Khanum Lahore",
    longTailKeywords: [
      "where to stay near Doctors Hospital Lahore",
      "long stay apartment for medical treatment Lahore",
      "family accommodation hospital Lahore monthly",
      "apartment near Shaukat Khanum for attendants",
    ],
    audience: "Family accompanying a patient, often for weeks",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "corporate-housing-lahore-vs-per-diem-hotels",
    title: "Moving a team to Lahore: corporate housing versus per-diem hotels",
    excerpt:
      "What finance departments actually care about — one invoice, filed receipts, predictable monthly cost — and where hotel per-diems quietly lose the argument.",
    headKeyword: "corporate housing Lahore",
    longTailKeywords: [
      "corporate apartments Lahore monthly invoice",
      "employee accommodation Lahore company",
      "long term staff housing DHA Lahore",
      "business travel apartment Lahore per diem",
    ],
    audience: "HR or admin manager housing 3–10 people",
    targetWords: 1500,
    internalLinks: ["/contact", "/apartments"],
    status: "planned",
  },

  // ── Wave 3: logistics people genuinely search for ─────────────────
  {
    slug: "landing-at-lahore-airport-getting-to-dha",
    title: "Landing at Lahore airport at 3am and getting to DHA in one piece",
    excerpt:
      "Which exit, what the ride should cost, why the meter conversation happens before you get in, and when a pre-booked car is worth it.",
    headKeyword: "Lahore airport to DHA",
    longTailKeywords: [
      "Lahore airport to DHA Phase 5 taxi fare",
      "airport pickup Lahore night arrival",
      "Careem from Lahore airport at night",
      "how far is DHA from Lahore airport",
    ],
    audience: "Anyone arriving on the Gulf red-eyes",
    targetWords: 1200,
    internalLinks: ["/rent-a-car", "/contact"],
    status: "planned",
  },
  {
    slug: "load-shedding-lahore-what-stays-on",
    title: "Load-shedding in Lahore: what stays on, and for how long",
    excerpt:
      "Generator, UPS and solar do very different things. What each one actually powers at 2pm in June, and the question that separates a real backup from a claimed one.",
    headKeyword: "load shedding Lahore",
    longTailKeywords: [
      "does DHA Lahore have load shedding",
      "apartment with generator backup Lahore",
      "will AC work during load shedding Lahore",
      "power backup DHA Phase 5 apartments",
    ],
    audience: "Anyone booking a Lahore summer stay",
    targetWords: 1200,
    internalLinks: ["/apartments", "/buildings"],
    status: "planned",
  },
  {
    slug: "lahore-smog-season-honest-guide",
    title: "Lahore's smog season, honestly",
    excerpt:
      "November to January is bad and pretending otherwise helps nobody. What the AQI numbers mean day to day, which floors help, and whether to move the trip.",
    headKeyword: "Lahore smog season",
    longTailKeywords: [
      "when is smog season in Lahore",
      "should I visit Lahore in December air quality",
      "air purifier apartment Lahore smog",
      "best months to visit Lahore weather",
    ],
    audience: "Someone choosing dates, especially with kids or asthma",
    targetWords: 1300,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "local-sim-card-lahore-foreigner",
    title: "Getting a working SIM in Lahore when you're not on a CNIC",
    excerpt:
      "Passport rules, which franchise to walk into, what biometric verification involves, and how long before the data actually starts working.",
    headKeyword: "SIM card Pakistan tourist",
    longTailKeywords: [
      "SIM card for foreigners Lahore passport",
      "Jazz Zong SIM tourist Pakistan",
      "PTA SIM registration foreigner",
      "best mobile data package Lahore visitor",
    ],
    audience: "Foreign national or overseas Pakistani on a foreign passport",
    targetWords: 1100,
    internalLinks: ["/contact"],
    status: "planned",
  },
  {
    slug: "paying-for-things-in-lahore",
    title: "Cash, card or Raast: paying for things in Lahore without getting stuck",
    excerpt:
      "Where cards genuinely work, what to keep in small notes, ATM withdrawal limits on a foreign card, and the two places you'll wish you had cash.",
    headKeyword: "using cards in Pakistan",
    longTailKeywords: [
      "do restaurants take card in Lahore",
      "ATM withdrawal limit foreign card Pakistan",
      "how much cash to carry Lahore",
      "Raast payment Pakistan visitor",
    ],
    audience: "Visitor from abroad, first trip",
    targetWords: 1000,
    internalLinks: ["/contact"],
    status: "planned",
  },

  // ── Wave 4: neighbourhood authority — top of funnel ───────────────
  {
    slug: "food-radius-around-gold-crest",
    title: "Everything worth eating within five minutes of Gold Crest",
    excerpt:
      "Named places, not categories. What's good at 1am, what to skip, and the one thing to order at each.",
    headKeyword: "restaurants DHA Phase 4 Lahore",
    longTailKeywords: [
      "food near Gold Crest Mall Lahore",
      "late night food DHA Lahore",
      "best restaurants DHA Phase 4",
      "where to eat near Penta Square Lahore",
    ],
    audience: "A guest who just checked in and is hungry",
    targetWords: 1400,
    internalLinks: ["/buildings/gold-crest", "/apartments"],
    status: "planned",
  },
  {
    slug: "dha-commercial-blocks-explained",
    title: "Y-Block, Z-Block, Broadway: DHA's commercial areas in plain English",
    excerpt:
      "Which block has the pharmacies, which has the good tailors, which one everyone means when they say \"the market\", and how to give a driver directions that work.",
    headKeyword: "DHA Lahore blocks",
    longTailKeywords: [
      "what is Y Block DHA Lahore",
      "DHA Lahore commercial market guide",
      "Z Block DHA Lahore shops",
      "Broadway DHA Lahore what is there",
    ],
    audience: "Anyone staying more than a few days",
    targetWords: 1500,
    internalLinks: ["/buildings", "/apartments"],
    status: "planned",
  },
  {
    slug: "working-remotely-from-lahore",
    title: "Working a European shift from Lahore: wifi, power and where to take calls",
    excerpt:
      "Real upload speeds, what happens to a Zoom call when the generator kicks in, and the cafés that survive a 4pm–midnight working day.",
    headKeyword: "remote work Lahore",
    longTailKeywords: [
      "internet speed DHA Lahore apartment",
      "cafes with wifi DHA Lahore work",
      "digital nomad Lahore Pakistan",
      "work from apartment Lahore video calls",
    ],
    audience: "Remote worker or freelancer on a month-long stay",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
  {
    slug: "ramadan-in-lahore-with-a-kitchen",
    title: "Ramadan in Lahore: sehri at 3:40, and why the kitchen matters",
    excerpt:
      "Restaurant hours shift, deliveries jam at iftar, and the supermarket at 11pm is a scene. How a month of fasting actually runs from an apartment.",
    headKeyword: "Ramadan in Lahore",
    longTailKeywords: [
      "sehri places Lahore DHA",
      "visiting Lahore during Ramadan what to expect",
      "iftar delivery Lahore timing",
      "apartment with kitchen Ramadan Lahore",
    ],
    audience: "Overseas family visiting for Ramadan or Eid",
    targetWords: 1300,
    internalLinks: ["/apartments", "/buildings"],
    status: "planned",
  },
  {
    slug: "day-trips-from-lahore-with-a-driver",
    title: "Three day trips from Lahore that are worth the early start",
    excerpt:
      "Khewra, Katas Raj and Nankana Sahib — honest drive times, what it costs with a driver, and when to leave so you're not coming back in the dark.",
    headKeyword: "day trips from Lahore",
    longTailKeywords: [
      "Lahore to Khewra salt mine day trip",
      "Katas Raj from Lahore drive time",
      "hire car with driver Lahore day trip cost",
      "Nankana Sahib from Lahore visit",
    ],
    audience: "Guest with a free Saturday",
    targetWords: 1600,
    internalLinks: ["/rent-a-car", "/apartments"],
    status: "planned",
  },
  {
    slug: "hiring-guards-for-a-lahore-wedding",
    title: "How many guards a Lahore wedding actually needs",
    excerpt:
      "Numbers by guest count and venue type, what a licensed guard costs per shift, who handles the gate list, and the mistake that causes every scene at the entrance.",
    headKeyword: "security guards for wedding Lahore",
    longTailKeywords: [
      "wedding security cost Lahore",
      "how many bouncers for 500 guests",
      "farmhouse wedding security Lahore",
      "hire armed guard Lahore event",
    ],
    audience: "Wedding planner or the family handling logistics",
    targetWords: 1300,
    internalLinks: ["/security", "/contact"],
    status: "planned",
  },
  {
    slug: "bringing-kids-to-lahore",
    title: "Bringing small children to Lahore: the practical version",
    excerpt:
      "Cots, boiled water, which pharmacies stock what, the paediatrician everyone uses, and why the ground-floor unit is worth asking for.",
    headKeyword: "Lahore with kids",
    longTailKeywords: [
      "family friendly apartment Lahore with cot",
      "travelling to Pakistan with toddler tips",
      "paediatrician DHA Lahore",
      "baby supplies Lahore where to buy",
    ],
    audience: "Overseas parents bringing kids to meet family",
    targetWords: 1400,
    internalLinks: ["/apartments", "/contact"],
    status: "planned",
  },
];

export const publishedPosts = posts
  .filter((p) => p.status === "published")
  .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

export function getPost(slug: string) {
  return publishedPosts.find((p) => p.slug === slug);
}
