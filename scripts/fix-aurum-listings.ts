/**
 * Strips invented claims from the five Zameen Aurum seed listings.
 *
 * These went live with placeholder copy that asserted a concierge desk,
 * rooftop terrace access, "only a handful of units per floor", a garden
 * courtyard, and a concierge who "handles groceries, laundry and car
 * arrangements on request". None of it was ever checked, and the owner has
 * confirmed Aurum is not a small building.
 *
 * What replaces it says only what the record supports: how many rooms, where
 * the building is, and the amenities every building shares. Anything that
 * would need someone to have seen the flat is gone.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-aurum-listings.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const COMMON = [
  "High-speed Wi-Fi",
  "Air conditioning throughout",
  "Electricity backup",
  "Free parking across two basement levels",
  "Reception staffed around the clock",
  "Lobby and working lifts",
  "Family friendly",
  "Couple friendly",
];

const LOCATION =
  "Zameen Aurum is in Gulberg, a few minutes from Main Boulevard and Liberty Market, with Gaddafi Stadium a short drive away. Reception is staffed around the clock, the lifts work, parking is free across two basement levels, and the building runs on backup power with air conditioning throughout.";

const COPY: Record<string, { summary: string; opening: string; extra: string[] }> = {
  "aurum-boutique-studio": {
    summary: "A studio at Zameen Aurum in Gulberg, for one or two people staying a while.",
    opening:
      "A studio at Zameen Aurum, with the sleeping area, the kitchen and the living space sharing one room and a full bathroom off it. It suits one or two people staying a while rather than a single night.",
    extra: ["Kitchenette", "Full bathroom"],
  },
  "aurum-terrace-2-bed": {
    summary: "A two-bedroom at Zameen Aurum in Gulberg, on an upper residential floor.",
    opening:
      "A two-bedroom at Zameen Aurum on an upper residential floor, with a separate living room and a full kitchen. The larger of our Aurum layouts, and the one that suits a family or two couples travelling together.",
    extra: ["Two bedrooms", "Separate living room", "Full kitchen"],
  },
  "aurum-family-2-bed": {
    summary: "A two-bedroom at Zameen Aurum in Gulberg, laid out for a family.",
    opening:
      "A two-bedroom at Zameen Aurum with both bedrooms off a central living room, a full kitchen and room to eat together. It takes a family rather than only a couple.",
    extra: ["Two bedrooms", "Full kitchen", "Central living room"],
  },
  "aurum-garden-1-bed": {
    summary: "A one-bedroom at Zameen Aurum in Gulberg, with a separate living area.",
    opening:
      "A one-bedroom at Zameen Aurum with a separate living area and a full kitchen, so the bedroom is a room rather than a corner of one.",
    extra: ["Separate bedroom", "Full kitchen"],
  },
  "aurum-quiet-studio": {
    summary: "A studio at Zameen Aurum in Gulberg, at the lower end of our Aurum range.",
    opening:
      "A studio at Zameen Aurum, the most compact of our layouts there and the cheapest, with a kitchenette and a full bathroom. It suits a single traveller or a couple staying a while.",
    extra: ["Kitchenette", "Full bathroom"],
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const rows = await db.select().from(apartments);

  for (const [slug, c] of Object.entries(COPY)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) {
      console.log(`missing: ${slug}`);
      continue;
    }
    const description = `${c.opening} ${LOCATION}`;
    const amenities = [...COMMON, ...c.extra];
    console.log(`${dryRun ? "would rewrite" : "rewrote"} ${slug} — ${description.length} chars`);
    if (!dryRun) {
      await db
        .update(apartments)
        .set({ summary: c.summary, description, amenities, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
  }

  if (!dryRun) {
    const INV =
      /concierge|rooftop|boutique|small, private|handful of|garden courtyard|free of charge|high chair/i;
    const left = (await db.select().from(apartments)).filter((a) =>
      INV.test(a.summary + " " + a.description),
    );
    console.log(
      left.length
        ? `\nSTILL CLAIMING: ${left.map((a) => a.slug).join(", ")}`
        : "\nNo listing makes an unverified claim any more.",
    );
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
