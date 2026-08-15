import type { Building } from "./types";

/**
 * Add a tower here and it automatically appears in the home page strip,
 * the /apartments filter bar, and gets its own /buildings/[slug] page.
 */
export const buildings: Building[] = [
  {
    slug: "penta-square",
    name: "Penta Square",
    area: "DHA Phase 5",
    city: "Lahore",
    blurb: "Lahore's landmark mixed-use tower — apartments above the mall.",
    about:
      "Penta Square sits at the heart of DHA Phase 5 with retail, dining and offices under the same roof. Our apartments here are on the upper residential floors, away from the mall traffic, with 24/7 reception, lift access and covered parking.",
    nearby: [
      "Penta Square Mall — same building",
      "DHA Phase 5 Main Boulevard — 2 min",
      "Cafés and restaurants — ground floor",
      "Allama Iqbal International Airport — 30 min",
    ],
    image: "/images/buildings/penta-square.jpg",
  },
  {
    slug: "gold-crest",
    name: "Gold Crest",
    area: "DHA Phase 4",
    city: "Lahore",
    blurb: "Serviced apartments above Gold Crest Mall in DHA Phase 4.",
    about:
      "Gold Crest Mall & Residency is one of DHA's most recognised addresses. The residency floors offer studio to three-bedroom layouts with hotel-style service, a food court downstairs and direct access to the mall.",
    nearby: [
      "Gold Crest Mall — same building",
      "DHA Phase 4 commercial area — 3 min",
      "Packages Mall — 20 min",
      "Allama Iqbal International Airport — 35 min",
    ],
    image: "/images/buildings/gold-crest.jpg",
  },
  {
    slug: "opus",
    name: "Opus",
    area: "DHA Phase 6",
    city: "Lahore",
    blurb: "Contemporary high-rise living with skyline views.",
    about:
      "Opus is a modern residential tower built for long and short stays alike. Expect floor-to-ceiling glazing, a residents' gym, backup power and secure basement parking.",
    nearby: [
      "DHA Phase 6 commercial — 5 min",
      "Bahria Town — 15 min",
      "Emporium Mall — 25 min",
    ],
    image: "/images/buildings/opus.jpg",
  },
  {
    slug: "goldberg",
    name: "Goldberg",
    area: "DHA Phase 5",
    city: "Lahore",
    blurb: "Quiet, residential-first tower minutes from the boulevard.",
    about:
      "Goldberg is the calmer option in Phase 5 — fewer units per floor, a residential rather than commercial feel, and quick access to the main boulevard when you need it.",
    nearby: [
      "DHA Phase 5 Main Boulevard — 4 min",
      "Y-Block Market — 6 min",
      "Lahore Ring Road — 10 min",
    ],
    image: "/images/buildings/goldberg.jpg",
  },
  {
    slug: "aurum",
    name: "Aurum",
    area: "DHA Phase 5",
    city: "Lahore",
    blurb: "Boutique apartments with concierge and rooftop access.",
    about:
      "Aurum is a smaller boutique building with a concierge desk, rooftop terrace and a handful of premium units per floor — our pick for guests who want privacy over scale.",
    nearby: [
      "DHA Phase 5 commercial — 5 min",
      "Golf Club — 10 min",
      "Airport — 30 min",
    ],
    image: "/images/buildings/aurum.jpg",
  },
];

export function getBuilding(slug: string) {
  return buildings.find((b) => b.slug === slug);
}
