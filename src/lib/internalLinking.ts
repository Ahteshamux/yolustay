/** Editorial relationships, filtered against published posts before rendering. */
export const guideSlugs = {
  cost: "serviced-apartment-vs-hotel-lahore-cost",
  serviced: "what-serviced-actually-means-lahore",
  monthly: "furnished-apartment-lahore-one-month",
  booking: "booking-lahore-apartment-whatsapp-checklist",
  documents: "room-for-a-couple-in-lahore",
  safety: "is-it-safe-for-a-woman-to-stay-alone-in-lahore",
  comparison: "gold-crest-or-penta-square-where-to-stay",
} as const;

const g = guideSlugs;
export const relatedGuideSlugs: Record<string, readonly string[]> = {
  [g.cost]: [g.comparison, g.booking],
  [g.serviced]: [g.cost, g.safety, g.booking],
  [g.monthly]: [g.cost, g.serviced, g.booking],
  [g.booking]: [g.documents, g.safety, g.serviced],
  [g.documents]: [g.booking, g.safety, g.comparison],
  [g.safety]: [g.documents, g.booking, g.comparison],
  [g.comparison]: [g.cost, g.serviced],
};

export function selectRelatedGuides<T extends { slug: string }>(slug: string, posts: T[]) {
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  // Unmapped new articles need an editorial selection rather than unrelated defaults.
  return (relatedGuideSlugs[slug] ?? [])
    .filter((candidate) => candidate !== slug)
    .flatMap((candidate) => {
      const post = bySlug.get(candidate);
      return post ? [post] : [];
    });
}

export const landingGuideSlugs: Record<string, readonly string[]> = {
  "/daily-rental-apartments-lahore": [g.cost, g.booking],
  "/apartments-in-lahore": [g.cost, g.comparison],
  "/apartments-near-lahore-airport": [g.comparison, g.booking],
  "/family-apartments-lahore": [g.cost, g.serviced],
  "/wedding-group-apartments-lahore": [g.booking, g.cost],
  "/apartments-for-overseas-pakistanis-lahore": [g.booking, g.safety],
  "/apartments-in-dha-lahore": [g.comparison, g.booking],
  "/apartments-in-gulberg-lahore": [g.safety, g.booking],
  "/apartments-in-johar-town-lahore": [g.cost, g.booking],
  "/studio-apartments-lahore": [g.cost, g.booking],
  "/1-bedroom-apartments-lahore": [g.documents, g.booking],
  "/2-bedroom-apartments-lahore": [g.cost, g.booking],
};

/** Explicit geography: DVA is opposite DHA, so it is not assigned to DHA. */
export const buildingAreaLinks: Record<string, { href: string; label: string }> = {
  "gold-crest": { href: "/apartments-in-dha-lahore", label: "apartments in DHA Lahore" },
  "penta-square": { href: "/apartments-in-dha-lahore", label: "apartments in DHA Lahore" },
  "zameen-aurum": { href: "/apartments-in-gulberg-lahore", label: "apartments in Gulberg" },
  "park-house": { href: "/apartments-in-gulberg-lahore", label: "apartments in Gulberg" },
  indigo: { href: "/apartments-in-gulberg-lahore", label: "apartments in Gulberg" },
  "zameen-opal": { href: "/apartments-in-johar-town-lahore", label: "apartments in Johar Town" },
};
