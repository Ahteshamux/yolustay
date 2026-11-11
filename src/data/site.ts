/**
 * Single source of truth for business details.
 * Change the WhatsApp number here and every CTA on the site updates.
 */
export const site = {
  name: "Yolu Stay",
  tagline: "Luxury apartments in Lahore, booked on WhatsApp",
  description:
    "Serviced apartments for short stays across DHA, Gulberg and Johar Town, Lahore: Gold Crest, Penta Square, Zameen Opal and more.",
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
  /**
   * How the number is printed, everywhere. It was "314 2826" in some places
   * and "3142826" in others; directories and Google compare the business's
   * phone across sources, and one format is one fewer mismatch.
   */
  phoneDisplay: "+92 302 314 2826",

  email: "info@yolustay.com",
  /**
   * Where the business works, not where it is run from. The business is run
   * from a private residence with no walk-in office, so no street or phase is
   * published anywhere — the Business Profile hides its address, and the site
   * says the same thing every listing will: the areas served.
   */
  serviceArea: "DHA, Gulberg and Johar Town, Lahore",

  /** Used for canonical URLs and Open Graph. */
  url: "https://yolustay.com",

  socials: {
    instagram: "https://www.instagram.com/yolustay/",
    facebook: "https://www.facebook.com/profile.php?id=61567618155173",
  },

  /**
   * The Google Business Profile. `review` is the link Google hands out for
   * collecting reviews (g.page/r/…/review) and opens the write-a-review box.
   * `profile` is the same listing by its Maps CID, decoded from that link —
   * the stable form, so it is the one structured data points at.
   */
  google: {
    profile: "https://maps.google.com/?cid=13055212903874295850",
    review: "https://g.page/r/CSr4hXL3bi21EBM/review",
  },

  /**
   * Trustpilot business unit 6aeecdc50156593a34413c55. `review` opens the
   * write-a-review form, the same thing the free Review Collector widget does,
   * as a plain link so no Trustpilot script loads on every page.
   */
  trustpilot: {
    profile: "https://www.trustpilot.com/review/yolustay.com",
    review: "https://www.trustpilot.com/evaluate/yolustay.com",
  },
} as const;

/** The business's node in structured data, so other graphs can refer to it by id. */
export const BUSINESS_ID = `${site.url}/#business`;

/** Build a wa.me deep link with a pre-filled message. */
export function waLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
