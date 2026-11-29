/**
 * Drive times for the "What's nearby" lists on the DHA building pages.
 *
 * Road distances from OpenStreetMap routing, scaled to the owner's own figure
 * (Gold Crest to the airport: 10 to 12 minutes, 15 to 20 between 4 and 10 PM),
 * 29 Nov 2026. See ~/Desktop/Yolu Assets/research/owner-answers-2026-11-29.md.
 *
 * NOT RUN YET. Run at launch only, then Save the building in admin so the
 * cache refreshes:
 *   npx tsx --env-file=.env.local scripts/update-nearby-drive-times.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { buildings } from "../src/db/schema";

const NEARBY: Record<string, string[]> = {
  "gold-crest": [
    "Gold Crest Mall, same building",
    "DHA Phase 4 commercial area, 3 min",
    "LUMS, about 7 min",
    "Allama Iqbal International Airport, 10 to 12 min",
    "Gaddafi Stadium, about 13 min",
    "Packages Mall, 20 min",
  ],
  "penta-square": [
    "Penta Square Mall, same building",
    "DHA Phase 5 Main Boulevard, 2 min",
    "Cafés and restaurants, ground floor",
    "LUMS, about 6 min",
    "Allama Iqbal International Airport, 11 to 13 min",
    "Gaddafi Stadium, about 14 min",
  ],
};

(async () => {
  for (const [slug, nearby] of Object.entries(NEARBY)) {
    await db.update(buildings).set({ nearby }).where(eq(buildings.slug, slug));
    console.log(`updated ${slug}`);
  }
  process.exit(0);
})();
