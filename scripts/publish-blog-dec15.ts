/**
 * Writes post 24 from the editorial calendar and queues it for 15 December.
 *
 * Two deliberate changes to the row that was already sitting in the queue:
 *
 * 1. The head keyword was "visitors allowed Airbnb Lahore". We never present
 *    Yolu as Airbnb, so writing toward that phrase points the copy at a brand
 *    we are not. Replaced with the phrase the editorial plan actually lists.
 * 2. The brief said to confirm a visitor policy before writing because none
 *    existed. One does: src/data/policies.ts, owner confirmed 6 Nov 2026.
 *    The post states what is in that file and nothing beyond it.
 *
 * The keyword list carries 2027 variants. They are editorial guidance only:
 * nothing in this table is rendered as a meta keyword, which Google ignores
 * anyway. The year stays out of the title and the description, because a
 * dated title goes stale on 1 January and the post does not.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-blog-dec15.ts [--apply]
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { eq } from "drizzle-orm";
// tsx resolves this project's CJS-transpiled modules such that destructured
// named imports come back undefined, while a namespace import is fine. Keep
// these as namespace imports or every db.select() here fails at runtime.
import * as dbIndex from "../src/db/index";
import * as schema from "../src/db/schema";

const { db } = dbIndex;
const { posts, apartments } = schema;

const apply = process.argv.includes("--apply");
const body = readFileSync(join(process.cwd(), "content", "posts", "visitors.html"), "utf8").trim();

/** 9am Pakistan time on the given day. */
const at9am = (d: string) => new Date(`${d}T04:00:00.000Z`);

const POST = {
  slug: "visitors-rental-apartment-lahore",
  title: "Can I have visitors in a Lahore rental apartment?",
  excerpt:
    "Daytime visitors are allowed at every apartment. Anyone sleeping over goes on the booking, because Hotel Eye registration is law. The headcounts and the rules, before you book.",
  // Left blank on purpose. A written SEO title is absolute and skips the
  // site's "%s · Yolu" template, which is what puts the brand in the tab.
  // The post title is already 49 characters and reads as a search query.
  seoTitle: "",
  seoDescription:
    "Daytime visitors are allowed at every Yolu apartment in Lahore. Anyone staying the night goes on the booking under Hotel Eye. Headcounts, and what to ask.",
  headKeyword: "visitors rental apartment Lahore",
  longTailKeywords: [
    "can friends visit my rental apartment Lahore",
    "overnight guest rules Lahore short stay",
    "how many guests allowed apartment Lahore",
    "Hotel Eye overnight guest registration Lahore",
    "party allowed apartment Lahore",
    "apartment visitor rules Lahore 2027",
    "short stay apartment house rules Lahore 2027",
  ],
  audience:
    "Someone who has booked a Lahore apartment and wants to know whether friends can visit, daytime or overnight, before it becomes an awkward conversation at reception",
  keyPoints: [
    "Policy source is src/data/policies.ts, owner confirmed 6 Nov 2026: visitors allowed at all apartments, some allow parties, most allow smoking.",
    "The real line is visiting versus sleeping. Overnight is a Hotel Eye registration question under the Punjab Information of Temporary Residents Act 2015, not a house rule.",
    "Occupancy stated as beds and bathrooms, not as strictness: 3 / 4 / 7 / 9.",
    "A gathering and a party are treated as separate questions, per the brief.",
    "States plainly that we do not own or run the buildings and do not set entry rules. Required by the Ads position and it is also the honest answer.",
    "STILL OPEN: per-building visitor sign-in procedure and late-entry hours. The post routes those to a message rather than inventing a table.",
  ],
  internalLinks: [
    "/contact",
    "/blog/room-for-a-couple-in-lahore",
    "/blog/booking-lahore-apartment-whatsapp-checklist",
  ],
  coverImage: "/images/blog/visitors-rental-apartment-lahore.webp",
  imageAlts: [
    "An open front door seen from inside a bright apartment hallway, with afternoon light falling across the floor and a pair of shoes beside the mat",
  ],
  publishedAt: at9am("2026-12-15"),
};

async function main() {
  const rows = (await db.select().from(apartments)) as { slug: string; published: boolean }[];
  const live = new Set(rows.filter((a) => a.published).map((a) => a.slug));

  let problems = 0;
  for (const m of body.matchAll(/\{(price|nights|monthly):([a-z0-9-]+)(?::(\d+))?\}/g)) {
    if (!live.has(m[2])) {
      console.log(`  ! token ${m[0]} has no published unit`);
      problems++;
    }
  }
  if (!body.startsWith("<p>")) {
    console.log("  ! body does not start with <p>");
    problems++;
  }

  // A link to a post that is not published yet, or goes live later than this
  // one, 404s for every reader in the gap and nothing on the page shows it.
  for (const m of body.matchAll(/href="\/blog\/([a-z0-9-]+)"/g)) {
    const [target] = await db.select().from(posts).where(eq(posts.slug, m[1])).limit(1);
    if (!target || target.status !== "published") {
      console.log(`  ! links to /blog/${m[1]}, which is not published`);
      problems++;
    } else if (target.publishedAt && target.publishedAt > POST.publishedAt) {
      console.log(
        `  ! links to /blog/${m[1]}, live ${target.publishedAt.toISOString().slice(0, 10)}, after this post`,
      );
      problems++;
    }
  }

  const dashes = body.match(/—|–| - /g);
  if (dashes) {
    console.log(`  ! ${dashes.length} dash(es) in copy`);
    problems++;
  }
  // We are not Airbnb and never say we are. This caught the old head keyword.
  const brand = [POST.title, POST.excerpt, POST.seoDescription, body, ...POST.longTailKeywords]
    .join(" ")
    .match(/airbnb/gi);
  if (brand) {
    console.log(`  ! ${brand.length} mention(s) of Airbnb`);
    problems++;
  }
  // Google truncates a description around 160 characters.
  if (POST.seoDescription.length > 165) {
    console.log(`  ! description is ${POST.seoDescription.length} characters`);
    problems++;
  }
  if (problems) {
    console.log(`\nAborting: ${problems} problem(s) found above.`);
    process.exit(1);
  }

  const words = body.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  console.log(`\n${apply ? "APPLYING" : "DRY RUN"}  (now: ${new Date().toISOString()})\n`);

  const [existing] = await db.select().from(posts).where(eq(posts.slug, POST.slug)).limit(1);
  if (!existing) {
    console.log(`  ! ${POST.slug}: no row with this slug`);
    process.exit(1);
  }

  console.log(`  ${POST.slug}`);
  console.log(`      ${existing.status} -> published, ${words} words, scheduled ${POST.publishedAt.toISOString().slice(0, 10)}`);
  console.log(`      head keyword: "${existing.headKeyword}" -> "${POST.headKeyword}"`);
  console.log(`      title: ${POST.title.length} chars, description: ${POST.seoDescription.length} chars`);

  if (apply) {
    await db
      .update(posts)
      .set({
        title: POST.title,
        body,
        excerpt: POST.excerpt,
        headKeyword: POST.headKeyword,
        longTailKeywords: POST.longTailKeywords,
        audience: POST.audience,
        keyPoints: POST.keyPoints,
        internalLinks: POST.internalLinks,
        seoTitle: POST.seoTitle,
        seoDescription: POST.seoDescription,
        coverImage: POST.coverImage,
        imageAlts: POST.imageAlts,
        status: "published",
        publishedAt: POST.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(posts.slug, POST.slug));
  }

  console.log(apply ? "\nDone. It appears on its own on 15 December." : "\nDry run. Re-run with --apply.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
