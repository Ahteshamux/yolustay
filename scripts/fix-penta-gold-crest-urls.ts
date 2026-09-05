/**
 * Two listings live at a Penta Square address for a Gold Crest unit.
 *
 * Both were originally Penta Square entries in the seed file. At some point
 * someone corrected them in the admin panel — renamed to "Gold Crest ..." and
 * repointed buildingSlug to gold-crest — but the slug was never updated to
 * match, so the URL still names the wrong building. The duplex went further:
 * its description still literally reads "Our most requested Penta Square
 * unit" on a page whose name and building both say Gold Crest.
 *
 * This is exactly the URL a search engine has indexed and the address any
 * link to these units already uses, so the old slugs redirect rather than
 * disappear — see next.config.ts.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-penta-gold-crest-urls.ts
 */
import { eq } from "drizzle-orm";
import { db } from "@/db/index";
import { apartments } from "@/db/schema";

const RENAMES = [
  {
    from: "penta-studio-suite",
    to: "gold-crest-studio-suite",
    // No text actually names the wrong building here — only the slug does.
    description: undefined,
  },
  {
    from: "penta-duplex-2-bed",
    to: "gold-crest-duplex-2-bed",
    description:
      "Our most requested Gold Crest unit. Living and dining downstairs with a full kitchen, two bedrooms upstairs each with an ensuite. Ideal for families or two couples travelling together.",
  },
];

async function main() {
  for (const r of RENAMES) {
    const [row] = await db.select().from(apartments).where(eq(apartments.slug, r.from)).limit(1);

    if (!row) {
      const [already] = await db
        .select({ id: apartments.id })
        .from(apartments)
        .where(eq(apartments.slug, r.to))
        .limit(1);
      console.log(already ? `  ${r.to} — already fixed` : `  ${r.from} — not here, skipped`);
      continue;
    }

    if (row.buildingSlug !== "gold-crest") {
      console.log(`  ${r.from} — buildingSlug is "${row.buildingSlug}", not gold-crest. Skipped rather than guess.`);
      continue;
    }

    await db
      .update(apartments)
      .set({
        slug: r.to,
        ...(r.description ? { description: r.description } : {}),
        updatedAt: new Date(),
      })
      .where(eq(apartments.id, row.id));

    console.log(`  ${r.from} → ${r.to}${r.description ? " (description corrected)" : ""}`);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});
