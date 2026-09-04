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
    blurb: "Apartments in DHA Phase 5, in the residential blocks beside the mall.",
    about:
      "Penta Square is a complex rather than a single tower. Block A is the main sixteen-storey residential building over three basements, Blocks C to F are lower residential blocks, and Block B holds the mall. Our apartments are on the upper residential floors, away from the mall traffic, with reception, lift access and covered parking.",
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
      "Gold Crest Mall & Residency runs to fourteen floors above ground over four basements, with the apartments on floors five to fourteen. Layouts go from studio to three-bedroom, and the mall sits directly below, so shops and food do not involve going outside.",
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
    area: "Gulberg",
    city: "Lahore",
    blurb: "One, two and three-bedroom apartments in Gulberg.",
    about:
      "The Opus Luxury Residences runs from ground to ninth floor with underground parking, a short drive from Gulberg's Main Boulevard. The building was planned without studios: layouts start at one-bedroom and go to three, with backup power and secure basement parking.",
    nearby: [
      "Main Boulevard Gulberg",
      "Liberty Market",
      "Packages Mall",
    ],
    image: "/images/buildings/opus.jpg",
  },
  {
    slug: "zameen-aurum",
    name: "Zameen Aurum",
    area: "Gulberg",
    city: "Lahore",
    blurb: "Serviced apartments in Gulberg, minutes from Main Boulevard.",
    about:
      "Zameen Aurum stands fifteen levels in all, eleven floors above ground over three basements, a few minutes from Main Boulevard and Liberty Market with Gaddafi Stadium a short drive away. Layouts run from studio to three-bedroom, with reception, lifts, backup power and basement parking.",
    nearby: [
      "Main Boulevard Gulberg",
      "Liberty Market",
      "Gaddafi Stadium",
    ],
    image: "/images/buildings/zameen-aurum.jpg",
  },
  {
    slug: "zameen-opal",
    name: "Zameen Opal",
    area: "Johar Town",
    city: "Lahore",
    blurb: "Serviced apartments in the heart of Johar Town.",
    about:
      "Zameen Opal sits in Johar Town, handy for the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi. Apartments here suit business trips and longer family stays, with 24/7 reception, backup power and covered parking.",
    nearby: [
      "Expo Centre Lahore",
      "Emporium Mall",
      "Johar Town commercial markets",
    ],
    image: "/images/buildings/zameen-opal.jpg",
  },
  {
    slug: "park-house",
    name: "Park House",
    area: "Gulberg",
    city: "Lahore",
    blurb: "Studios and one-bedrooms in Gulberg, minutes from Main Boulevard.",
    about:
      "ParkHouse runs to nine levels, six floors above ground over two basements, minutes from Main Boulevard and Liberty Market. It was built as studios and one-bedrooms only, so the apartments are compact by design rather than by subdivision.",
    nearby: [
      "Main Boulevard Gulberg",
      "Liberty Market",
      "Gulberg commercial area",
    ],
    image: "/images/buildings/park-house.jpg",
  },
  {
    slug: "indigo",
    name: "Indigo",
    area: "Gulberg",
    city: "Lahore",
    blurb: "Modern apartments with easy access to Gulberg's commercial hub.",
    about:
      "Indigo offers contemporary studio to three-bedroom layouts in Gulberg, with lift access, 24/7 security and covered parking. A practical base for both short stays and monthly bookings.",
    nearby: [
      "Main Boulevard Gulberg",
      "Liberty Market",
      "Packages Mall",
    ],
    image: "/images/buildings/indigo.jpg",
  },
];

export function getBuilding(slug: string) {
  return buildings.find((b) => b.slug === slug);
}
