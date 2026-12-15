/**
 * Drive times for the "What's nearby" lists on the DHA building pages.
 *
 * Road distances from OpenStreetMap routing, scaled to the owner's own figure
 * (Gold Crest to the airport: 10 to 12 minutes, 15 to 20 between 4 and 10 PM),
 * 29 Nov 2026. See ~/Desktop/Yolu Assets/research/owner-answers-2026-11-29.md.
 *
 * Gold Crest and Penta Square are live. The five Gulberg and Johar Town
 * buildings (added 1 Dec 2026) are NOT RUN YET. Run on the owner's OK, then Save the building in admin so the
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
  // Added 1 Dec 2026 from the owner's Google Maps pins.
  "zameen-opal": [
    "Johar Town commercial markets",
    "Shaukat Khanum Hospital, about 10 min",
    "Expo Centre Lahore, about 10 min",
    "Emporium Mall, 10 to 12 min",
    "Gaddafi Stadium, 17 to 20 min",
    "Allama Iqbal International Airport, 25 to 30 min",
  ],
  "zameen-aurum": [
    "Main Boulevard Gulberg",
    "Gaddafi Stadium, about 5 min",
    "Liberty Market, about 6 min",
    "MM Alam Road, about 7 min",
    "Packages Mall, about 10 min",
    "Allama Iqbal International Airport, 13 to 15 min",
  ],
  "park-house": [
    "Main Boulevard Gulberg",
    "Gaddafi Stadium, about 4 min",
    "Liberty Market, about 5 min",
    "MM Alam Road, about 6 min",
    "Allama Iqbal International Airport, 10 to 12 min",
    "Packages Mall, 10 to 12 min",
  ],
  opus: [
    "Main Boulevard Gulberg",
    "Gaddafi Stadium, about 4 min",
    "Liberty Market, about 5 min",
    "MM Alam Road, about 5 min",
    "Packages Mall, about 10 min",
    "Allama Iqbal International Airport, 12 to 14 min",
  ],
  indigo: [
    "Main Boulevard Gulberg",
    "Gaddafi Stadium, about 4 min",
    "Liberty Market, about 5 min",
    "MM Alam Road, about 5 min",
    "Packages Mall, about 10 min",
    "Allama Iqbal International Airport, 12 to 14 min",
  ],
};

(async () => {
  for (const [slug, nearby] of Object.entries(NEARBY)) {
    await db.update(buildings).set({ nearby }).where(eq(buildings.slug, slug));
    console.log(`updated ${slug}`);
  }
  process.exit(0);
})();
