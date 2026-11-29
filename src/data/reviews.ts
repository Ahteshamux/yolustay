/**
 * Real five-star reviews from the Yolu Stay Google Business Profile, copied
 * word for word on 6 Nov 2026. Never edit the wording or add a review that is
 * not on the profile. Tuba A. swapped for Mehak N. (same profile) on 30 Nov 2026,
 * at the owner's request.
 *
 * Shown as visible text only. No Review or AggregateRating schema: Google does
 * not show review stars for a business's reviews of itself on its own site.
 */

export type GuestReview = {
  name: string;
  text: string;
  stayedAt?: string;
};

export const guestReviews: GuestReview[] = [
  {
    name: "Awon R.",
    stayedAt: "Gold Crest, DHA Phase 4",
    text: "I stayed last night in gold crest DHA phase 4 apartment from Yolustay, especially there customer care is really impressive they respond me for my every question and apartment was Neat and clean room, Highly recommended! 5/5",
  },
  {
    name: "Mehak N.",
    stayedAt: "Penta Square, DHA Phase 5",
    text: "my guest was coming from abroad, so i booked an apartment from yolustay, they offered me an apartment in pentasquare dha phase V, i was so concerned about the clean environment and hygiene, i personally visited the apartment before my guest stay, so apartment was completely met my expectation and my guest was so happy, they love the place and the vibe, i\u2019m very thankful to yolustay to manage this property for me",
  },
  {
    name: "Sana H.",
    text: "Had a lovely stay at Yolustay! The apartment was nice, clean, and had everything I needed for a comfortable visit. The environment was peaceful, and the overall experience was smooth from check-in to check-out. Really appreciated the good arrangements and hospitality. Would definitely consider staying here again!",
  },
];
