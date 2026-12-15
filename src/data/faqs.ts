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

import {
  ADVANCE_PERCENT,
  AIRPORT_PICKUP_SUMMARY,
  CANCELLATION_SUMMARY,
  CLEANING_SUMMARY,
  EARLY_CHECK_IN_SUMMARY,
  EXTRA_MATTRESS_SUMMARY,
  GOLD_CREST_AIRPORT_SUMMARY,
  HOT_WATER_HEATING_SUMMARY,
  HOUSE_RULES,
  ID_DOCS,
  KITCHEN_KIT_SUMMARY,
  ID_SUMMARY,
  idRuleFor,
  LATE_ARRIVAL_SUMMARY,
  LATE_CHECKOUT_SUMMARY,
  PAY_ON_ARRIVAL_SUMMARY,
  PAYMENT_METHODS_SUMMARY,
  PHOTOS_SUMMARY,
  POWER_BACKUP_SUMMARY,
  RIDE_APPS_SUMMARY,
  SHORT_STAY_SUMMARY,
  STAY_TIMES_SUMMARY,
  TV_SUMMARY,
  VISIT_SUMMARY,
  WIFI_SUMMARY,
} from "./policies";
import { site } from "./site";

export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  {
    q: "Is a nikah nama or marriage certificate required to book an apartment in Lahore?",
    a: "No. Yolu Stay does not require a nikah nama or marriage certificate for any apartment booking in Lahore. We only ask for a valid CNIC or passport at check-in, so married couples, families, and solo guests can book any flat (Gold Crest, Penta Square, Zameen Opal, or Zameen Aurum) with just their ID card.",
  },
  {
    q: "How do I book an apartment in Lahore with Yolu Stay?",
    a: "Booking a Yolu Stay apartment in Lahore is simple. Message us on WhatsApp with your dates and the flat you're interested in (Gold Crest, Penta Square, Zameen Opal, or any of our DHA and Gulberg apartments) and we'll confirm availability and the final price in the same chat. No forms, no account, no booking fee.",
  },
  {
    q: "How much advance do I pay to book an apartment?",
    a: `${ADVANCE_PERCENT}% of your stay, with the remaining ${ADVANCE_PERCENT}% paid at check-in. The advance counts toward the price, so it is not an extra charge. There is no booking fee and no deposit on standard stays.`,
  },
  {
    q: "What is the cancellation policy?",
    a: CANCELLATION_SUMMARY,
  },
  {
    q: "What are the check-in and check-out times?",
    a: `${STAY_TIMES_SUMMARY} This applies to every Yolu Stay apartment.`,
  },
  {
    q: "What documents do I need at check-in?",
    a: `Just one document: ${ID_DOCS}. ${ID_SUMMARY}`,
  },
  {
    q: "Will the apartment look the same as the photos?",
    a: PHOTOS_SUMMARY,
  },
  {
    q: "Is self check-in available at Yolu Stay apartments?",
    a: "Yes. Guests complete a one-time ID verification at reception, and after that the apartment is used privately with no daily check-ins or monitoring. It's a semi self check-in model: quick verification once, then full privacy for the rest of your stay.",
  },
  {
    q: "Are there cameras inside the apartments?",
    a: "No. Yolu Stay apartments in Gold Crest, Penta Square, Zameen Opal, and Zameen Aurum never have cameras installed inside the unit, not in the bedroom, living room, kitchen, or bathroom. This is a standing policy across every building we operate in.",
  },
  {
    q: "Can I stay longer than a few nights?",
    a: "Yes. You can stay as long as the apartment is free, at the normal nightly rate. Just ask us on the same WhatsApp chat.",
  },
  {
    q: "How far is Gold Crest from Lahore airport?",
    a: `${GOLD_CREST_AIRPORT_SUMMARY} It is one of the closest Yolu Stay locations to the airport.`,
  },
  {
    q: "Are Yolu Stay apartments family-friendly?",
    a: "Yes. Families are among our most common guests. Every apartment includes 24/7 reception and security, cots and high chairs are available free on request, and buildings like Gold Crest and Penta Square sit right above a mall for groceries and food without leaving the complex.",
  },
  {
    q: "Is parking included with a Yolu Stay apartment?",
    a: "Yes. Every building (Gold Crest, Penta Square, Zameen Opal, and our Gulberg apartments) includes free double-basement parking for guests.",
  },
  {
    q: "Do you offer airport pickup?",
    a: `No. ${AIRPORT_PICKUP_SUMMARY} Share your arrival time when you book and we will make sure your apartment is ready.`,
  },
  {
    q: "Does the AC keep running during load shedding?",
    a: `Yes. ${POWER_BACKUP_SUMMARY}`,
  },
  {
    q: "Can I see the apartment before I book it?",
    a: VISIT_SUMMARY,
  },
  {
    q: "Can I pay from abroad for my parents' stay in Lahore?",
    a: "Yes, and it's easy. Send the payment by bank transfer from the UK, UAE or anywhere else, and the booking is made in your parents' names. They just show their CNIC at check-in.",
  },
];

export const apartmentsFaqs: Faq[] = [
  {
    q: "Can I get a flat in Lahore without a marriage certificate?",
    a: "Yes. A marriage certificate has never been part of our booking requirements. Whether you're booking a one-bedroom in Gold Crest or a studio in Zameen Opal, all we ask for is a CNIC or passport, the same ID requirement every guest meets.",
  },
  {
    q: "Which area should I stay in: Gold Crest, Penta Square, Zameen Opal, or Gulberg?",
    a: "It depends on your trip. Gold Crest in DHA Phase 4 sits above a mall and close to the airport. Penta Square in DHA Phase 5 is quieter, with its own mall on the ground and second floor. Zameen Opal in Johar Town is our most budget-friendly option. Our Gulberg apartments (Zameen Aurum, Park House, and Indigo) are a few minutes from Main Boulevard and Liberty Market.",
  },
  {
    q: "What's the cheapest apartment option in Lahore with Yolu Stay?",
    a: "Zameen Opal in Johar Town and Park House in Gulberg are our lowest-priced buildings. Zameen Opal starts from PKR 9,500 a night and Park House from PKR 10,000.",
  },
  {
    q: "Is a soft copy of my ID accepted, or does it need to be original?",
    a: `Both, depending on who you are in the group. ${ID_SUMMARY}`,
  },
  {
    q: "Which apartments have a washing machine and a full kitchen?",
    a: `${KITCHEN_KIT_SUMMARY} Every apartment at Gold Crest and Penta Square in DHA also has a full kitchen with a stove and a washing machine. In the other buildings, ask us about a washing machine in the one you like.`,
  },
];

export const contactFaqs: Faq[] = [
  {
    q: "Can a student book a Zameen Opal flat without a guardian?",
    a: "Yes. Any guest 18 or older can book directly with a valid CNIC, no guardian or family member needed, including students booking a Zameen Opal studio or one-bedroom in Johar Town.",
  },
  {
    q: "Can I extend my stay after I arrive?",
    a: "Yes, if the apartment is free for the extra nights. You pay the same nightly rate. Message us on the same WhatsApp chat.",
  },
  {
    q: "Do you ask any extra questions at check-in besides ID?",
    a: "No. A CNIC or passport is the complete requirement for every Yolu Stay apartment booking. There are no follow-up questions about marital status, purpose of stay, or anything else.",
  },
  {
    q: "How can I pay for my booking?",
    a: PAYMENT_METHODS_SUMMARY,
  },
  {
    q: "I don't want to pay before I arrive. Is that possible?",
    a: PAY_ON_ARRIVAL_SUMMARY,
  },
];

/** Building-specific FAQ, keyed by building slug. Only buildings with a
 * confirmed fact get an entry — the rest wait until that fact exists. */
export const buildingFaqs: Record<string, Faq[]> = {
  "gold-crest": [
    {
      q: "Is there a mall or supermarket near the Gold Crest apartments?",
      a: "Yes. The Gold Crest apartments sit directly above Gold Crest Mall in DHA Phase 4, which has a food court, shops, and covered parking, all accessible without leaving the building.",
    },
    {
      q: "Can I cook and do laundry in a Gold Crest apartment?",
      a: "Yes. Every one of our Gold Crest apartments has a full kitchen with a stove, and an automatic washing machine. One LUMS student books a Gold Crest one-bed every so often and told us her routine at checkout: she brings a backpack full of clothes, picks up detergent from Gold Crest Mall downstairs, and gets all her laundry done while she has a quiet night to herself.",
    },
    {
      q: "How far is Gold Crest from LUMS, Gaddafi Stadium and Shaukat Khanum?",
      a: "LUMS is about 4 km away, around 7 minutes by car. Gaddafi Stadium is about 13 minutes and Shaukat Khanum about 15 to 17. Between 4 and 10 PM, add 5 to 10 minutes for traffic, a bit more for the longer trips. If your trip is mostly around Shaukat Khanum, Expo Centre or Emporium, our Zameen Opal apartments in Johar Town are much closer.",
    },
    {
      q: "Is there a gym at Gold Crest?",
      a: "Yes, the building has a gym. It charges a fee, which you pay to the gym directly.",
    },
    {
      q: "I land at Lahore airport late at night. Can I still check in at Gold Crest?",
      a: `Yes. ${GOLD_CREST_AIRPORT_SUMMARY} Guests check in at 2 or 3 AM all the time. Send us your flight time and the apartment will be ready when you walk in.`,
    },
  ],
  "penta-square": [
    {
      q: "Is there a mall near the Penta Square apartments?",
      a: "Yes. Penta Square in DHA Phase 5 has its own mall on the ground and second floor of the same building, with shops and food options a short walk from your apartment door.",
    },
    {
      q: "How far is Penta Square from LUMS and the airport?",
      a: "LUMS is about 4 km away, around 6 minutes by car, which makes Penta Square handy for parents visiting students and for anyone with an exam or conference there. The airport is about 10 km, 11 to 13 minutes, or 15 to 20 between 4 and 10 PM. Gaddafi Stadium is around 14 minutes.",
    },
    {
      q: "Do Penta Square apartments have a kitchen and washing machine?",
      a: "Yes. Every one of our Penta Square apartments comes with a full kitchen, a stove and a washing machine, which makes a week here easy.",
    },
  ],
  "zameen-aurum": [
    {
      q: "What's near the Zameen Aurum apartments in Gulberg?",
      a: "Zameen Aurum sits close to MM Alam Road, one of Lahore's best-known streets for dining, cafes, and shopping in Gulberg.",
    },
    {
      q: "Can I book Zameen Aurum the same morning I land?",
      a: "Often, yes. A mother flying in from the UK with her child landed at 4 AM, and her brother called us at 6 AM needing a one-bed for 22 nights. We showed them two apartments that morning and they moved into the first. After a night she felt it wasn't quite right, so even with three weeks ahead of her we moved her to a nicer, more upscale apartment at no extra cost. Her brother went back to his city, she stayed the full 22 nights with her child, and before flying home she sent us chocolates and sweets from the UK.",
    },
    {
      q: "Can guests use the pool and gym at Zameen Aurum?",
      a: "Yes. Guests staying with us at Zameen Aurum can use both the pool and the gym.",
    },
  ],
  "zameen-opal": [
    {
      q: "Is Zameen Opal good for a family visiting Shaukat Khanum?",
      a: "Yes. Zameen Opal is about a 10 minute drive from Shaukat Khanum. The building has three passenger lifts and a cargo lift, and we keep a wheelchair in the basement. One gentleman from Faisalabad first called us because his wife couldn't walk and the guest houses he'd tried in Johar Town hadn't been kept well. Our caretaker met them with the wheelchair and took them up to the apartment. He now comes back two or three times a month for her checkups, and stays with us every time.",
    },
    {
      q: "Can you house a big group at Zameen Opal?",
      a: "Yes. We once hosted a summit group of about 116 people from the USA, visiting through the University of Lahore, in around 61 apartments at Zameen Opal at the same time. For a wedding family or a team, tell us your numbers and dates and we'll keep you in the same building.",
    },
    {
      q: "What is it actually like to check in at Zameen Opal?",
      a: "One guest asked to see a one-bed before booking. She forgot her ID on the day of the visit, so we spoke to the building and they let her in. She liked it and booked it for her husband's first trip to Pakistan, from France. On check-in day she had planned to come in the evening, but she called at 1 PM from the gate. She sent her ID on WhatsApp, we sorted the entry with reception, and our caretaker carried her bags up. We were almost full that week, so we moved her to our 1BHK Snooker, a nicer one-bed with a snooker table, at the price she had already paid.",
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
    {
      q: "Is there a pool at Park House?",
      a: "Yes. Guests staying with us at Park House can use the pool. There is no gym for guests here.",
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
  buildingSlug?: string;
  pricePkr: number;
}): Faq[] {
  const { name, buildingName, buildingSlug, pricePkr } = input;
  return [
    {
      q: `What do I need to check in to ${name}?`,
      a: `A CNIC or passport, nothing else. ${idRuleFor(buildingSlug)} ${STAY_TIMES_SUMMARY} Verification happens once at reception, registered through Hotel Eye as Punjab law requires, and after that ${name} is yours privately for the stay.`,
    },
    {
      q: `Is a deposit required for ${name}?`,
      a: `No, not for a standard booking. For events or larger groups we may ask for a refundable amount, and we'll say so before you confirm.`,
    },
    {
      q: `Can I book ${name} for just one night?`,
      a: `Yes, one night is the minimum stay, at PKR ${pricePkr.toLocaleString()}. The same booking process applies whether it's one night or a month.`,
    },
    {
      q: `Can I extend my stay at ${name}?`,
      a: `Yes, if it is free for the extra nights, at the same nightly rate. ${buildingName} bookings are extended on the same WhatsApp chat.`,
    },
    {
      q: `Are there cameras inside ${name}?`,
      a: `No. No Yolu apartment has a camera installed inside it, as a standing policy across every building we operate in.`,
    },
    {
      q: `Does the AC work in ${name} when the power goes?`,
      a: `Yes. ${buildingName} has a large backup generator that runs the whole apartment, AC included. It takes about 30 seconds to a minute to start after a power cut.`,
    },
    {
      q: `How much advance do I pay for ${name}, and can I cancel?`,
      a: `A ${ADVANCE_PERCENT}% advance confirms ${name}, and the remaining ${ADVANCE_PERCENT}% is paid at check-in. ${CANCELLATION_SUMMARY}`,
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
    a: "One open room with the bed, seating and kitchenette together, rather than a separate bedroom. Each listing states its own floor size, so check that rather than assuming, since studios vary from around 400 to 750 sq ft across the buildings we have apartments in.",
  },
  {
    q: "How many people can stay in a studio apartment?",
    a: "Up to three in every studio. For anything past a couple of nights, a one-bedroom gives you a door between the bed and everything else, which is worth the price difference.",
  },
  {
    q: "Do studio apartments have a full kitchen?",
    a: `Most have a kitchenette built into the same room rather than a separate full kitchen. ${KITCHEN_KIT_SUMMARY}`,
  },
  {
    q: "Which buildings have studio apartments?",
    a: "Zameen Opal in Johar Town and Park House in Gulberg both have several. In and around DHA there is one each at Gold Crest, Penta Square and Defence View Apartments (DVA). Message us for the current list.",
  },
  {
    q: "What's the cheapest studio apartment in Lahore with Yolu Stay?",
    a: "Studios at Zameen Opal start from PKR 9,500 a night, the lowest price on the site. Park House studios start from PKR 10,000.",
  },
  {
    q: "Will a studio be warm enough in a Lahore winter?",
    a: `Yes. ${HOT_WATER_HEATING_SUMMARY}`,
  },
];

export const oneBedroomApartmentsFaqs: Faq[] = [
  {
    q: "What's the difference between a studio and a one-bedroom apartment?",
    a: "A one-bedroom has a separate bedroom with a door, closed off from the living area. A studio is one open room. For a stay longer than a couple of nights, the door is worth the price difference.",
  },
  {
    q: "How many guests does a one-bedroom apartment sleep?",
    a: "Up to three, or up to four in the one-bedrooms that have two bathrooms. Check the individual listing for the exact guest limit.",
  },
  {
    q: "Which area has the most one-bedroom apartments?",
    a: "Zameen Opal in Johar Town and Gold Crest in DHA Phase 4 both carry deep one-bedroom inventory. This is our single largest category by unit count.",
  },
  {
    q: "Can I book a one-bedroom apartment for just one night?",
    a: "Yes. One night is the standard minimum across every listing, and shorter stays of a few hours are possible when an apartment is free.",
  },
  {
    q: "Is parking included with a one-bedroom apartment?",
    a: "Yes, free double-basement parking at every building.",
  },
  {
    q: "Is the internet good enough for work calls?",
    a: `Yes. ${WIFI_SUMMARY} If the power goes, the generator brings everything back within a minute.`,
  },
];

export const twoAndThreeBedroomApartmentsFaqs: Faq[] = [
  {
    q: "How many people can a 2 or 3-bedroom apartment sleep?",
    a: "Two-bedrooms sleep up to 7 and three-bedrooms up to 9. Check the individual listing for the exact guest limit.",
  },
  {
    q: "Are 2 and 3-bedroom apartments good for families or groups?",
    a: "Yes, this is the category most families and travelling groups book. A full kitchen and a separate living room are standard at this size, not an upgrade.",
  },
  {
    q: "Is a 2-bedroom apartment cheaper than booking two separate units?",
    a: "Usually, and it keeps everyone under one roof rather than split across floors. Message us with your group size and we'll compare both options.",
  },
  {
    q: "Which buildings have 2 or 3-bedroom apartments?",
    a: "Gold Crest, Penta Square, and Zameen Opal all carry larger units. Availability shifts, so message us for the current list.",
  },
  {
    q: "Do larger apartments come with more parking?",
    a: "Parking is free and included at every building regardless of unit size, typically one space per booking. Ask us if your group needs more than one car.",
  },
  {
    q: "Can I get an extra mattress for more people?",
    a: EXTRA_MATTRESS_SUMMARY,
  },
  {
    q: "We're coming for a wedding. Can you put the whole family in one building?",
    a: "Yes, as long as we have the apartments free on your dates. We once hosted a group of about 116 people in around 61 apartments at Zameen Opal at the same time. Send us your numbers and dates early, especially for December weddings.",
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
    a: "Yes. One night is the standard minimum on every Yolu apartment. There's no lease and no agent to go through. Message us your one date and we'll confirm it in the same chat.",
  },
  {
    q: "Can I book an apartment for just a few hours?",
    a: SHORT_STAY_SUMMARY,
  },
  {
    q: "Is a security deposit required for a nightly booking?",
    a: "No. Standard nightly bookings carry no deposit. For events or larger groups we may ask for a refundable amount, and we'll say so before you confirm, never after.",
  },
  {
    q: "What's the cheapest nightly rate in Lahore with Yolu Stay?",
    a: "Zameen Opal in Johar Town starts from PKR 9,500 a night, our lowest price, and Park House in Gulberg starts from PKR 10,000. Gold Crest and Penta Square run higher, depending on unit size.",
  },
  {
    q: "Do I need to sign a lease for a one-night or few-night stay?",
    a: "No lease, no paperwork beyond ID. A CNIC or passport at check-in is the only document required, whether you're staying one night or thirty.",
  },
  {
    q: "Can I extend a nightly booking once I've already checked in?",
    a: "Yes, subject to availability. Message us on the same WhatsApp thread and we'll confirm if the unit is free for extra nights.",
  },
  {
    q: "What if I end up staying longer than planned?",
    a: "Just tell us on the same WhatsApp chat. If the apartment is free, you stay on at the same nightly rate.",
  },
  {
    q: "How is a nightly apartment booking different from renting through an agent?",
    a: "No agent and no finder's fee. You message us directly, we confirm the exact unit and price in the same chat, and check-in is one ID verification at reception. You can still see the apartment first on a weekday if you'd like to.",
  },
  {
    q: "My flight lands in the middle of the night. Can I book for that night?",
    a: LATE_ARRIVAL_SUMMARY,
  },
  {
    q: "Can I check in before 1 PM?",
    a: EARLY_CHECK_IN_SUMMARY,
  },
  {
    q: "Can I check out late on my last day?",
    a: LATE_CHECKOUT_SUMMARY,
  },
];

/*
 * The area pages.
 *
 * Every answer restates a fact the site already publishes elsewhere (the
 * building pages, the homepage FAQ, the contact FAQ), phrased for the area or
 * stay length. Nothing here is new information.
 */
export const dhaApartmentsFaqs: Faq[] = [
  {
    q: "Which DHA phases do you have apartments in?",
    a: "Two. Gold Crest is in DHA Phase 4, with the apartments on floors five to fourteen above Gold Crest Mall. Penta Square is in DHA Phase 5, on the upper residential floors of the main tower beside Penta Square Mall.",
  },
  {
    q: "Are the DHA apartments inside a mall?",
    a: "Both buildings have a mall attached. Gold Crest Mall sits directly below the Gold Crest apartments, and Penta Square has its mall in the same complex, so food, groceries and shops do not involve going outside.",
  },
  {
    q: "Is parking free at the DHA apartments?",
    a: "Yes. Gold Crest and Penta Square both include free covered basement parking for guests.",
  },
  {
    q: "Gold Crest or Penta Square: which DHA building should I choose?",
    a: "Gold Crest is the busier of the two, with the mall right below. Penta Square is quieter, with the apartments on the upper residential floors away from the mall traffic. Our guide to choosing between them goes through it in detail.",
  },
  {
    q: "Do the DHA apartments have a washing machine?",
    a: "Yes. Every one of our apartments at Gold Crest and Penta Square has a washing machine, along with a full kitchen and stove.",
  },
  {
    q: "Are your DHA apartments close to LUMS?",
    a: "Yes. Both buildings are about 4 km from LUMS, roughly 6 to 7 minutes by car, or 10 to 15 in the evening rush between 4 and 10 PM.",
  },
  {
    q: "Is DHA a good choice if I arrive on a late night flight?",
    a: `Yes. ${GOLD_CREST_AIRPORT_SUMMARY} Guests check in at 2 or 3 AM all the time. Tell us your flight time and your Careem or inDrive can drive straight into the building parking.`,
  },
];

export const gulbergApartmentsFaqs: Faq[] = [
  {
    q: "Which buildings do you have apartments in, in Gulberg?",
    a: "Park House, Indigo and Zameen Aurum. All three are a few minutes from Main Boulevard and Liberty Market.",
  },
  {
    q: "Which Gulberg apartments are close to MM Alam Road?",
    a: "Zameen Aurum and Park House both sit near MM Alam Road, one of Lahore's best-known streets for restaurants, cafes and shopping.",
  },
  {
    q: "Is there a cheaper option in Gulberg?",
    a: "Park House is our lowest-priced building in Gulberg. It was built as studios and one-bedrooms only, so the apartments are compact by design and priced to match.",
  },
  {
    q: "Is Indigo a hotel or an apartment building?",
    a: "Indigo Heights operates as a hotel and suites building, with lifts, round-the-clock security and basement parking. You book directly with us, the same way as any other Yolu Stay apartment.",
  },
  {
    q: "What if I don't like the apartment after I move in?",
    a: "Tell us and we'll try to move you, if another apartment is free. Moving to a more upscale one usually costs a bit more per night. A guest from the UK staying 22 nights at Zameen Aurum told us after her first night that the apartment didn't feel right, and we moved her to a nicer one the next day without charging her anything extra.",
  },
  {
    q: "Which Gulberg apartments have a pool or gym?",
    a: "At Zameen Aurum you can use both the pool and the gym. At Park House you can use the pool.",
  },
  {
    q: "I'm in Gulberg for work. Will the Wi-Fi hold up?",
    a: `Yes. ${WIFI_SUMMARY} When there's load shedding, the building generator brings the internet and AC back within a minute.`,
  },
];

export const joharTownApartmentsFaqs: Faq[] = [
  {
    q: "Where are your Johar Town apartments?",
    a: "In Zameen Opal, Johar Town, handy for the Expo Centre, Emporium Mall, and the hospitals and offices along Khayaban-e-Firdousi.",
  },
  {
    q: "Is Johar Town cheaper than DHA or Gulberg?",
    a: "Yes, at the entry level. Zameen Opal starts from PKR 9,500 a night, just below our lowest price in Gulberg (PKR 10,000) and below where our DHA towers start.",
  },
  {
    q: "Can a student book an apartment in Johar Town without a guardian?",
    a: "Yes. Any guest 18 or older can book directly with a valid CNIC. No guardian or family member is needed.",
  },
  {
    q: "Is Yolu Stay part of Zameen.com?",
    a: "No. We independently manage and rent apartments inside Zameen Opal. We are not Zameen.com and are not affiliated with Zameen.com or the building's developer.",
  },
  {
    q: "How far are your Johar Town apartments from Shaukat Khanum?",
    a: "Zameen Opal is about a 10 minute drive from Shaukat Khanum. If someone in your family uses a wheelchair or can't manage stairs, tell us when you book. We keep a wheelchair in the building, there are three passenger lifts and a cargo lift, and our caretaker will help you get upstairs.",
  },
  {
    q: "Can I see a Johar Town apartment before I book?",
    a: "Yes, on weekdays between about 11 AM and 3 PM, when apartments are between guests. We show you whichever one is free that day. Sometimes we ask for a refundable amount to hold the visit, and it goes toward your rent if you stay.",
  },
  {
    q: "Can a large group stay together in Johar Town?",
    a: "Yes. We once hosted a University of Lahore summit group of about 116 people from the USA in around 61 apartments there at the same time.",
  },
];


/**
 * /faq, grouped by what the guest is trying to settle. Worded for this page
 * rather than copied from the others, and rendered with a single FAQPage
 * schema across all the groups.
 */
export const faqPageGroups: { title: string; faqs: Faq[] }[] = [
  {
    title: "Prices and quick booking",
    faqs: [
      {
        q: "How much is a furnished apartment per day in Lahore?",
        a: "Furnished apartments in Lahore start from PKR 9,500 a night with Yolu Stay. At Gold Crest in DHA Phase 4, a studio is PKR 12,000 to 14,000, a one-bedroom is PKR 14,999 to 18,500, a two-bedroom is PKR 22,500 to 25,500 and a three-bedroom is PKR 27,000 to 28,500. The price is for the whole apartment, not per person.",
      },
      {
        q: "Are the prices on the website final?",
        a: "Almost. The price on each apartment page is very close to what you pay on a weekday. Weekends can be a little higher, and so can New Year and Eid. High-end and luxury apartments cost more than our standard ones. We confirm the exact price for your dates before you pay anything.",
      },
      {
        q: "Can I book an apartment for the same day?",
        a: `Yes, if an apartment is free. For a same day or urgent booking, call us on ${site.phoneDisplay} and tell us your dates. We'll quickly show you what is available and you can book it.`,
      },
      {
        q: "How quickly do you reply on WhatsApp?",
        a: `Our team is available 24 hours a day, and we usually reply within 5 minutes to 1 hour. If you need a faster answer, call us on ${site.phoneDisplay}.`,
      },
    ],
  },
  {
    title: "Booking and payment",
    faqs: [
      {
        q: "When do I pay, and how much?",
        a: `You pay a ${ADVANCE_PERCENT}% advance to confirm the booking, and the remaining ${ADVANCE_PERCENT}% at check-in.`,
      },
      {
        q: "Can I book for just a few hours?",
        a: SHORT_STAY_SUMMARY,
      },
      {
        q: "Is the advance the same as a security deposit?",
        a: "No. The advance is part of your stay price. A deposit is a separate amount held against damage, and standard stays do not carry one. For events or larger groups we may ask for a refundable amount, and we tell you before you confirm.",
      },
      {
        q: "Do I need to create an account or fill in a form?",
        a: "No. You book by sending us a WhatsApp message or calling us. There is no account, no form and no booking fee.",
      },
      {
        q: "Which payment methods do you accept?",
        a: PAYMENT_METHODS_SUMMARY,
      },
      {
        q: "Can I pay the full amount when I arrive?",
        a: PAY_ON_ARRIVAL_SUMMARY,
      },
      {
        q: "Can family abroad pay for someone staying in Lahore?",
        a: "Yes. A son or daughter in the UK, UAE, Saudi Arabia or anywhere else can pay by bank transfer, and the guest only needs their own CNIC at check-in.",
      },
      {
        q: "What is the shortest stay I can book?",
        a: "One night. The same process applies whatever the length of your stay.",
      },
      {
        q: "Is Yolu Stay a hotel?",
        a: "No. Yolu Stay is a home-grown short-term rental platform, started in Lahore. You get a whole private apartment rather than a hotel room, and you book directly with us.",
      },
    ],
  },
  {
    title: "Cancellation and refunds",
    faqs: [
      {
        q: "How do refunds work if I cancel?",
        a: CANCELLATION_SUMMARY,
      },
      {
        q: "What if I cancel on the day of arrival, before I check in?",
        a: "That is less than 24 hours before check-in, so you get a 50% refund.",
      },
      {
        q: "Can I get money back if I leave early?",
        a: "No. Refunds stop once you have checked in.",
      },
      {
        q: "How do I cancel a booking?",
        a: "Tell us in the same WhatsApp chat you booked in. The earlier you let us know, the more of your payment comes back.",
      },
    ],
  },
  {
    title: "ID and check-in",
    faqs: [
      {
        q: "What time can I arrive, and when do I need to leave?",
        a: `You can check in after 1 PM on your arrival day, and you need to check out before 11:59 AM on your last day.`,
      },
      {
        q: "Which ID do you need from me?",
        a: `${ID_DOCS.charAt(0).toUpperCase()}${ID_DOCS.slice(1)}. ${ID_SUMMARY}`,
      },
      {
        q: "Why do you ask for my ID at all?",
        a: "Punjab law requires guest registration, which is done through Hotel Eye, the Punjab Police guest registration system. It happens once, at reception.",
      },
      {
        q: "Will anyone check on me during my stay?",
        a: "No. After the one ID check at reception, the apartment is yours privately with no daily check-ins.",
      },
    ],
  },
  {
    title: "Arriving and leaving",
    faqs: [
      { q: "Can I check in at 2 or 3 AM?", a: LATE_ARRIVAL_SUMMARY },
      { q: "Can I arrive before 1 PM?", a: EARLY_CHECK_IN_SUMMARY },
      { q: "Can I leave my bags at reception until check-in?", a: "Not for free. If you'd like to get in before 1 PM, book an early check-in and the apartment is yours from then." },
      { q: "Is late checkout possible?", a: LATE_CHECKOUT_SUMMARY },
      { q: "Can I visit the apartment before booking?", a: VISIT_SUMMARY },
      { q: "Will my Careem or inDrive be allowed into the building?", a: RIDE_APPS_SUMMARY },
    ],
  },
  {
    title: "Inside the apartment",
    faqs: [
      { q: "Will the apartment look the same as the photos?", a: PHOTOS_SUMMARY },
      { q: "What happens when there's load shedding?", a: POWER_BACKUP_SUMMARY },
      { q: "How fast is the Wi-Fi?", a: WIFI_SUMMARY },
      { q: "Is there hot water and heating?", a: HOT_WATER_HEATING_SUMMARY },
      { q: "Can I cook and wash clothes?", a: `${KITCHEN_KIT_SUMMARY} Every apartment at Gold Crest and Penta Square also has a full kitchen, a stove and a washing machine. For other buildings, ask us about a washing machine.` },
      { q: "Does the TV have Netflix?", a: TV_SUMMARY },
      { q: "Do you clean during the stay?", a: CLEANING_SUMMARY },
      { q: "We're a bigger group. Can we get extra mattresses?", a: EXTRA_MATTRESS_SUMMARY },
      { q: "Is there a pool or gym?", a: "In some buildings. Zameen Aurum has a pool and gym guests can use, Park House has a pool, and Gold Crest has a gym with a fee. For the rest, ask us." },
    ],
  },
  {
    title: "Couples, families and privacy",
    faqs: [
      {
        q: "Do couples need to show a nikah nama?",
        a: "No. We never ask for a nikah nama or marriage certificate, and we do not ask about marital status. Each stay needs only a CNIC or passport.",
      },
      {
        q: "Can a woman travelling alone book an apartment?",
        a: "Yes. Any guest aged 18 or older can book directly with a valid CNIC or passport, with no guardian needed. Every building has security around the clock, with both male and female guards, so women stay with us on their own all the time.",
      },
      {
        q: "Is there a camera anywhere inside the apartment?",
        a: "Never. There are no cameras in the bedroom, living room, kitchen or bathroom of any Yolu Stay apartment. Building cameras are limited to shared areas.",
      },
      {
        q: "What do you provide for young children?",
        a: "Cots and high chairs are free on request. Tell us when you book.",
      },
    ],
  },
  {
    title: "House rules",
    faqs: [
      { q: "Can I have visitors in the apartment?", a: HOUSE_RULES.visitors },
      { q: "Are parties allowed?", a: `${HOUSE_RULES.parties} For events we may ask for a refundable amount, and we tell you before you confirm.` },
      { q: "Can I smoke in the apartment?", a: HOUSE_RULES.smoking },
      { q: "Can I bring my cat or dog?", a: HOUSE_RULES.pets },
    ],
  },
  {
    title: "Longer stays",
    faqs: [
      {
        q: "Is there a limit on how long I can stay?",
        a: "Yes. You can stay as long as the apartment is free, at the normal nightly rate. Just ask us on the same WhatsApp chat.",
      },
    ],
  },
  {
    title: "Areas, buildings and getting here",
    faqs: [
      {
        q: "Which part of Lahore should I choose?",
        a: "DHA suits guests who want a mall in the building, with Gold Crest closest to the airport. Gulberg puts you near Main Boulevard and Liberty Market. Johar Town suits Expo Centre visits, Emporium Mall and the hospitals along Khayaban-e-Firdousi.",
      },
      {
        q: "Will you pick me up from the airport?",
        a: `No. ${AIRPORT_PICKUP_SUMMARY} ${GOLD_CREST_AIRPORT_SUMMARY}`,
      },
      {
        q: "Is parking free?",
        a: "Yes. Parking in the building basement is free for guests, typically one space per booking.",
      },
      {
        q: "Do you own or run these towers?",
        a: "No. We manage our own private apartments inside these towers. We are independent and are not affiliated with any building's developer.",
      },
      {
        q: "Do you rent cars or provide private security?",
        a: "No. Yolu Stay only rents apartments. The towers have their own 24/7 reception and security for residents and guests.",
      },
    ],
  },
  {
    title: "Choosing the right apartment",
    faqs: [
      {
        q: "What is included in the apartment?",
        a: "Every apartment is fully furnished, with a lounge, inverter AC, fresh towels and hot and cold water. The kitchen has basic crockery and a stove or hot plate, so you can make chai or coffee and cook a meal. The full list of what you get is on each apartment's page.",
      },
      {
        q: "Is the apartment cleaned before I arrive?",
        a: "Yes. Professional cleaners clean every apartment before you arrive. You'll find fresh towels, soap, tissues and the basic bathroom items ready.",
      },
      {
        q: "Is Goldcrest the same as Gold Crest Mall and Residency?",
        a: "Yes. Goldcrest, Gold Crest, Gold Crest Mall and Gold Crest Mall and Residency are all the same building in DHA Phase 4, Lahore. The shopping mall is on the lower floors and the apartments are above it.",
      },
      {
        q: "Which area is best for a friends' trip to Lahore?",
        a: "Gulberg and DHA are our top picks. In Gulberg, look at Park House, Indigo and Zameen Aurum. In and around DHA, look at Gold Crest and Defence View Apartments (DVA). If you're coming by motorway, Zameen Opal in Johar Town is the easiest, because it is close to the motorway and Thokar Niaz Baig.",
      },
      {
        q: "Do you have luxury apartments for executives and VIP guests?",
        a: "Yes. We have high-end apartments for executives and VIP guests, including some with a private snooker table and one with a massage chair. Our team is there to help 24 hours a day during your stay.",
      },
    ],
  },
  {
    title: "Who can stay with us",
    faqs: [
      {
        q: "Can foreigners book an apartment with Yolu Stay?",
        a: "Yes. Foreign guests are welcome in every apartment we rent and check in with their original passport. Every building has 24 hour security, with simple checks at the entrance that don't get in your way.",
      },
      {
        q: "Is it safe for foreigners to stay in Lahore?",
        a: "Yes, foreign guests stay with us comfortably. Our apartments are in well-known residential and commercial areas of Lahore, with shops and restaurants close by, and every building has security 24 hours a day.",
      },
      {
        q: "Can I book an apartment for a group of friends?",
        a: "Yes. Friends, cousins, colleagues and business partners can all book with us. A two-bedroom sleeps up to 7 and a three-bedroom sleeps up to 9. At Zameen Opal and Zameen Aurum, every friend needs to bring their original ID. All we ask is that you look after the apartment like your own home.",
      },
      {
        q: "Why do overseas Pakistanis choose an apartment over a hotel?",
        a: "Space, mostly. A hotel gives you one room. An apartment gives you a bedroom, a TV lounge and a kitchen, which makes a real difference when you're home for several days. Bigger families can often book a two or three-bedroom apartment for about the price of one hotel room.",
      },
      {
        q: "Do you work with companies for corporate stays?",
        a: "Yes. We work with companies and host their teams. Corporate bookings get their own price, and if you need several apartments or a longer stay, we'll give you a good discount. Send us your dates and the number of people.",
      },
    ],
  },
];
