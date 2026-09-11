/**
 * FAQ sets, one per page. Each page gets its own FAQPage schema with genuinely
 * different questions — the old approach rendered one hardcoded list on both
 * the homepage and /contact, identical schema on both, which is exactly what
 * an SEO audit flags as duplicate structured data.
 *
 * Every answer here traces back to a fact confirmed directly by the site
 * owner — see content/faq-content.md for the sourcing and the sitewide
 * questions still in draft. Confirmed 7 Sep 2026.
 */

export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  {
    q: "Is a nikah nama or marriage certificate required to book an apartment in Lahore?",
    a: "No. Yolu Stay does not require a nikah nama or marriage certificate for any apartment booking in Lahore. We only ask for a valid CNIC or passport at check-in, so married couples, families, and solo guests can book any flat — Gold Crest, Penta Square, Zameen Opal, or Zameen Aurum — with just their ID card.",
  },
  {
    q: "How do I book an apartment in Lahore with Yolu Stay?",
    a: "Booking a Yolu Stay apartment in Lahore is simple. Message us on WhatsApp with your dates and the flat you're interested in — Gold Crest, Penta Square, Zameen Opal, or any of our DHA and Gulberg apartments — and we'll confirm availability and the final price in the same chat. No forms, no account, no booking fee.",
  },
  {
    q: "What documents do I need at check-in?",
    a: "Just one document — a CNIC for Pakistani guests or a passport for foreign guests. An original or a clear photo or scan copy is accepted. This is the complete list for every Yolu Stay apartment, whether you're booking a Gold Crest flat or a Zameen Opal studio.",
  },
  {
    q: "Is self check-in available at Yolu Stay apartments?",
    a: "Yes. Guests complete a one-time ID verification at reception, and after that the apartment is used privately with no daily check-ins or monitoring. It's a semi self check-in model — quick verification once, then full privacy for the rest of your stay.",
  },
  {
    q: "Are there cameras inside the apartments?",
    a: "No. Yolu Stay apartments in Gold Crest, Penta Square, Zameen Opal, and Zameen Aurum never have cameras installed inside the unit — not in the bedroom, living room, kitchen, or bathroom. This is a standing policy across every building we operate in.",
  },
  {
    q: "Can I book an apartment for a month or six months in Lahore?",
    a: "Yes. Every Yolu Stay flat is available on a monthly or six-month basis at a discounted rate — a flat 10 to 15 percent off the standard nightly price. Six-month bookings come with two options: with utility bills included, or without. Message us for the exact long-stay rate on your preferred apartment.",
  },
  {
    q: "How far is Gold Crest from Lahore airport?",
    a: "The Gold Crest apartments in DHA Phase 4 sit roughly 5 to 6 kilometers from Allama Iqbal International Airport, about a 10 to 15 minute drive — one of the closest Yolu Stay locations to the airport.",
  },
  {
    q: "Are Yolu Stay apartments family-friendly?",
    a: "Yes. Families are among our most common guests. Every apartment includes 24/7 reception and security, cots and high chairs are available free on request, and buildings like Gold Crest and Penta Square sit right above a mall for groceries and food without leaving the complex.",
  },
  {
    q: "Is parking included with a Yolu Stay apartment?",
    a: "Yes. Every building — Gold Crest, Penta Square, Zameen Opal, and our Gulberg apartments — includes free double-basement parking for guests.",
  },
  {
    q: "Can I get airport pickup with my apartment booking?",
    a: "Yes. Yolu Stay runs its own fleet, so a car and driver can be waiting for you at Allama Iqbal International Airport. Just share your flight number when you book your Gold Crest, Penta Square, or Zameen Opal apartment.",
  },
];

export const apartmentsFaqs: Faq[] = [
  {
    q: "Can I get a flat in Lahore without a marriage certificate?",
    a: "Yes. A marriage certificate has never been part of our booking requirements. Whether you're booking a one-bedroom in Gold Crest or a studio in Zameen Opal, all we ask for is a CNIC or passport — the same ID requirement every guest meets.",
  },
  {
    q: "Which area should I stay in — Gold Crest, Penta Square, Zameen Opal, or Gulberg?",
    a: "It depends on your trip. Gold Crest in DHA Phase 4 sits above a mall and close to the airport. Penta Square in DHA Phase 5 is quieter, with its own mall on the ground and second floor. Zameen Opal in Johar Town is our most budget-friendly option. Our Gulberg apartments — Zameen Aurum, Opus, and Park House — sit near MM Alam Road, one of Lahore's best-known dining and shopping streets.",
  },
  {
    q: "What's the cheapest apartment option in Lahore with Yolu Stay?",
    a: "Zameen Opal in Johar Town is our lowest-priced tier, with studio and one-bedroom flats starting from PKR 9,500 a night — the most budget-friendly Yolu Stay apartment in Lahore.",
  },
  {
    q: "Is a soft copy of my ID accepted, or does it need to be original?",
    a: "A soft copy — a clear photo or scan of your CNIC or passport — is accepted at check-in for any Yolu Stay apartment. The original works too; either is fine.",
  },
];

export const contactFaqs: Faq[] = [
  {
    q: "Can a student book a Zameen Opal flat without a guardian?",
    a: "Yes. Any guest 18 or older can book directly with a valid CNIC — no guardian or family member needed, including students booking a Zameen Opal studio or one-bedroom in Johar Town.",
  },
  {
    q: "Do you offer a discount for a monthly or six-month booking?",
    a: "Yes — a flat 10 to 15 percent discount applies to monthly and six-month apartment bookings across Gold Crest, Penta Square, Zameen Opal, and our Gulberg flats. Six-month stays are available with utility bills included or without. Message us for the exact rate on your apartment and dates.",
  },
  {
    q: "Do you ask any extra questions at check-in besides ID?",
    a: "No. A CNIC or passport is the complete requirement for every Yolu Stay apartment booking. There are no follow-up questions about marital status, purpose of stay, or anything else.",
  },
];

/** Building-specific FAQ, keyed by building slug. Only buildings with a
 * confirmed fact get an entry — the rest wait until that fact exists. */
export const buildingFaqs: Record<string, Faq[]> = {
  "gold-crest": [
    {
      q: "Is there a mall or supermarket near the Gold Crest apartments?",
      a: "Yes. The Gold Crest apartments sit directly above Gold Crest Mall in DHA Phase 4, which has a food court, shops, and covered parking — all accessible without leaving the building.",
    },
  ],
  "penta-square": [
    {
      q: "Is there a mall near the Penta Square apartments?",
      a: "Yes. Penta Square in DHA Phase 5 has its own mall on the ground and second floor of the same building, with shops and food options a short walk from your apartment door.",
    },
  ],
  "zameen-aurum": [
    {
      q: "What's near the Zameen Aurum apartments in Gulberg?",
      a: "Zameen Aurum sits close to MM Alam Road, one of Lahore's best-known streets for dining, cafes, and shopping in Gulberg.",
    },
  ],
  opus: [
    {
      q: "What's near the Opus apartments in Gulberg?",
      a: "Opus sits close to MM Alam Road, one of Lahore's best-known streets for dining, cafes, and shopping in Gulberg.",
    },
  ],
  "park-house": [
    {
      q: "What's near the Park House apartments in Gulberg?",
      a: "Park House sits close to MM Alam Road, one of Lahore's best-known streets for dining, cafes, and shopping in Gulberg.",
    },
  ],
};

/**
 * /apartments/[slug] — one per listing, but not 33 copies of identical
 * schema. Parameterised on the apartment's own name, building and price so
 * each page's FAQPage is genuinely about that listing, the same way the
 * Offer schema already prices each apartment individually rather than
 * pointing at one sitewide number.
 */
export function apartmentDetailFaqs(input: {
  name: string;
  buildingName: string;
  pricePkr: number;
}): Faq[] {
  const { name, buildingName, pricePkr } = input;
  return [
    {
      q: `What do I need to check in to ${name}?`,
      a: `A CNIC or passport, original or a clear copy — nothing else. Verification happens once at reception, registered through Hotel Eye as Punjab law requires, and after that ${name} is yours privately for the stay.`,
    },
    {
      q: `Is a deposit required for ${name}?`,
      a: `No, not for a standard booking. For events or larger groups we may ask for a refundable amount, and we'll say so before you confirm.`,
    },
    {
      q: `Can I book ${name} for just one night?`,
      a: `Yes — one night is the minimum stay, at PKR ${pricePkr.toLocaleString()}. The same booking process applies whether it's one night or a month.`,
    },
    {
      q: `Is there a discount for a longer stay at ${buildingName}?`,
      a: `Yes — monthly and six-month bookings get a flat 10 to 15 percent off the nightly rate. Message us for the exact figure on ${name}.`,
    },
    {
      q: `Are there cameras inside ${name}?`,
      a: `No. No Yolu apartment has a camera installed inside it, as a standing policy across every building we operate in.`,
    },
  ];
}

/**
 * The three bedroom-count landing pages. Distinct wording per page on
 * purpose — same reasoning as every other FAQ set in this file.
 */
export const studioApartmentsFaqs: Faq[] = [
  {
    q: "How much space does a studio apartment in Lahore actually have?",
    a: "One open room with the bed, seating and kitchenette together, rather than a separate bedroom. Each listing states its own floor size — check that rather than assuming, since studios vary from around 400 to 600 sqft across our buildings.",
  },
  {
    q: "Is a studio apartment enough for two people?",
    a: "Yes, for a short stay — most sleep 2. For anything past a couple of nights, a one-bedroom gives you a door between the bed and everything else, which is worth the price difference.",
  },
  {
    q: "Do studio apartments have a full kitchen?",
    a: "Most have a kitchenette — hob, fridge, sink — built into the same room rather than a separate full kitchen. Ask us for the specifics of the unit you're considering.",
  },
  {
    q: "Which buildings have studio apartments?",
    a: "Zameen Opal in Johar Town and Park House in Gulberg both have several; Gold Crest in DHA Phase 4 has one. Message us for the current list.",
  },
  {
    q: "What's the cheapest studio apartment in Lahore with Yolu Stay?",
    a: "Zameen Opal's studios start from PKR 9,500 a night — the lowest tier on the whole site.",
  },
];

export const oneBedroomApartmentsFaqs: Faq[] = [
  {
    q: "What's the difference between a studio and a one-bedroom apartment?",
    a: "A one-bedroom has a separate bedroom with a door, closed off from the living area. A studio is one open room. For a stay longer than a couple of nights, the door is worth the price difference.",
  },
  {
    q: "How many guests does a one-bedroom apartment sleep?",
    a: "Most sleep 2 to 3, depending on the unit — check the individual listing for the exact guest limit.",
  },
  {
    q: "Which area has the most one-bedroom apartments?",
    a: "Zameen Opal in Johar Town and Gold Crest in DHA Phase 4 both carry deep one-bedroom inventory — this is our single largest category by unit count.",
  },
  {
    q: "Can I book a one-bedroom apartment for just one night?",
    a: "Yes, one night is the minimum stay across every listing, with a discounted rate if it turns into a month or more.",
  },
  {
    q: "Is parking included with a one-bedroom apartment?",
    a: "Yes — free double-basement parking at every building.",
  },
];

export const twoAndThreeBedroomApartmentsFaqs: Faq[] = [
  {
    q: "How many people can a 2 or 3-bedroom apartment sleep?",
    a: "Typically 5 to 7 depending on the unit — check the individual listing for the exact guest limit, since it varies by layout.",
  },
  {
    q: "Are 2 and 3-bedroom apartments good for families or groups?",
    a: "Yes — this is the category most families and travelling groups book. A full kitchen and a separate living room are standard at this size, not an upgrade.",
  },
  {
    q: "Is a 2-bedroom apartment cheaper than booking two separate units?",
    a: "Usually, and it keeps everyone under one roof rather than split across floors. Message us with your group size and we'll compare both options.",
  },
  {
    q: "Which buildings have 2 or 3-bedroom apartments?",
    a: "Gold Crest, Penta Square, and Zameen Opal all carry larger units — availability shifts, so message us for the current list.",
  },
  {
    q: "Do larger apartments come with more parking?",
    a: "Parking is free and included at every building regardless of unit size, typically one space per booking — ask us if your group needs more than one car.",
  },
];

/**
 * /daily-rental-apartments-lahore. Distinct phrasing from homeFaqs and
 * apartmentsFaqs on purpose — the nikah nama and check-in facts already
 * appear on both of those pages, and repeating the exact same Q&A a third
 * time with identical schema is the duplicate-content pattern this project
 * moved away from on 7 Sep. This page's angle is specifically the nightly
 * booking itself: no lease, no deposit, one night is enough.
 */
export const dailyRentalFaqs: Faq[] = [
  {
    q: "Can I really book an apartment in Lahore for just one night?",
    a: "Yes. One night is the minimum stay on every Yolu apartment — there's no lease, no monthly minimum, and no agent to go through. Message us your one date and we'll confirm the same way as a month-long booking.",
  },
  {
    q: "Is a security deposit required for a nightly booking?",
    a: "No. Standard nightly bookings carry no deposit. For events or larger groups we may ask for a refundable amount, and we'll say so before you confirm — never after.",
  },
  {
    q: "What's the cheapest nightly rate in Lahore with Yolu Stay?",
    a: "Zameen Opal in Johar Town starts from PKR 9,500 a night for a studio — our lowest tier. Gold Crest, Penta Square, and our Gulberg buildings run higher, depending on unit size.",
  },
  {
    q: "Do I need to sign a lease for a one-night or few-night stay?",
    a: "No lease, no paperwork beyond ID. A CNIC or passport at check-in is the only document required, whether you're staying one night or thirty.",
  },
  {
    q: "Can I extend a nightly booking once I've already checked in?",
    a: "Yes, subject to availability — message us on the same WhatsApp thread and we'll confirm if the unit is free for extra nights.",
  },
  {
    q: "Is there a discount if I end up staying longer than planned?",
    a: "Yes. If a nightly stay turns into a month or more, ask us for the long-stay rate — a flat 10 to 15 percent off, with six-month bookings available with or without utility bills included.",
  },
  {
    q: "How is a nightly apartment booking different from renting through an agent?",
    a: "No agent, no finder's fee, no viewing appointments. You message us directly, we confirm the exact unit and price in the same chat, and check-in is one ID verification at reception.",
  },
];
