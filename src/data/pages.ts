/**
 * The fixed pages — the ones that are React files rather than database rows.
 *
 * Apartments, buildings and posts carry their own SEO fields because each one
 * is a row someone creates. These seven are code, so their titles and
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
      "Serviced apartments in DHA, Gulberg & Johar Town, Lahore — Gold Crest, Penta Square, Zameen Opal & more. Nightly or monthly from PKR 9,500. Book on WhatsApp.",
  },
  {
    key: "apartments",
    path: "/apartments",
    label: "Apartments listing",
    note: "The browse-and-filter page, not an individual apartment.",
    title: "Apartments for rent in Lahore",
    description:
      "Browse serviced studio, one, two and three-bedroom apartments in DHA, Gulberg and Johar Town, Lahore. Nightly and monthly rates, booked on WhatsApp.",
  },
  {
    key: "daily-rental",
    path: "/daily-rental-apartments-lahore",
    label: "Daily rental apartments",
    note: "The nightly-stay landing page — targets 'daily'/'per night' searches, which nothing else on the site did before this.",
    title: "Daily Rental Apartments Lahore — from PKR 9,500",
    description:
      "Furnished apartments in Lahore on a nightly basis — no lease, no deposit, no agent. Studios to 3-bed across DHA, Gulberg and Johar Town. Booked on WhatsApp.",
  },
  {
    key: "monthly-rental",
    path: "/monthly-rental-apartments-lahore",
    label: "Monthly rental apartments",
    note: "The pair to the daily page — monthly and six-month stays, 10–15% off the nightly rate.",
    title: "Monthly Rental Apartments in Lahore",
    description:
      "Furnished, serviced apartments in Lahore by the month or for six months, 10–15% below the nightly rate. DHA, Gulberg and Johar Town, booked on WhatsApp.",
  },
  {
    key: "area-dha",
    path: "/apartments-in-dha-lahore",
    label: "Area: DHA",
    note: "Area page — Gold Crest (Phase 4) and Penta Square (Phase 5). Buildings and units come from the data.",
    title: "Apartments for Rent in DHA Lahore",
    description:
      "Furnished, serviced apartments in DHA Phase 4 and 5, Lahore — Gold Crest and Penta Square, each with a mall in the building. Nightly or monthly, on WhatsApp.",
  },
  {
    key: "area-gulberg",
    path: "/apartments-in-gulberg-lahore",
    label: "Area: Gulberg",
    note: "Area page — Park House, Indigo and Zameen Aurum. Buildings and units come from the data.",
    title: "Apartments for Rent in Gulberg Lahore",
    description:
      "Furnished, serviced apartments in Gulberg, Lahore, minutes from Main Boulevard and Liberty Market. Studios and one-beds, nightly or monthly, on WhatsApp.",
  },
  {
    key: "area-johar-town",
    path: "/apartments-in-johar-town-lahore",
    label: "Area: Johar Town",
    note: "Area page — Zameen Opal, the lowest-priced building. Carries the Zameen disclaimer.",
    title: "Apartments for Rent in Johar Town Lahore",
    description:
      "Furnished apartments in Johar Town, Lahore, near the Expo Centre and Emporium Mall. Our lowest rates, from studios to two-bedrooms, nightly or monthly.",
  },
  {
    key: "studio-apartments",
    path: "/studio-apartments-lahore",
    label: "Studio apartments",
    note: "One of three bedroom-count landing pages. Built once real studio inventory was confirmed (several were miscoded as 1-bed until 11 Sep).",
    title: "Studio Apartments Lahore — from PKR 9,500",
    description:
      "Furnished studio apartments in Lahore, nightly and monthly, at Zameen Opal and Park House — booked on WhatsApp, no deposit.",
  },
  {
    key: "1-bedroom-apartments",
    path: "/1-bedroom-apartments-lahore",
    label: "1-bedroom apartments",
    note: "The deepest inventory category on the site by unit count.",
    title: "1-Bedroom Apartments for Rent in Lahore",
    description:
      "One-bedroom serviced apartments across DHA, Gulberg and Johar Town, Lahore. Nightly and monthly rates, daily housekeeping, booked on WhatsApp.",
  },
  {
    key: "2-bedroom-apartments",
    path: "/2-bedroom-apartments-lahore",
    label: "2 & 3-bedroom apartments",
    note: "Covers both 2-bed and 3-bed — 3-bed alone is too thin (2 units) for its own page.",
    title: "2 & 3-Bedroom Apartments for Rent in Lahore",
    description:
      "Family-sized serviced apartments in Lahore — 2 and 3-bedroom units with full kitchens in DHA and Johar Town. Booked on WhatsApp.",
  },
  {
    key: "buildings",
    path: "/buildings",
    label: "Buildings listing",
    note: "The index of towers. Each tower has its own SEO under Buildings.",
    title: "Apartment Buildings We Manage in Lahore",
    description:
      "Gold Crest, Penta Square, Zameen Opal and the other towers across DHA, Gulberg and Johar Town where Yolu manages serviced apartments.",
  },
  {
    key: "rent-a-car",
    path: "/rent-a-car",
    label: "Rent a car",
    note: "The whole fleet sits on this one page — cars have no pages of their own.",
    title: "Rent a car in Lahore — with driver",
    description:
      "Chauffeured car rental in Lahore: Civic, Corolla, Prado, Land Cruiser, Coaster and luxury cars including Rolls-Royce and Bentley. Daily rates with driver.",
  },
  {
    key: "security",
    path: "/security",
    label: "Security",
    note: "Armed guards, bouncers and close protection.",
    title: "Private armed security & bouncers in Lahore",
    description:
      "Licensed armed guards, event bouncers and close protection details in Lahore. Trained, vetted personnel with modern equipment — quoted on WhatsApp.",
  },
  {
    key: "blog",
    path: "/blog",
    label: "Blog index",
    note: "The list of guides. Each post has its own SEO under Blog.",
    title: "Guides to staying in Lahore",
    description:
      "Practical guides to DHA Lahore from the people who manage the apartments — costs, neighbourhoods, arrivals, power, and the things nobody tells you.",
  },
  {
    key: "contact",
    path: "/contact",
    label: "Contact",
    note: "Where the WhatsApp shortcuts live.",
    title: "Contact Us — Lahore",
    description:
      "Message Yolu Stay on WhatsApp to book an apartment, a car with driver, or private security in Lahore.",
  },
  {
    key: "about",
    path: "/about",
    label: "About",
    note: "Business identity and the disclaimer that we're an independent operator, not the developer, of any building we list — added for both visitor trust and Google Ads policy review.",
    title: "About Us",
    description:
      "Yolu Stay is an independent apartment management and booking service in Lahore — not a developer, not a real estate portal, and not affiliated with either.",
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
