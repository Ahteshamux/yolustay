/**
 * The booking terms, in one place. Confirmed by the owner, 6 Nov 2026.
 *
 * Every page that states a term reads it from here, so the home page, the FAQ,
 * the apartment pages and /llms.txt cannot drift apart. A contradiction is what
 * makes a guest hesitate and an AI assistant stop repeating a fact.
 */

export const CHECK_IN_TIME = "after 1 PM";
export const CHECK_OUT_TIME = "before 11:59 AM";

export const STAY_TIMES_SUMMARY = `Check-in is ${CHECK_IN_TIME} and check-out is ${CHECK_OUT_TIME}.`;

/**
 * ID at check-in, owner 1 Dec 2026. Everywhere: the guest checking in shows an
 * original, the rest of the group can show photos or copies. Zameen Opal and
 * Zameen Aurum ask a group of friends for every guest's original; families
 * with children or parents can still use copies there.
 */
export const ID_STRICT_BUILDING_SLUGS = ["zameen-opal", "zameen-aurum"] as const;

export const ID_DOCS = "a CNIC for Pakistani guests or a passport for foreign guests";

export const ID_BASE_RULE =
  "The guest checking in shows the original, and everyone else in the group can show a clear photo or copy.";

export const ID_STRICT_RULE =
  "At Zameen Opal and Zameen Aurum, a group of friends needs every guest's original ID. Families with children or parents can use photos or copies there too.";

export const ID_SUMMARY = `${ID_BASE_RULE} ${ID_STRICT_RULE}`;

/** Owner, 15 Dec 2026. Not a marriage-certificate check: the CNIC itself carries the name. */
export const AURUM_COUPLE_ID_RULE =
  "For a married couple at Zameen Aurum, both original IDs are best, but a copy of the wife's CNIC is fine if it shows her husband's name.";

export function idRuleFor(buildingSlug?: string): string {
  const strict = (ID_STRICT_BUILDING_SLUGS as readonly string[]).includes(buildingSlug ?? "");
  if (buildingSlug === "zameen-aurum") return `${ID_SUMMARY} ${AURUM_COUPLE_ID_RULE}`;
  return strict ? ID_SUMMARY : ID_BASE_RULE;
}

export const PHOTOS_SUMMARY =
  "Yes. Every apartment looks the way it does in its photos. A small detail can differ now and then, and many guests find the apartment looks even better in person.";

/** Owner 1 Dec 2026: 2 to 4 hour stays on request, 10 to 20% off the night, by day. */
export const SHORT_STAY_SUMMARY =
  "Yes, you can book for a few hours, such as 2, 3 or 4 hours, if an apartment is free. Message us with the time you need. A short stay usually costs 10 to 20% less than the nightly price, depending on the day.";

export const HOUSE_RULES = {
  visitors: "Visitors are allowed at all our apartments.",
  parties: "Some apartments allow parties, so tell us your plans before you book.",
  smoking: "Most apartments allow smoking. Ask us about the one you want.",
  pets: "Well behaved, trained cats and dogs are welcome in every building and every apartment. Any damage a pet causes is paid by the guest.",
} as const;

export const ADVANCE_PERCENT = 50;

export const ADVANCE_SUMMARY = `A ${ADVANCE_PERCENT}% advance confirms your booking, and the remaining ${ADVANCE_PERCENT}% is paid at check-in. The advance is part of your stay price, not an extra charge.`;

export const cancellationTiers = [
  {
    when: "24 hours or more before check-in",
    refund: "100% refund",
    detail: "You get back everything you have paid.",
  },
  {
    when: "Less than 24 hours before check-in",
    refund: "50% refund",
    detail: "You get back half of what you have paid.",
  },
  {
    when: "After check-in",
    refund: "No refund",
    detail: "Once you have checked in, the booking can no longer be refunded.",
  },
] as const;

export const CANCELLATION_SUMMARY =
  "Cancel 24 hours or more before check-in for a 100% refund, or less than 24 hours before check-in for a 50% refund. There is no refund after check-in.";

export const AIRPORT_PICKUP_SUMMARY =
  "We do not offer airport pickup, so you would arrange your own ride to the building.";

export const GOLD_CREST_AIRPORT_SUMMARY =
  "Gold Crest in DHA Phase 4 is about 9 km from Allama Iqbal International Airport: 10 to 12 minutes by car, or 15 to 20 in evening traffic between 4 and 10 PM.";

/*
 * Stay details confirmed by the owner, 29 Nov 2026 (~/Desktop/Yolu Assets/research/owner-answers-2026-11-29.md).
 * Anything priced by availability (early check-in, late checkout, a late-arrival
 * discount, the visit amount, extra mattresses) is described here without a
 * figure on purpose: the owner quotes it on WhatsApp case by case.
 */

export const POWER_BACKUP_SUMMARY =
  "Every building has a large backup generator that runs the whole apartment, AC included. When the power goes, it takes about 30 seconds to a minute to start, and then everything is back on.";

export const WIFI_SUMMARY =
  "Every building has fiber internet from providers like Nayatel, StormFiber or PTCL. The slowest connection we have is 30 Mbps, and some apartments have 100 Mbps. Each apartment has its own private Wi-Fi, not shared with the building.";

export const TV_SUMMARY =
  "Yes. The TV in every apartment has Netflix and YouTube ready to use.";

export const KITCHEN_KIT_SUMMARY =
  "Every apartment has a fridge, an oven, a hot plate and an electric kettle, with plates, cutlery, glasses and cups.";

export const LATE_ARRIVAL_SUMMARY =
  "Yes, guests check in at 2 or 3 AM all the time. Send us your flight time when you book and the apartment will be ready. Friday and Saturday nights are our busiest, so on a weekend tell us early.";

export const EARLY_CHECK_IN_SUMMARY =
  "Yes, early check-in is possible for a part-night charge. The amount depends on how busy we are that day, so send us your arrival time and we'll give you the price.";

export const LATE_CHECKOUT_SUMMARY =
  "Usually, but ask us first, because it depends on when the next guest arrives. Half an hour or an hour extra is normally free. Until 3 or 4 PM is half a night's price, and after 4 PM it counts as a full night. On Fridays and Saturdays it's harder to give.";

export const VISIT_SUMMARY =
  "Yes, on weekdays. Visits usually happen between 11 AM and 3 PM, when apartments are between guests, and we show you whichever one is free that day. Weekends are fully booked, so visits are hard then unless you're planning a longer stay. Sometimes we ask for a refundable amount to hold the visit. If you stay, it goes toward your rent. If the apartment isn't right for you, all of it comes back.";

export const PAYMENT_METHODS_SUMMARY =
  "Bank transfer, JazzCash, Easypaisa, or a Visa or Mastercard card. For a card we send you an invoice with a secure payment link. The second half can be paid in cash or by transfer when you check in.";

export const PAY_ON_ARRIVAL_SUMMARY =
  "On weekdays, yes. If you'd rather see the apartment before paying anything, tell us when you book. We let reception know and you pay the full amount when you get there, in cash or by transfer. On Fridays and Saturdays the 50% advance is needed to hold the apartment.";

export const CLEANING_SUMMARY =
  "Yes, once a day for free whenever you ask: cleaning, fresh towels and clean bed sheets. A second cleaning on the same day has a small charge.";

export const HOT_WATER_HEATING_SUMMARY =
  "Every apartment has a geyser for hot water and a heater for winter.";

export const RIDE_APPS_SUMMARY =
  "Careem, Uber and inDrive cars can drive into the building's parking, so you're dropped off and picked up inside, not out on the road. If you bring your own car, parking is free and included in your stay.";

export const EXTRA_MATTRESS_SUMMARY =
  "Usually, yes. We can add one or two extra mattresses in a two or three bedroom apartment. Sometimes it's free and sometimes there's a small charge, and weekends get busy, so tell us your group size when you book.";
