/**
 * Single source of truth for business details.
 * Change the WhatsApp number here and every CTA on the site updates.
 */
export const site = {
  name: "Yolu Stay",
  tagline: "Luxury apartments in Lahore, booked on WhatsApp",
  description:
    "Serviced apartments for nightly and monthly stays in DHA Lahore's premium towers — Penta Square, Gold Crest, Opus, Goldberg and Aurum. Plus chauffeured cars and private security.",
  city: "Lahore, Pakistan",

  /** Digits only, full international format, no + or spaces. */
  whatsapp: "923000000000",
  whatsappDisplay: "+92 300 000 0000",

  email: "hello@yolu.pk",
  address: "DHA Phase 5, Lahore, Punjab, Pakistan",

  /** Used for canonical URLs and Open Graph. */
  url: "https://yolustay.com",

  socials: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
  },
} as const;

/** Build a wa.me deep link with a pre-filled message. */
export function waLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
