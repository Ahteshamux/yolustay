/**
 * Writes post 21 from the editorial calendar and queues it for 8 December.
 *
 * There is no row for this one yet, so unlike the November script this one
 * inserts when the slug is missing and updates when it is not. Running it
 * twice is safe and leaves the same row either way.
 *
 * The date does the publishing. getPublishedPosts only returns rows whose
 * publishedAt has passed, so this row sits invisible until 8 December at 9am
 * Pakistan time and then appears with nothing running anywhere.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-blog-dec8.ts [--apply]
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
const body = readFileSync(join(process.cwd(), "content", "posts", "rates.html"), "utf8").trim();

/** 9am Pakistan time on the given day. */
const at9am = (d: string) => new Date(`${d}T04:00:00.000Z`);

const POST = {
  slug: "lahore-apartment-rates-per-night",
  title: "What PKR 12,000 a night actually gets you in Lahore",
  excerpt:
    "Two studios at the same price, one twice the size of the other. The real rate ladder for Lahore apartments, and the point where paying more stops buying you anything.",
  seoTitle: "Apartment Rates in Lahore Per Night: What Each Tier Buys",
  seoDescription:
    "Two studios at the same price, one twice the size of the other. The real rate ladder for Lahore apartments, and the point where paying more stops buying you anything.",
  headKeyword: "apartment rates Lahore per night",
  longTailKeywords: [
    "apartment price per night Lahore",
    "how much is an apartment in Lahore per night",
    "cheap apartment Lahore nightly rate",
    "two bedroom apartment Lahore price per night",
    "serviced apartment Lahore rates",
  ],
  audience:
    "Someone comparing several Lahore apartment listings at different prices, trying to work out which one is actually the deal",
  internalLinks: [
    "/apartments",
    "/blog/serviced-apartment-vs-hotel-lahore-cost",
    "/blog/dha-phase-4-vs-5-vs-6-where-to-stay",
  ],
  coverImage: "/images/blog/lahore-apartment-rates-per-night.webp",
  imageAlts: [
    "An empty furnished living room in a Lahore apartment, pale wood floor and a grey sofa, with late afternoon light falling through a tall window",
  ],
  publishedAt: at9am("2026-12-08"),
};

async function main() {
  const rows = (await db.select().from(apartments)) as { slug: string; published: boolean }[];
  const live = new Set(rows.filter((a) => a.published).map((a) => a.slug));

  // A price token pointing at an unpublished unit silently renders
  // "on request". Catch that here instead of discovering it on the page.
  let problems = 0;
  for (const m of body.matchAll(/\{(price|nights|monthly):([a-z0-9-]+)(?::(\d+))?\}/g)) {
    if (!live.has(m[2])) {
      console.log(`  ! token ${m[0]} has no published unit`);
      problems++;
    }
  }
  if (!body.startsWith("<p>")) console.log("  ! body does not start with <p>");

  // A post may not link to a post that goes live after it does, or to one
  // that is not published at all. Either way the link 404s for the reader
  // and nothing on the page shows it.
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
  if (problems) {
    console.log(`\nAborting: ${problems} problem(s) found above.`);
    process.exit(1);
  }

  const words = body.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  console.log(`\n${apply ? "APPLYING" : "DRY RUN"}  (now: ${new Date().toISOString()})\n`);

  const [existing] = await db.select().from(posts).where(eq(posts.slug, POST.slug)).limit(1);
  const fields = {
    title: POST.title,
    body,
    excerpt: POST.excerpt,
    headKeyword: POST.headKeyword,
    longTailKeywords: POST.longTailKeywords,
    audience: POST.audience,
    internalLinks: POST.internalLinks,
    seoTitle: POST.seoTitle,
    seoDescription: POST.seoDescription,
    coverImage: POST.coverImage,
    imageAlts: POST.imageAlts,
    status: "published" as const,
    publishedAt: POST.publishedAt,
    updatedAt: new Date(),
  };

  console.log(`  ${POST.slug}`);
  console.log(
    `      ${existing ? `${existing.status} -> published` : "new row, published"}, ` +
      `${words} words, scheduled ${POST.publishedAt.toISOString().slice(0, 10)}`,
  );

  if (apply) {
    if (existing) {
      await db.update(posts).set(fields).where(eq(posts.slug, POST.slug));
    } else {
      await db.insert(posts).values({ slug: POST.slug, ...fields });
    }
  }

  console.log(apply ? "\nDone. It appears on its own on 8 December." : "\nDry run. Re-run with --apply.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
