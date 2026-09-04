/**
 * Same treatment as Oxygym, for the padel courts.
 *
 * Guests can play at Space Padel and they pay for it themselves. The sentence
 * did not say so, and in a paragraph that lists what the building gives you,
 * silence reads as inclusion.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-padel-mention.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const SLUG = "gold-crest-or-penta-square-where-to-stay";

const FROM =
  "There's even <strong>Space Padel</strong> up on the 4th-floor terrace if you play.";
const TO =
  "There's even <strong>Space Padel</strong> up on the 4th-floor terrace if you play, booked and paid for directly, same as the gym.";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const [post] = await db.select().from(posts).where(eq(posts.slug, SLUG)).limit(1);
  if (!post) {
    console.log("post not found");
    process.exit(1);
  }
  if (!post.body.includes(FROM)) {
    console.log("sentence not found — may already be corrected");
    process.exit(0);
  }

  console.log(dryRun ? "would correct the padel sentence" : "corrected the padel sentence");
  if (!dryRun) {
    await db
      .update(posts)
      .set({ body: post.body.replace(FROM, TO), updatedAt: new Date() })
      .where(eq(posts.id, post.id));
  }

  const body = dryRun ? post.body : post.body.replace(FROM, TO);
  console.log("\nEvery facility sentence in this post now:");
  for (const m of body.matchAll(/[^.<>]*\b(Oxygym|Padel|Funation|pool|cinema)\b[^.<>]*\./gi)) {
    console.log(`  ${m[0].trim()}`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
