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

export const HOUSE_RULES = {
  visitors: "Visitors are allowed at all our apartments.",
  parties: "Some apartments allow parties, so tell us your plans before you book.",
  smoking: "Most apartments allow smoking. Ask us about the one you want.",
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
  "Gold Crest in DHA Phase 4 is 15 minutes at most from Allama Iqbal International Airport.";
