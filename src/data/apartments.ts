import type { Apartment } from "./types";

/*
 * Never list a swimming pool, cinema, spa, sauna or gym here or in any
 * building. The towers have them; short-stay guests do not get access. An
 * amenity a guest cannot use is not a selling point, it is a complaint at
 * check-in, and eight listings promised exactly that until it was found.
 *
 * One exception, and it needs its qualifier: guests at Gold Crest can use
 * Oxygym, but they pay Oxygym directly. It is not part of the stay, so never
 * write it as though it is included.
 */
const CORE = [
  "High-speed Wi-Fi",
  "Smart TV with Netflix",
  "Air conditioning",
  "24/7 backup power",
  "Daily housekeeping",
  "24/7 reception & security",
];

/**
 * Drop a new object in here and it appears everywhere automatically.
 * Images: put files in /public/images/apartments/ using the paths below.
 * Until then a branded placeholder renders in their place.
 */
export const apartments: Apartment[] = [
  // ── Penta Square ───────────────────────────────────────────────
  {
    slug: "penta-platinum-3-bed",
    name: "Platinum 3 Bed Apartment",
    buildingSlug: "penta-square",
    bedrooms: 3,
    bathrooms: 3,
    guests: 7,
    area: 2_100,
    pricePkr: 34_999,
    priceUsd: 125,
    summary: "The largest layout in the building, finished to hotel standard.",
    description:
      "Three double bedrooms, three bathrooms, a separate dining room and a wraparound balcony overlooking DHA Phase 5. Comes with two dedicated parking bays and optional airport pickup.",
    amenities: [
      ...CORE,
      "Full kitchen",
      "Washing machine & dryer",
      "Dining room",
      "Wraparound balcony",
      "2 parking bays",
    ],
    images: [
      "/images/apartments/penta-platinum-1.jpg",
      "/images/apartments/penta-platinum-2.jpg",
      "/images/apartments/penta-platinum-3.jpg",
    ],
    featured: true,
  },
  {
    slug: "penta-executive-1-bed",
    name: "Executive 1 Bed",
    buildingSlug: "penta-square",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    area: 860,
    pricePkr: 21_999,
    priceUsd: 79,
    summary: "One-bedroom with a separate living area and city outlook.",
    description:
      "A proper one-bedroom rather than an open plan: separate living room, king bed, and a kitchen you can actually cook in. Popular with business travellers staying a week or more.",
    amenities: [...CORE, "Full kitchen", "Separate living room", "Iron & board"],
    images: [
      "/images/apartments/penta-exec-1.jpg",
      "/images/apartments/penta-exec-2.jpg",
    ],
  },

  // ── Gold Crest ─────────────────────────────────────────────────
  {
    // Corrected from a Penta Square listing on 5 Sep 2026 — the unit is at
    // Gold Crest, and the old penta-* address now redirects (next.config.ts).
    slug: "gold-crest-studio-suite",
    name: "Studio Suite",
    buildingSlug: "gold-crest",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 520,
    pricePkr: 17_499,
    priceUsd: 62,
    summary: "Compact studio with a full kitchenette and mall access below.",
    description:
      "A well-proportioned studio designed for solo travellers and couples. Queen bed, dedicated work desk, kitchenette with induction hob and fridge, and a walk-in shower. Reception is staffed around the clock and the mall sits directly downstairs.",
    amenities: [...CORE, "Kitchenette", "Work desk", "Elevator access"],
    images: [
      "/images/apartments/gold-crest-studio-suite-1.jpg",
      "/images/apartments/gold-crest-studio-suite-2.jpg",
      "/images/apartments/gold-crest-studio-suite-3.jpg",
    ],
    featured: true,
  },
  {
    // Same correction as above — was penta-duplex-2-bed. The description used
    // to name Penta Square outright; fixed along with the slug.
    slug: "gold-crest-duplex-2-bed",
    name: "Duplex 2 Bed Apartment",
    buildingSlug: "gold-crest",
    bedrooms: 2,
    bathrooms: 2,
    guests: 5,
    area: 1_450,
    pricePkr: 27_999,
    priceUsd: 100,
    summary: "Two-floor duplex with a double-height living room.",
    description:
      "Our most requested Gold Crest unit. Living and dining downstairs with a full kitchen, two bedrooms upstairs each with an ensuite. Ideal for families or two couples travelling together.",
    amenities: [
      ...CORE,
      "Full kitchen",
      "Washing machine",
      "Two ensuite bathrooms",
      "Balcony",
      "Covered parking",
    ],
    images: [
      "/images/apartments/gold-crest-duplex-2-bed-1.jpg",
      "/images/apartments/gold-crest-duplex-2-bed-2.jpg",
      "/images/apartments/gold-crest-duplex-2-bed-3.jpg",
    ],
    featured: true,
    badge: "Most booked",
  },
  {
    slug: "goldcrest-heritage-studio",
    name: "Heritage Studio Suite",
    buildingSlug: "gold-crest",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 480,
    pricePkr: 13_999,
    priceUsd: 50,
    summary: "Our best-value studio, directly above Gold Crest Mall.",
    description:
      "An efficient studio with a queen bed, kitchenette and modern bathroom. The food court and supermarket are a lift ride away, which makes this the easiest short stay in Phase 4.",
    amenities: [...CORE, "Kitchenette", "Mall & food court access"],
    images: [
      "/images/apartments/goldcrest-studio-1.jpg",
      "/images/apartments/goldcrest-studio-2.jpg",
      "/images/apartments/goldcrest-studio-3.jpg",
    ],
    featured: true,
    badge: "Best value",
  },
  {
    slug: "goldcrest-heritage-1-bed-balcony",
    name: "Heritage 1 Bedroom with Balcony",
    buildingSlug: "gold-crest",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    area: 780,
    pricePkr: 17_499,
    priceUsd: 62,
    summary: "One bedroom, private balcony, full kitchen.",
    description:
      "King bed, separate lounge and a balcony that catches the evening breeze. Housekeeping runs daily and linen is changed every third night on longer stays.",
    amenities: [...CORE, "Private balcony", "Full kitchen", "Washing machine"],
    images: [
      "/images/apartments/goldcrest-1bed-1.jpg",
      "/images/apartments/goldcrest-1bed-2.jpg",
      "/images/apartments/goldcrest-1bed-3.jpg",
    ],
    featured: true,
  },
  {
    slug: "goldcrest-heritage-2-bed-balcony",
    name: "Heritage 2 Bedroom with Balcony",
    buildingSlug: "gold-crest",
    bedrooms: 2,
    bathrooms: 2,
    guests: 5,
    area: 1_240,
    pricePkr: 19_999,
    priceUsd: 72,
    summary: "Family-sized two bedroom with two bathrooms and a balcony.",
    description:
      "Two double bedrooms, two full bathrooms, an open living-dining space and a balcony. Extra mattresses available on request at no charge.",
    amenities: [
      ...CORE,
      "Private balcony",
      "Full kitchen",
      "Two bathrooms",
      "Covered parking",
    ],
    images: [
      "/images/apartments/goldcrest-2bed-1.jpg",
      "/images/apartments/goldcrest-2bed-2.jpg",
      "/images/apartments/goldcrest-2bed-3.jpg",
    ],
    featured: true,
  },
  {
    slug: "goldcrest-corner-3-bed",
    name: "Corner 3 Bed Residence",
    buildingSlug: "gold-crest",
    bedrooms: 3,
    bathrooms: 3,
    guests: 6,
    area: 1_950,
    pricePkr: 32_999,
    priceUsd: 118,
    summary: "Corner unit with dual-aspect windows and a long balcony.",
    description:
      "A corner residence on a high floor, with light from two sides, three bedrooms, and a living room big enough to host. Best suited to families staying a month or longer.",
    amenities: [
      ...CORE,
      "Corner unit",
      "Full kitchen",
      "Washing machine & dryer",
      "2 parking bays",
    ],
    images: [
      "/images/apartments/goldcrest-corner-1.jpg",
      "/images/apartments/goldcrest-corner-2.jpg",
    ],
  },

  // ── Opus ───────────────────────────────────────────────────────
  {
    slug: "opus-skyline-studio",
    name: "Skyline Studio",
    buildingSlug: "opus",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 500,
    pricePkr: 15_999,
    priceUsd: 57,
    summary: "Floor-to-ceiling glass and a view over Phase 6.",
    description:
      "A bright studio on a high floor with blackout blinds and a compact kitchenette, set up for one or two people staying a while.",
    amenities: [...CORE, "Kitchenette", "Blackout blinds"],
    images: [
      "/images/apartments/opus-studio-1.jpg",
      "/images/apartments/opus-studio-2.jpg",
    ],
  },
  {
    slug: "opus-signature-1-bed",
    name: "Signature 1 Bed",
    buildingSlug: "opus",
    bedrooms: 1,
    bathrooms: 1,
    guests: 3,
    area: 900,
    pricePkr: 19_499,
    priceUsd: 70,
    summary: "Modern one-bedroom set up for longer stays, with a desk and in-unit laundry.",
    description:
      "Designed for longer stays: proper desk, fast Wi-Fi, full kitchen and in-unit laundry.",
    amenities: [
      ...CORE,
      "Full kitchen",
      "In-unit laundry",
      "Work desk",
    ],
    images: [
      "/images/apartments/opus-1bed-1.jpg",
      "/images/apartments/opus-1bed-2.jpg",
      "/images/apartments/opus-1bed-3.jpg",
    ],
    featured: true,
  },
  {
    slug: "opus-premier-2-bed",
    name: "Premier 2 Bed",
    buildingSlug: "opus",
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    area: 1_350,
    pricePkr: 26_999,
    priceUsd: 96,
    summary: "Two bedrooms with an open kitchen and skyline views.",
    description:
      "Open-plan living with an island kitchen, two ensuite bedrooms and a utility area. Secure basement parking and 24/7 backup power.",
    amenities: [
      ...CORE,
      "Island kitchen",
      "Two ensuite bathrooms",
      "Basement parking",
    ],
    images: [
      "/images/apartments/opus-2bed-1.jpg",
      "/images/apartments/opus-2bed-2.jpg",
    ],
  },
  {
    slug: "opus-penthouse-3-bed",
    name: "Penthouse 3 Bed",
    buildingSlug: "opus",
    bedrooms: 3,
    bathrooms: 3,
    guests: 6,
    area: 2_400,
    pricePkr: 44_999,
    priceUsd: 160,
    summary: "Top-floor penthouse with a private terrace.",
    description:
      "The best unit we manage. Three bedrooms, three bathrooms, a private terrace with seating and uninterrupted views across DHA. Airport pickup and a chauffeured car can be bundled in.",
    amenities: [
      ...CORE,
      "Private terrace",
      "Island kitchen",
      "Washing machine & dryer",
      "2 parking bays",
    ],
    images: [
      "/images/apartments/opus-penthouse-1.jpg",
      "/images/apartments/opus-penthouse-2.jpg",
      "/images/apartments/opus-penthouse-3.jpg",
    ],
    featured: true,
    badge: "Penthouse",
  },

  {
    slug: "aurum-quiet-studio",
    name: "Quiet Studio",
    buildingSlug: "zameen-aurum",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 460,
    pricePkr: 13_499,
    priceUsd: 48,
    summary: "A calm, low-traffic studio for longer stays.",
    description:
      "This studio stays quiet through the evening. Kitchenette, queen bed and a small balcony.",
    amenities: [...CORE, "Kitchenette", "Small balcony"],
    images: [
      "/images/apartments/aurum-quiet-studio-1.jpg",
      "/images/apartments/aurum-quiet-studio-2.jpg",
    ],
  },
  {
    slug: "aurum-family-2-bed",
    name: "Family 2 Bed",
    buildingSlug: "zameen-aurum",
    bedrooms: 2,
    bathrooms: 2,
    guests: 5,
    area: 1_180,
    pricePkr: 22_999,
    priceUsd: 82,
    summary: "Practical two-bedroom laid out for families.",
    description:
      "Two bedrooms off a central living room, a full kitchen with a dining table for five, and a utility balcony with a washing machine. Cot and high chair available free of charge.",
    amenities: [
      ...CORE,
      "Full kitchen",
      "Washing machine",
      "Cot available",
      "Covered parking",
    ],
    images: [
      "/images/apartments/aurum-family-2bed-1.jpg",
      "/images/apartments/aurum-family-2bed-2.jpg",
      "/images/apartments/aurum-family-2bed-3.jpg",
    ],
    featured: true,
  },
  {
    slug: "aurum-garden-1-bed",
    name: "Garden 1 Bed",
    buildingSlug: "zameen-aurum",
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    area: 740,
    pricePkr: 16_999,
    priceUsd: 61,
    summary: "Low-floor one-bedroom overlooking the garden courtyard.",
    description:
      "On the third floor facing the internal courtyard, with greenery instead of traffic. King bed, separate living area and a full kitchen.",
    amenities: [...CORE, "Full kitchen", "Courtyard view"],
    images: [
      "/images/apartments/aurum-garden-1bed-1.jpg",
      "/images/apartments/aurum-garden-1bed-2.jpg",
    ],
  },

  // ── Aurum ──────────────────────────────────────────────────────
  {
    slug: "aurum-boutique-studio",
    name: "Boutique Studio",
    buildingSlug: "zameen-aurum",
    bedrooms: 0,
    bathrooms: 1,
    guests: 2,
    area: 510,
    pricePkr: 16_499,
    priceUsd: 59,
    summary: "Concierge-serviced studio in a small, private building.",
    description:
      "Aurum has only a handful of units per floor, so it never feels busy. This studio has a concierge desk downstairs, rooftop terrace access and a well-equipped kitchenette.",
    amenities: [...CORE, "Concierge", "Rooftop access", "Kitchenette"],
    images: [
      "/images/apartments/aurum-studio-1.jpg",
      "/images/apartments/aurum-studio-2.jpg",
    ],
  },
  {
    slug: "aurum-terrace-2-bed",
    name: "Terrace 2 Bed",
    buildingSlug: "zameen-aurum",
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    area: 1_400,
    pricePkr: 29_999,
    priceUsd: 107,
    summary: "Two bedrooms with direct rooftop terrace access.",
    description:
      "A premium two-bedroom on the top residential floor with its own stair to the rooftop terrace. Concierge handles groceries, laundry and car arrangements on request.",
    amenities: [
      ...CORE,
      "Rooftop terrace access",
      "Concierge",
      "Full kitchen",
      "Washing machine",
      "Covered parking",
    ],
    images: [
      "/images/apartments/aurum-terrace-1.jpg",
      "/images/apartments/aurum-terrace-2.jpg",
      "/images/apartments/aurum-terrace-3.jpg",
    ],
    featured: true,
  },
];

export function getApartment(slug: string) {
  return apartments.find((a) => a.slug === slug);
}

export function apartmentsByBuilding(buildingSlug: string) {
  return apartments.filter((a) => a.buildingSlug === buildingSlug);
}

export const featuredApartments = apartments.filter((a) => a.featured);

/** "Studio" reads better than "0 bed" everywhere it appears. */
export function bedroomLabel(bedrooms: number) {
  return bedrooms === 0 ? "Studio" : `${bedrooms} Bed`;
}
