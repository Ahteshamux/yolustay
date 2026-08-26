export type Building = {
  slug: string;
  name: string;
  /** e.g. "DHA Phase 5" */
  area: string;
  city: string;
  /** One-line pitch shown on cards. */
  blurb: string;
  /** Longer copy for the building page. */
  about: string;
  /** Things within walking distance — sells the location. */
  nearby: string[];
  image: string;
};

export type Apartment = {
  slug: string;
  name: string;
  buildingSlug: string;
  bedrooms: number; // 0 = studio
  bathrooms: number;
  guests: number;
  /** Square feet. */
  area: number;
  pricePkr: number;
  priceUsd: number;
  /** Short marketing line under the title. */
  summary: string;
  description: string;
  amenities: string[];
  images: string[];
  featured?: boolean;
  /** Shows a brand-red ribbon on the card. */
  badge?: string;
};

export type Car = {
  slug: string;
  name: string;
  category: "Sedan" | "SUV" | "Van" | "Luxury";
  priceUsd: number;
  pricePkr: number;
  seats: number;
  modelYears: string;
  withDriver: boolean;
  image: string;
};

export type SecurityService = {
  slug: string;
  name: string;
  description: string;
  points: string[];
  image: string;
};
