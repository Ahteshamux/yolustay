/**
 * 29 apartments had priceUsd = 0 while carrying a real PKR price — not a
 * missing fact, just an unconverted one. Filled by converting at 280
 * PKR/USD, the rate the site's own existing pairs already cluster around
 * (Studio Suite: 17,499 -> 62; Land Cruiser V8: 42,000 -> 150; both ~280),
 * and within 1% of the real market rate on the day this ran — see the
 * conversation for the source. Rounded to the nearest whole dollar, same
 * precision as every other price already on the site.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fill-missing-usd-once.ts
 */
import { eq, and } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments } from "../src/db/schema";

const RATE = 280;

async function main() {
  const rows = await db.select().from(apartments).where(eq(apartments.priceUsd, 0));

  for (const a of rows) {
    if (a.pricePkr <= 0) {
      console.log(`  ${a.slug} — PKR price is also 0, skipped rather than guess`);
      continue;
    }
    const usd = Math.round(a.pricePkr / RATE);
    await db.update(apartments).set({ priceUsd: usd, updatedAt: new Date() }).where(eq(apartments.id, a.id));
    console.log(`  ${a.slug.padEnd(46)} PKR ${String(a.pricePkr).padStart(6)} -> $${usd}`);
  }

  console.log(`\n${rows.length} apartments updated`);
  process.exit(0);
}

main().catch((error) => {
  console.error("failed:", error);
  process.exit(1);
});
