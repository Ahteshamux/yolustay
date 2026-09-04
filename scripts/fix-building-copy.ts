/**
 * Replaces invented building copy with what the researched reference says.
 *
 * The originals were placeholder text written when the project was scaffolded
 * and never revisited. They asserted things nobody had checked — Zameen Aurum
 * as "a smaller boutique building with a handful of premium units per floor",
 * Park House as "the calmer choice in Gulberg", Opus with "floor-to-ceiling
 * glazing" and "a residents' gym". The owner has confirmed the Aurum line is
 * wrong. Visitors read all of it as fact.
 *
 * Source: content/buildings-reference.md
 *
 * No facilities are mentioned. The towers have pools, gyms, spas and saunas;
 * short-stay guests do not get access to them.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-building-copy.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { buildings } from "../src/db/schema";

const COPY: Record<string, { blurb: string; about: string }> = {
  "penta-square": {
    blurb: "Apartments in DHA Phase 5, in the residential blocks beside the mall.",
    about:
      "Penta Square is a complex rather than a single tower. Block A is the main sixteen-storey residential building over three basements, Blocks C to F are lower residential blocks, and Block B holds the mall. Our apartments are on the upper residential floors, away from the mall traffic, with reception, lift access and covered parking.",
  },
  "gold-crest": {
    blurb: "Serviced apartments above Gold Crest Mall in DHA Phase 4.",
    about:
      "Gold Crest Mall & Residency runs to fourteen floors above ground over four basements, with the apartments on floors five to fourteen. Layouts go from studio to three-bedroom, and the mall sits directly below, so shops and food do not involve going outside.",
  },
  opus: {
    blurb: "One, two and three-bedroom apartments in Gulberg.",
    about:
      "The Opus Luxury Residences runs from ground to ninth floor with underground parking, a short drive from Gulberg's Main Boulevard. The building was planned without studios: layouts start at one-bedroom and go to three, with backup power and secure basement parking.",
  },
  "zameen-aurum": {
    blurb: "Serviced apartments in Gulberg, minutes from Main Boulevard.",
    about:
      "Zameen Aurum stands fifteen levels in all, eleven floors above ground over three basements, a few minutes from Main Boulevard and Liberty Market with Gaddafi Stadium a short drive away. Layouts run from studio to three-bedroom, with reception, lifts, backup power and basement parking.",
  },
  "park-house": {
    blurb: "Studios and one-bedrooms in Gulberg, minutes from Main Boulevard.",
    about:
      "ParkHouse runs to nine levels, six floors above ground over two basements, minutes from Main Boulevard and Liberty Market. It was built as studios and one-bedrooms only, so the apartments are compact by design rather than by subdivision.",
  },
  "zameen-opal": {
    blurb: "Serviced apartments in the heart of Johar Town.",
    about:
      "Zameen Opal runs to nine levels, six floors above ground over two basements, in Johar Town and handy for the Expo Centre and the hospitals and offices along Khayaban-e-Firdousi. Layouts run from studio to three-bedroom, with reception, lifts, backup power and covered parking.",
  },
  indigo: {
    blurb: "Studios and suites in Gulberg, close to the commercial hub.",
    about:
      "Indigo Heights runs to twenty-two levels, nineteen floors above ground over three basements, in Gulberg and close to the commercial area. It operates as a hotel and suites building, with studio, one and two-bedroom layouts, lift access, security around the clock and basement parking.",
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(buildings);
  const INVENTED = /boutique|handful of|calmer choice|floor-to-ceiling|hotel-style|residents' gym/i;

  for (const [slug, copy] of Object.entries(COPY)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) {
      console.log(`missing building: ${slug}`);
      continue;
    }
    const had = INVENTED.test(row.blurb + " " + row.about);
    console.log(`${dryRun ? "would fix" : "fixed"} ${slug}${had ? "  (had an invented claim)" : ""}`);
    if (!dryRun) {
      await db
        .update(buildings)
        .set({ ...copy, updatedAt: new Date() })
        .where(eq(buildings.id, row.id));
    }
  }

  if (!dryRun) {
    const after = await db.select().from(buildings);
    const left = after.filter((b) => INVENTED.test(b.blurb + " " + b.about));
    console.log(
      left.length
        ? `\nSTILL INVENTED: ${left.map((b) => b.slug).join(", ")}`
        : "\nNo building claims anything unverified any more.",
    );
    const fac = after.filter((b) => /gym|pool|sauna|spa\b/i.test(b.blurb + " " + b.about));
    console.log(`buildings mentioning unavailable facilities: ${fac.length}`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
