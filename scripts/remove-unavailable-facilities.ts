/**
 * Removes claims about facilities short-stay guests cannot use.
 *
 * The towers do have pools, gyms, spas and saunas. Guests do not get access to
 * them. Seven live listings said otherwise, two of them as an explicit promise
 * ("Gym access is included with every Opus booking"), which is not thin copy
 * but something the front desk cannot honour.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/remove-unavailable-facilities.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const BANNED = /gym|pool|sauna|spa\b|jacuzzi|steam room/i;

/** Sentences to drop wholesale, and the replacements where one is needed. */
const SENTENCE_FIXES: [RegExp, string][] = [
  [/\s*Gym access is included with every Opus booking\./gi, ""],
  [/\s*Residents' gym and pool included\./gi, ""],
];

const SUMMARY_FIXES: Record<string, string> = {
  "opus-signature-1-bed":
    "Modern one-bedroom set up for longer stays, with a desk and in-unit laundry.",
};

/** "Gym, Parking" keeps the half that is true. */
function cleanAmenity(a: string): string | null {
  const parts = a
    .split(/\s*,\s*/)
    .filter((p) => p && !BANNED.test(p));
  return parts.length ? parts.join(", ") : null;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  let changed = 0;

  for (const row of (await db.select().from(apartments))) {
    let { summary, description } = row;
    const amenities = row.amenities
      .map(cleanAmenity)
      .filter((a): a is string => a !== null);

    // Only touch the prose when a banned sentence is actually present.
    // Normalising whitespace unconditionally marked every listing as changed
    // and would have rewritten twenty-two rows that had nothing wrong.
    if (SENTENCE_FIXES.some(([rx]) => rx.test(description))) {
      for (const [rx, to] of SENTENCE_FIXES) description = description.replace(rx, to);
      description = description.replace(/\s{2,}/g, " ").trim();
    }
    if (SUMMARY_FIXES[row.slug]) summary = SUMMARY_FIXES[row.slug];

    // Compare contents, not length. "Gym, Parking" cleans to "Parking", which
    // leaves the array the same length while changing what it says, and a
    // length check silently skipped that listing.
    const touched =
      summary !== row.summary ||
      description !== row.description ||
      amenities.join("\u0000") !== row.amenities.join("\u0000");
    if (!touched) continue;

    console.log(`${dryRun ? "would fix" : "fixed"} ${row.slug}`);
    for (const before of row.amenities) {
      const after = cleanAmenity(before);
      if (after === before) continue;
      console.log(
        after === null
          ? `    removed amenity: "${before}"`
          : `    amenity: "${before}" -> "${after}"`,
      );
    }
    if (summary !== row.summary) console.log(`    summary rewritten`);
    if (description !== row.description) console.log(`    description sentence removed`);

    if (!dryRun) {
      await db
        .update(apartments)
        .set({ summary, description, amenities, updatedAt: new Date() })
        .where(eq(apartments.id, row.id));
    }
    changed++;
  }

  const after = dryRun
    ? []
    : (await db.select().from(apartments)).filter((a) =>
        BANNED.test(a.summary + " " + a.description + " " + a.amenities.join(" ")),
      );
  console.log(`\n${changed} listing(s) ${dryRun ? "would be " : ""}changed`);
  console.log(
    after.length
      ? `STILL CLAIMING: ${after.map((a) => a.slug).join(", ")}`
      : "No listing claims a pool, gym, spa or sauna any more.",
  );
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
