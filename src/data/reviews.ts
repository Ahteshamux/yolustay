/**
 * Real five-star reviews from the Yolu Stay Google Business Profile, copied
 * word for word on 6 Nov 2026. Never edit the wording or add a review that is
 * not on the profile.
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
    name: "Tuba A.",
    text: "I had a really good experience with Yolustay. The apartment was clean, comfortable, and just as expected. The overall stay was smooth, and the booking process was easy. Everything was well managed, and I felt comfortable throughout my stay. Definitely a good option if you're looking for a peaceful and hassle-free stay in Lahore. Would recommend!",
  },
  {
    name: "Sana H.",
    text: "Had a lovely stay at Yolustay! The apartment was nice, clean, and had everything I needed for a comfortable visit. The environment was peaceful, and the overall experience was smooth from check-in to check-out. Really appreciated the good arrangements and hospitality. Would definitely consider staying here again!",
  },
];
