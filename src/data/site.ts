/**
 * Single source of truth for business details.
 * Change the WhatsApp number here and every CTA on the site updates.
 */
export const site = {
  name: "Yolu Stay",
  tagline: "Luxury apartments in Lahore, booked on WhatsApp",
  description:
    "Serviced apartments for nightly and monthly stays across DHA, Gulberg and Johar Town, Lahore — Gold Crest, Penta Square, Zameen Opal and more. Plus chauffeured cars and private security.",
  city: "Lahore, Pakistan",

  /** Digits only, full international format, no + or spaces. */
  whatsapp: "923023142826",
  whatsappDisplay: "+92 302 314 2826",

  /**
   * The number every "Call now" button dials. The same line as WhatsApp
   * today, but kept as its own field so a dedicated booking line can be
   * swapped in without touching the WhatsApp links.
   */
  phone: "+923023142826",

  email: "hello@yolu.pk",
  address: "DHA Phase 5, Lahore, Punjab, Pakistan",

  /** Used for canonical URLs and Open Graph. */
  url: "https://yolustay.com",

  socials: {
    instagram: "https://www.instagram.com/yolustay/",
    facebook: "https://www.facebook.com/profile.php?id=61567618155173",
  },
} as const;

/** Build a wa.me deep link with a pre-filled message. */
export function waLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
