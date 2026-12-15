/**
 * The fixed pages — the ones that are React files rather than database rows.
 *
 * Apartments, buildings and posts carry their own SEO fields because each one
 * is a row someone creates. These are code, so their titles and
 * descriptions used to live inline in each page.tsx, which made the home
 * page's title — the most-read line of text the site owns — the one thing the
 * admin could not change without a redeploy.
 *
 * The copy still lives here, in code, and is still what renders. What the
 * admin can now do is override it, per page, from /admin/pages. Empty
 * overrides fall through to exactly what is written below.
 *
 * `key` is the URL-safe id used by /admin/pages/[key]; `path` is the route it
 * describes. Adding a page here is all it takes to make it editable.
 */

export type SitePage = {
  key: string;
  path: string;
  /** How the page is named in the admin list. */
  label: string;
  /** One line on what the page is for, to orient whoever is editing it. */
  note: string;
  /**
   * The default <title>. Absolute titles skip the layout's "· Yolu Stay"
   * template — used where the copy already ends in the brand name.
   */
  title: string;
  absoluteTitle?: boolean;
  description: string;
};

export const sitePages: SitePage[] = [
  {
    key: "home",
    path: "/",
    label: "Home page",
    note: "The first result most people see. Worth the most care.",
    title: "Luxury Serviced Apartments in Lahore | Yolu Stay",
    absoluteTitle: true,
    description:
      "Serviced apartments in DHA, Gulberg & Johar Town, Lahore: Gold Crest, Penta Square, Zameen Opal & more. Nightly from PKR 9,500. Book on WhatsApp.",
  },
  {
    key: "apartments",
    path: "/apartments",
    label: "Apartments listing",
    note: "The browse-and-filter page, not an individual apartment.",
    title: "Apartments for rent in Lahore",
    description:
      "Browse serviced studio, one, two and three-bedroom apartments in DHA, Gulberg and Johar Town, Lahore. Nightly rates, booked on WhatsApp.",
  },
  {
    key: "daily-rental",
    path: "/daily-rental-apartments-lahore",
    label: "Daily rental apartments",
    note: "The nightly-stay landing page — targets 'daily'/'per night' searches, which nothing else on the site did before this.",
    title: "Daily Rental Apartments Lahore | from PKR 9,500",
    description:
      "Short stay apartments in Lahore, booked by the night. Furnished, no lease, no agent, no deposit on standard stays. Studios to 3-bed in DHA, Gulberg, Johar Town.",
  },
  {
    key: "city-lahore",
    path: "/apartments-in-lahore",
    label: "City: Lahore",
    note: "The parent of the area pages. Compares areas, buildings and prices.",
    title: "Furnished Apartments in Lahore: Areas and Prices",
    description:
      "Compare furnished apartments in Lahore by area, building and nightly price. Studios to three-bedrooms in DHA, Gulberg and Johar Town. Book on WhatsApp.",
  },
  {
    key: "trip-airport",
    path: "/apartments-near-lahore-airport",
    label: "Trip: near the airport",
    note: "Gold Crest and Penta Square, with drive times and late check-in.",
    title: "Apartments Near Lahore Airport",
    description:
      "Furnished apartments 10 to 13 minutes from Lahore airport outside rush hour, in DHA Phase 4 and 5. Late night check-in, free parking, booked by the night.",
  },
  {
    key: "trip-family",
    path: "/family-apartments-lahore",
    label: "Trip: family stays",
    note: "Two and three-bedrooms, hospital visits, kitchen and laundry.",
    title: "Family Apartments in Lahore for Short Stays",
    description:
      "Two and three-bedroom family apartments in Lahore with a lounge and kitchen. Sleeps up to 9, near Shaukat Khanum, LUMS and the airport. Book by the night.",
  },
  {
    key: "trip-groups",
    path: "/wedding-group-apartments-lahore",
    label: "Trip: weddings and groups",
    note: "Several apartments in one building for wedding guests and teams.",
    title: "Wedding Guest and Group Apartments in Lahore",
    description:
      "Keep wedding guests and groups together in one Lahore building. Studios to three-bedrooms in DHA, Gulberg and Johar Town, with group prices.",
  },
  {
    key: "trip-overseas",
    path: "/apartments-for-overseas-pakistanis-lahore",
    label: "Trip: coming from abroad",
    note: "Overseas Pakistanis and foreign guests: paying, ID and arrival.",
    title: "Lahore Apartments for Overseas Pakistanis",
    description:
      "Book a furnished apartment in Lahore before you fly. Pay by bank transfer from abroad, check in with your passport and arrive at any hour.",
  },
  {
    key: "area-dha",
    path: "/apartments-in-dha-lahore",
    label: "Area: DHA",
    note: "Area page — Gold Crest (Phase 4) and Penta Square (Phase 5). Buildings and units come from the data.",
    title: "Apartments for Rent in DHA Lahore",
    description:
      "Furnished, serviced apartments in DHA Phase 4 and 5, Lahore: Gold Crest and Penta Square, each with a mall in the building. Booked by the night on WhatsApp.",
  },
  {
    key: "area-gulberg",
    path: "/apartments-in-gulberg-lahore",
    label: "Area: Gulberg",
    note: "Area page — Park House, Indigo and Zameen Aurum. Buildings and units come from the data.",
    title: "Furnished Apartments for Rent in Gulberg Lahore",
    description:
      "Furnished, serviced apartments in Gulberg, Lahore, minutes from Main Boulevard and Liberty Market. Studios and one-beds, by the night, on WhatsApp.",
  },
  {
    key: "area-johar-town",
    path: "/apartments-in-johar-town-lahore",
    label: "Area: Johar Town",
    note: "Area page — Zameen Opal, the lowest-priced building. Carries the Zameen disclaimer.",
    title: "Apartments for Rent in Johar Town Lahore",
    description:
      "Furnished apartments in Johar Town, Lahore, near the Expo Centre and Emporium Mall. Our lowest rates, from studios to two-bedrooms, by the night.",
  },
  {
    key: "studio-apartments",
    path: "/studio-apartments-lahore",
    label: "Studio apartments",
    note: "One of three bedroom-count landing pages. Built once real studio inventory was confirmed (several were miscoded as 1-bed until 11 Sep).",
    title: "Studio Apartments Lahore | from PKR 9,500",
    description:
      "Furnished studio apartments in Lahore, by the night, at Zameen Opal and Park House, booked on WhatsApp, no deposit on standard stays.",
  },
  {
    key: "1-bedroom-apartments",
    path: "/1-bedroom-apartments-lahore",
    label: "1-bedroom apartments",
    note: "The deepest inventory category on the site by unit count.",
    title: "1-Bedroom Apartments for Rent in Lahore",
    description:
      "One-bedroom serviced apartments across DHA, Gulberg and Johar Town, Lahore. Nightly rates, daily housekeeping, booked on WhatsApp.",
  },
  {
    key: "2-bedroom-apartments",
    path: "/2-bedroom-apartments-lahore",
    label: "2 & 3-bedroom apartments",
    note: "Covers both 2-bed and 3-bed — 3-bed alone is too thin (2 units) for its own page.",
    title: "2 & 3-Bedroom Apartments for Rent in Lahore",
    description:
      "Family-sized serviced apartments in Lahore: 2 and 3-bedroom units with full kitchens in DHA and Johar Town. Booked on WhatsApp.",
  },
  {
    key: "buildings",
    path: "/buildings",
    label: "Buildings listing",
    note: "The index of towers. Each tower has its own SEO under Buildings.",
    title: "Apartment Buildings in Lahore",
    description:
      "Gold Crest, Penta Square, Zameen Opal and the other Lahore towers where Yolu rents out its own private, serviced apartments.",
  },
  {
    key: "how-booking-works",
    path: "/how-booking-works",
    label: "How booking works",
    note: "The steps, advance and refund terms. Wording of the terms lives in src/data/policies.ts.",
    title: "How Booking Works: Advance, Refunds and Check-in",
    description:
      "How to book a Yolu Stay apartment in Lahore: 50% advance, 100% refund 24 hours or more before check-in, and CNIC or passport only at check-in.",
  },
  {
    key: "faq",
    path: "/faq",
    label: "FAQ",
    note: "Every guest question in one place. The answers live in src/data/faqs.ts.",
    title: "Questions About Booking an Apartment in Lahore",
    description:
      "Straight answers on advance payment, refunds, ID, nikah nama, privacy, house rules and parking at Yolu Stay apartments in Lahore.",
  },
  {
    key: "blog",
    path: "/blog",
    label: "Blog index",
    note: "The list of guides. Each post has its own SEO under Blog.",
    title: "Guides to staying in Lahore",
    description:
      "Practical guides to DHA Lahore from the people who manage the apartments: costs, neighbourhoods, arrivals, power, and the things nobody tells you.",
  },
  {
    key: "contact",
    path: "/contact",
    label: "Contact",
    note: "Where the WhatsApp shortcuts live.",
    title: "Contact Us to Book an Apartment in Lahore",
    description:
      "Message Yolu Stay on WhatsApp to book a private serviced apartment in Lahore by the night. We reply within five minutes, any hour, with photos and prices.",
  },
  {
    key: "about",
    path: "/about",
    label: "About",
    note: "Business identity and the disclaimer that we're an independent operator, not the developer, of any building we list — added for both visitor trust and Google Ads policy review.",
    title: "About Us: Independent Apartment Rentals, Lahore",
    description:
      "Yolu Stay is an independent apartment management and booking service in Lahore, not a developer, not a real estate portal, and not affiliated with either.",
  },
  {
    key: "privacy-policy",
    path: "/privacy-policy",
    label: "Privacy policy",
    note: "Standard privacy disclosure — required reading for Google Ads/Analytics account review, not just a nice-to-have.",
    title: "Privacy Policy",
    description:
      "How Yolu Stay collects, uses and protects information from website visitors and guests, including data shared over WhatsApp and phone.",
  },
];

export function getSitePage(key: string) {
  return sitePages.find((p) => p.key === key);
}

export function getSitePageByPath(path: string) {
  return sitePages.find((p) => p.path === path);
}
