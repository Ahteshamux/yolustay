/**
 * Brings two blog posts in line with the owner's ID rule of 1 Dec 2026 (see
 * ID_SUMMARY in src/data/policies.ts): the guest checking in shows the
 * original, the rest can show photos or copies; at Zameen Opal and Zameen
 * Aurum a group of friends needs every guest's original.
 *
 * NOT RUN YET. Run on the owner's OK, after the code deploy, then Save each
 * post in admin so the cache refreshes:
 *   npx tsx --env-file=.env.local scripts/update-id-wording-posts.ts
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts } from "../src/db/schema";

const EDITS: Record<string, [string, string][]> = {
  "room-for-a-couple-in-lahore": [
    [
      "each guest provides a CNIC or passport, either the original or a clear readable copy.",
      "each guest provides a CNIC or passport. The guest checking in shows the original, and the other can show a clear photo or copy. At Zameen Opal and Zameen Aurum, bring both originals to be safe.",
    ],
    [
      "An original document or a clear copy is accepted under our current check-in policy.",
      "The guest checking in shows the original document, and a clear photo or copy works for the other guest. At Zameen Opal and Zameen Aurum the building may ask for both originals.",
    ],
    [
      "ID card only, original or a clear copy.",
      "ID card only: one original, photos or copies for the rest (originals for everyone at Zameen Opal and Zameen Aurum unless travelling as a family).",
    ],
  ],
  "booking-lahore-apartment-whatsapp-checklist": [
    [
      "Ours: a CNIC or passport, original or a clear copy, nothing else.",
      "Ours: a CNIC or passport, nothing else. The guest checking in shows the original, and everyone else can show a clear photo or copy. At Zameen Opal and Zameen Aurum, a group of friends needs every guest's original.",
    ],
  ],
};

(async () => {
  for (const [slug, edits] of Object.entries(EDITS)) {
    const [post] = await db.select().from(posts).where(eq(posts.slug, slug));
    if (!post) throw new Error(`missing post ${slug}`);
    let body = post.body;
    let keyPoints = JSON.stringify(post.keyPoints);
    for (const [from, to] of edits) {
      if (body.includes(from)) body = body.replace(from, to);
      else if (keyPoints.includes(from)) keyPoints = keyPoints.replace(from, to);
      else throw new Error(`${slug}: text not found: ${from}`);
    }
    await db
      .update(posts)
      .set({ body, keyPoints: JSON.parse(keyPoints) })
      .where(eq(posts.slug, slug));
    console.log(`updated ${slug}`);
  }
  process.exit(0);
})();
