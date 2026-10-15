/**
 * One-off from the 14 Oct 2026 SEO audit (yolustay.com-audit/): tidies the
 * names and SEO overrides typed into the admin.
 *
 *   - Whitespace. "Gold Crest  " (two trailing spaces) leaked into breadcrumbs,
 *     FAQ schema and alt text. Every name and SEO field is collapsed and
 *     trimmed; the admin now does the same on save.
 *   - Apartment titles and H1s. Typos ("Gold Crust", "Zameel Opal",
 *     "Aapartment", "fo rent"), "Cheap" on a luxury site, and H1s that
 *     described a different unit (a 1-bed headed "Furnished Studio
 *     Apartments"). Rewritten to one pattern, each under 60 characters,
 *     keeping the search phrase the original was reaching for.
 *   - Building, page and post titles or descriptions over the length Google
 *     shows.
 *
 * Deliberately left alone: slugs (they are live URLs), prices, bedroom
 * counts, and the what-serviced post (scripts/update-serviced-post.ts owns it).
 *
 * Writes the rows it is about to change to a backup file first, so any of it
 * can be put back by hand.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/tidy-listing-seo.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/tidy-listing-seo.ts --apply
 */
import { writeFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings, pageSeo, posts } from "../src/db/schema";

const apply = process.argv.includes("--apply");

const tidy = (value: string) => value.replace(/\s+/g, " ").trim();

/** slug → [name, seoTitle, seoH1] */
const APARTMENTS: Record<string, [string, string, string]> = {
  // Gold Crest — DHA Phase 4
  "2-bhk-gold-crest-apartment": ["Gold Crest 2BHK Apartment", "Furnished 2-Bedroom Apartment in Gold Crest, DHA Lahore", "2-Bedroom Apartment in Gold Crest"],
  "2bhk-gold-crest-apartment": ["Gold Crest 2BHK", "2-Bedroom Flat for Rent in Gold Crest, DHA Phase 4", "2-Bedroom Flat in Gold Crest"],
  "3-bhk-furnished-apartment-in-goldcrest-dha-lahore": ["Gold Crest 3BHK Apartment", "3-Bedroom Apartment for Rent in Gold Crest, DHA Lahore", "3-Bedroom Apartment in Gold Crest for Monthly Rent"],
  "gold-crest-1bhk-blue": ["Gold Crest 1BHK Blue", "1-Bed Daily Rental Apartment in Gold Crest, DHA Lahore", "Gold Crest 1BHK Blue — Daily Rental Apartment"],
  "gold-crest-1bhk-cozy": ["Gold Crest 1BHK Cozy", "Cozy 1-Bedroom Flat for Rent in Gold Crest, DHA Lahore", "Gold Crest 1BHK Cozy"],
  "gold-crest-1bhk-dark-theme": ["Gold Crest 1BHK Dark Theme", "Luxury 1BHK Short-Stay Apartment in Gold Crest, DHA", "Gold Crest 1BHK Dark Theme — Short-Stay Apartment"],
  "gold-crest-classic-1-bedroom": ["Gold Crest Classic 1 Bedroom", "Classic 1-Bedroom Apartment in Gold Crest, DHA Lahore", "Gold Crest Classic 1-Bedroom Apartment"],
  "gold-crest-duplex-2-bed": ["Gold Crest 1BHK", "Luxury 1BHK Flat in Gold Crest, DHA Lahore", "Gold Crest 1BHK Flat"],
  "gold-crest-studio-suite": ["Gold Crest Studio Suite", "Studio Suite Apartment in Gold Crest Mall, DHA Lahore", "Gold Crest Studio Suite"],

  // Indigo — Gulberg
  "indigo-one-bed": ["Boutique One Bed", "Boutique 1-Bedroom Apartment in Indigo, Gulberg Lahore", "Indigo Boutique One Bed Apartment"],
  "indigo-open-plan-one-bed": ["Open Plan One Bed", "Open-Plan 1-Bed Apartment in Indigo, Gulberg Lahore", "Indigo Open-Plan One Bed Apartment"],

  // Park House — Gulberg
  "minimal-one-bed-room-flat-in-parkhouse-gulberg": ["Minimal One Bed", "1-Bedroom Flat for Rent in Park House, Gulberg Lahore", "Park House Minimal One Bed"],
  "park-house-one-1bhk-cozy-flat-gulberg": ["Cozy One Bed", "Cozy 1-Bedroom Flat in Park House, Gulberg Lahore", "Park House Cozy One Bed"],
  "studio-apartment-park-house": ["Classic Studio", "Classic Studio Apartment for Rent in Park House, Gulberg", "Park House Classic Studio"],
  "studio-apartment-park-house-cozy": ["Designer Studio", "Designer Studio Apartment in Park House, Gulberg Lahore", "Park House Designer Studio"],
  "studio-apartment-park-house-gulberg": ["Park House Studio", "Studio Apartment for Rent in Park House, Gulberg Lahore", "Park House Studio Apartment"],

  // Penta Square — DHA Phase 5
  "1bhk-penta-square": ["Penta Square 1BHK", "1-Bedroom Apartment for Rent in Penta Square, DHA Phase 5", "Penta Square 1BHK Apartment"],
  "3bhk-cozy-vibe-apartment": ["Penta Square 3BHK Cozy Vibe", "3-Bedroom Apartment for Rent in Penta Square, DHA Lahore", "Penta Square 3BHK Cozy Vibe Apartment"],

  // Zameen Aurum — Gulberg
  "1bhk-zameen-aurum": ["Zameen Aurum 1BHK", "1BHK Apartment for Rent in Zameen Aurum, Gulberg Lahore", "Zameen Aurum 1BHK Apartment"],
  "one-bed-room-apartment-1bhk-flat-in-gulberg": ["Zameen Aurum One Bed", "1-Bedroom Flat for Rent in Zameen Aurum, Gulberg Lahore", "Zameen Aurum One Bed Flat"],

  // Zameen Opal — Johar Town
  "zameen-opal-1bhk": ["Zameen Opal 1BHK", "1-Bedroom Flat in Zameen Opal, Johar Town Lahore", "Zameen Opal 1BHK Flat"],
  "zameen-opal-1bhk-apartment": ["Zameen Opal 1BHK Apartment", "Zameen Opal 1BHK Apartment in Johar Town, Lahore", "Zameen Opal 1BHK Apartment"],
  "zameen-opal-1bhk-cozy": ["Zameen Opal 1BHK Cozy", "Cozy 1BHK Apartment in Zameen Opal, Johar Town Lahore", "Zameen Opal 1BHK Cozy"],
  "zameen-opal-1bhk-opal-vista": ["Zameen Opal 1BHK Opal Vista", "1BHK Apartment for Rent in Zameen Opal — Opal Vista", "Zameen Opal 1BHK Opal Vista"],
  "zameen-opal-1bhk-star-light-dark-theme": ["Zameen Opal 1BHK Star Light & Dark Theme", "1BHK Flat for Rent in Zameen Opal — Star Light Theme", "Zameen Opal 1BHK Star Light & Dark Theme"],
  "zameen-opal-1bhk-xvz": ["Zameen Opal 1BHK Dark Theme", "Short-Stay 1BHK in Zameen Opal, Johar Town — Dark Theme", "Zameen Opal 1BHK Dark Theme"],
  "zameen-opal-2bhk-opal-nest": ["Zameen Opal 2BHK Opal Nest", "Furnished 2-Bedroom Apartment in Zameen Opal — Opal Nest", "Zameen Opal 2BHK Opal Nest"],
  "zameen-opal-apartment-2bhk": ["Zameen Opal 2BHK Apartment", "Luxury 2-Bedroom Apartment for Rent in Zameen Opal", "Zameen Opal 2BHK Apartment"],
  "zameen-opal-apartment-2bhk-light-heaven": ["Zameen Opal 2BHK Light Heaven", "2BHK Apartment in Johar Town — Zameen Opal Light Heaven", "Zameen Opal 2BHK Light Heaven"],
  "zameen-opal-apartment-2bhk-opal-haven": ["Zameen Opal 2BHK Opal Haven", "2BHK Apartment in Zameen Opal, Johar Town — Opal Haven", "Zameen Opal 2BHK Opal Haven"],
  "zameen-opal-studio-apartment": ["Zameen Opal Studio Apartment", "Studio Apartment for Rent in Johar Town — Zameen Opal", "Zameen Opal Studio Apartment"],
  "zameen-opal-studio-apartment-cozy-vibe": ["Zameen Opal Studio Cozy Vibe", "Cozy Studio Apartment for Rent in Zameen Opal, Lahore", "Zameen Opal Studio Cozy Vibe"],
  "zameen-opal-studio-star-lights-dark-theme": ["Zameen Opal Studio Star Lights & Dark Theme", "Zameen Opal Studio — Star Lights & Dark Theme", "Zameen Opal Studio Star Lights & Dark Theme"],
};

/**
 * Apartment meta descriptions, copy-edited only: punctuation, casing, typos,
 * "cheap" → "affordable". No claim is added that the original did not make.
 * The three Opal units with no description keep falling back to their summary.
 */
const DESCRIPTIONS: Record<string, string> = {
  "1bhk-penta-square":
    "Fully furnished 1BHK apartment for rent in Penta Square, DHA Lahore. Ideal for couples, business travellers and guests looking for premium accommodation.",
  "1bhk-zameen-aurum":
    "Affordable 1BHK apartment in Zameen Aurum, Gulberg Lahore. A furnished apartment for short stays or monthly rent, with comfortable living.",
  "2-bhk-gold-crest-apartment":
    "A furnished 2-bedroom apartment in Gold Crest, DHA Lahore, with modern amenities, spacious interiors and a comfortable stay in a prime location.",
  "2bhk-gold-crest-apartment":
    "Modern furnished 2BHK apartment in Gold Crest, DHA Lahore, with spacious bedrooms, a cozy living area, an equipped kitchen and modern amenities.",
  "3-bhk-furnished-apartment-in-goldcrest-dha-lahore":
    "A spacious, fully furnished 3BHK apartment in Gold Crest, DHA Phase 4, Lahore. Available for weekly and monthly stays.",
  "3bhk-cozy-vibe-apartment":
    "Spacious 3BHK apartment for rent in Penta Square, DHA Phase 5, Lahore. A comfortable, private stay for families and groups, short or long term.",
  "gold-crest-1bhk-blue":
    "A serviced 1BHK in Gold Crest Mall, DHA Phase 4, Lahore, by the night or longer, with blue-themed interiors, housekeeping and power backup.",
  "gold-crest-1bhk-cozy":
    "A cozy 1BHK apartment in Gold Crest, Lahore, with modern amenities, a comfortable living space and a convenient location. Couple and family friendly.",
  "gold-crest-1bhk-dark-theme":
    "Stylish 1BHK serviced apartment in Gold Crest, DHA Phase 4, Lahore, for short or extended stays, with daily housekeeping and backup power. Book on WhatsApp.",
  "gold-crest-classic-1-bedroom":
    "Spacious 1-bedroom apartment in Gold Crest, DHA Phase 4, Lahore. Fully furnished with modern décor and premium amenities. Ideal for couples and solo travellers.",
  "gold-crest-duplex-2-bed":
    "Furnished 1-bedroom duplex in Gold Crest, DHA Lahore, over two floors with a double-height living room and modern amenities, for short or extended stays.",
  "gold-crest-studio-suite":
    "A fully furnished studio suite for solo travellers and couples at Gold Crest Mall & Residency, DHA Lahore, for short and extended stays.",
  "indigo-one-bed":
    "Indigo Boutique One Bed in Gulberg, Lahore: a stylish furnished flat with a dressing area, reading lamps and Wi-Fi, for short or long stays.",
  "indigo-open-plan-one-bed":
    "An open-plan one-bed apartment in Indigo, Gulberg Lahore, with a spacious layout, Wi-Fi, Netflix and housekeeping, for short or long stays.",
  "minimal-one-bed-room-flat-in-parkhouse-gulberg":
    "An affordable furnished 1-bedroom flat in Park House, Gulberg Lahore, with modern comforts, Wi-Fi and flexible short or extended stays.",
  "one-bed-room-apartment-1bhk-flat-in-gulberg":
    "A serviced 1-bedroom flat for rent in Zameen Aurum, Gulberg Lahore, with modern amenities, at an affordable rate.",
  "park-house-one-1bhk-cozy-flat-gulberg":
    "A furnished one-bedroom flat for rent in Park House, Gulberg Lahore, with modern amenities, cozy spaces, high-speed Wi-Fi and flexible stays.",
  "studio-apartment-park-house":
    "Classic Studio at Park House, Gulberg Lahore: a cozy furnished studio with Wi-Fi and modern amenities for a relaxing stay.",
  "studio-apartment-park-house-cozy":
    "A stylish furnished studio apartment at Park House, Gulberg Lahore, ideal for short stays, business trips and comfortable apartment living.",
  "studio-apartment-park-house-gulberg":
    "Studio apartment for rent under PKR 10,000 a night in Park House, Gulberg Lahore. Furnished, with an equipped kitchen and high-speed Wi-Fi.",
  "zameen-opal-1bhk":
    "A comfortable 1-bedroom flat for rent in Zameen Opal, Johar Town Lahore, with essential comforts for short or extended stays.",
  "zameen-opal-1bhk-apartment":
    "A 1BHK flat in Zameen Opal, Johar Town Lahore. A convenient space with essential comforts for short stays and longer visits.",
  "zameen-opal-1bhk-cozy":
    "Cozy, a welcoming 1BHK apartment in Zameen Opal, Johar Town Lahore, with essential amenities for short or extended stays.",
  "zameen-opal-1bhk-opal-vista":
    "Opal Vista, a furnished 1BHK flat in Zameen Opal, Johar Town Lahore, offering a cozy, stylish stay with contemporary interiors.",
  "zameen-opal-1bhk-star-light-dark-theme":
    "An affordable 1BHK flat in Zameen Opal, Johar Town Lahore, with a Star Light & Dark Theme, comfortable interiors and essential facilities.",
  "zameen-opal-1bhk-xvz":
    "Dark Theme, a stylish 1BHK short-stay apartment in Zameen Opal, Johar Town Lahore, with a cozy setting, essential comforts and flexible stays.",
  "zameen-opal-2bhk-opal-nest":
    "Opal Nest, a furnished 2BHK apartment in Zameen Opal, Johar Town Lahore, offering a cozy space, essential comforts and flexible stays.",
  "zameen-opal-studio-apartment":
    "A Zameen Opal studio apartment in Johar Town, Lahore, ideal for short stays, with a comfortable space and essential amenities.",
  "zameen-opal-studio-apartment-cozy-vibe":
    "Cozy Vibe, a studio apartment in Zameen Opal, Johar Town Lahore, with a comfortable setup and essential amenities.",
};

/** slug → fields to set (on top of whitespace tidying) */
const BUILDINGS: Record<string, Partial<typeof buildings.$inferInsert>> = {
  // Added 15 Oct: the description began " Mall & Residency runs to…" — the
  // building's own name had been lost from the front of it.
  "gold-crest": {
    about:
      "Gold Crest Mall & Residency runs to fourteen floors above ground over four basements, with the apartments on floors five to fourteen. Layouts go from studio to three-bedroom, and the mall sits directly below, so shops and food do not involve going outside.",
  },
  "indigo": { seoH1: "Indigo Apartments for Rent in Gulberg, Lahore" },
  "zameen-aurum": {
    seoTitle: "Zameen Aurum Flats for Rent in Gulberg, Lahore",
    seoDescription:
      "Furnished, serviced apartments in Zameen Aurum, Gulberg, Lahore. Nightly and monthly rates, booked directly on WhatsApp, no deposit on standard stays.",
  },
  "penta-square": {
    seoTitle: "Penta Square Apartments for Rent, DHA Phase 5 Lahore",
    seoDescription:
      "Serviced apartments in Penta Square, DHA Phase 5, Lahore, in the residential blocks beside the mall. Nightly and monthly stays, booked on WhatsApp.",
  },
  "zameen-opal": { seoTitle: "Zameen Opal Apartments for Rent, Johar Town Lahore" },
  "park-house": {
    seoDescription:
      "Serviced studio and one-bedroom apartments in Park House, Gulberg, Lahore, minutes from Main Boulevard. Nightly and monthly rates, booked on WhatsApp.",
  },
};

const PAGES: Record<string, Partial<typeof pageSeo.$inferInsert>> = {
  "/buildings": { seoTitle: "Apartment Buildings We Manage in Lahore | Yolu Stay" },
  "/apartments": { seoTitle: "Furnished Apartments for Rent in Lahore | Yolu Stay" },
  "/blog": {
    seoDescription:
      "Where to stay in Lahore: practical guides on apartments, buildings, areas, safety and booking, from Yolu Stay.",
  },
  "/studio-apartments-lahore": { seoTitle: "Furnished Studio Apartments for Rent in Lahore | Yolu Stay" },
};

const POSTS: Record<string, Partial<typeof posts.$inferInsert>> = {
  "serviced-apartment-vs-hotel-lahore-cost": { seoTitle: "Hotel vs Apartment in Lahore: What Ten Nights Costs" },
  "gold-crest-or-penta-square-where-to-stay": {
    seoTitle: "Gold Crest or Penta Square: Which to Stay In",
    seoDescription:
      "Two DHA towers, both with a mall downstairs. The choice comes down to your airport run and how much you want to leave the building. Here's the honest split.",
  },
  "furnished-apartment-lahore-one-month": { seoTitle: "Furnished Apartment Lahore: One-Month Cost, Real Numbers" },
};

type Change = { table: string; key: string; field: string; from: unknown; to: unknown };

function diff(table: string, key: string, row: Record<string, unknown>, next: Record<string, unknown>) {
  const out: Change[] = [];
  for (const [field, to] of Object.entries(next)) {
    if (row[field] !== to) out.push({ table, key, field, from: row[field], to });
  }
  return out;
}

function tidySeo(row: { seoFocusKeyword: string; seoTitle: string; seoDescription: string }) {
  return {
    seoFocusKeyword: tidy(row.seoFocusKeyword),
    seoTitle: tidy(row.seoTitle),
    seoDescription: tidy(row.seoDescription),
  };
}

async function main() {
  const changes: Change[] = [];
  const updates: (() => Promise<unknown>)[] = [];

  for (const row of await db.select().from(apartments)) {
    const planned = APARTMENTS[row.slug];
    const next = {
      ...tidySeo(row),
      name: planned?.[0] ?? tidy(row.name),
      seoH1: planned?.[2] ?? tidy(row.seoH1),
      ...(planned && { seoTitle: planned[1] }),
      ...(DESCRIPTIONS[row.slug] && { seoDescription: DESCRIPTIONS[row.slug] }),
    };
    const c = diff("apartments", row.slug, row, next);
    if (c.length) {
      changes.push(...c);
      updates.push(() =>
        db.update(apartments).set({ ...next, updatedAt: new Date() }).where(eq(apartments.id, row.id)),
      );
    }
  }

  for (const row of await db.select().from(buildings)) {
    const next = { ...tidySeo(row), name: tidy(row.name), seoH1: tidy(row.seoH1), ...BUILDINGS[row.slug] };
    const c = diff("buildings", row.slug, row, next);
    if (c.length) {
      changes.push(...c);
      updates.push(() =>
        db.update(buildings).set({ ...next, updatedAt: new Date() }).where(eq(buildings.id, row.id)),
      );
    }
  }

  for (const row of await db.select().from(pageSeo)) {
    const next = { ...tidySeo(row), ...PAGES[row.path] };
    const c = diff("page_seo", row.path, row, next);
    if (c.length) {
      changes.push(...c);
      updates.push(() =>
        db.update(pageSeo).set({ ...next, updatedAt: new Date() }).where(eq(pageSeo.path, row.path)),
      );
    }
  }

  for (const row of await db.select().from(posts)) {
    if (row.slug === "what-serviced-actually-means-lahore") continue;
    const next = { ...tidySeo(row), seoH1: tidy(row.seoH1), ...POSTS[row.slug] };
    const c = diff("posts", row.slug, row, next);
    if (c.length) {
      changes.push(...c);
      // updatedAt is left alone on posts: it is the dateModified readers and
      // Google see, and a title tweak is not a revision of the article.
      updates.push(() => db.update(posts).set(next).where(eq(posts.id, row.id)));
    }
  }

  for (const c of changes) {
    console.log(`${c.table} ${c.key} ${c.field}\n    - ${JSON.stringify(c.from)}\n    + ${JSON.stringify(c.to)}`);
  }
  const missing = Object.keys(APARTMENTS).filter((s) => !changes.some((c) => c.key === s));
  console.log(`\n${changes.length} field changes across ${updates.length} rows.`);
  if (missing.length) console.log(`Unchanged (already tidy or not found): ${missing.join(", ")}`);

  if (!apply) {
    console.log("Dry run. Pass --apply to write.");
    process.exit(0);
  }

  const backup = `scripts/tidy-listing-seo.backup-${Date.now()}.json`;
  writeFileSync(backup, JSON.stringify(changes, null, 2));
  console.log(`Backup of previous values: ${backup}`);

  for (const run of updates) await run();
  console.log("Applied.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
