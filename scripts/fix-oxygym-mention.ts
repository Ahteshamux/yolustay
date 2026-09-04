/**
 * Corrects the Oxygym sentence in the published Gold Crest post.
 *
 * Pools, cinemas and gyms are not available to guests in any of the buildings.
 * Gold Crest is the single exception: guests can use Oxygym, but they pay for
 * it themselves. The post as written implied the gym came with the stay, which
 * is the kind of sentence someone quotes at the front desk.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-oxygym-mention.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const SLUG = "gold-crest-or-penta-square-where-to-stay";

const FROM =
  "There's a gym in the building too — <strong>Oxygym</strong>, which bills itself as one of Pakistan's original fitness clubs — so you're not googling gyms in a city you don't know.";
const TO =
  "There's a gym in the building too, <strong>Oxygym</strong>, which bills itself as one of Pakistan's original fitness clubs. It isn't part of your stay and it isn't ours to give away: you pay Oxygym directly, same as anyone else. What you're saved is finding a gym in a city you don't know.";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const [post] = await db.select().from(posts).where(eq(posts.slug, SLUG)).limit(1);
  if (!post) {
    console.log("post not found");
    process.exit(1);
  }

  if (!post.body.includes(FROM)) {
    console.log("sentence not found — it may already have been corrected");
    console.log(`still mentions Oxygym: ${/oxygym/i.test(post.body)}`);
    process.exit(0);
  }

  const body = post.body.replace(FROM, TO);
  console.log(dryRun ? "would correct the Oxygym sentence" : "corrected the Oxygym sentence");

  if (!dryRun) {
    await db.update(posts).set({ body, updatedAt: new Date() }).where(eq(posts.id, post.id));
  }

  // Anything else in the post that implies a facility comes with the stay.
  const others = [...body.matchAll(/[^.<>]*\b(padel|pool|cinema|spa|sauna)\b[^.<>]*\./gi)].map((m) =>
    m[0].trim(),
  );
  if (others.length) {
    console.log("\nStill in this post, please confirm whether guests get these:");
    for (const o of others) console.log(`  ${o}`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("failed:", e);
  process.exit(1);
});
