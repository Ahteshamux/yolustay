/**
 * Queues the visa post for 22 December, and repoints two cover images.
 *
 * The cover fixes are the reason the /blog cards looked half broken:
 *  - serviced-apartment-vs-hotel-lahore-cost pointed at a 1.1 MB PNG on a
 *    page where every other cover is a 60 to 280 KB WebP. Now a 97 KB WebP.
 *  - gold-crest-or-penta-square pointed at Supabase, a second origin outside
 *    Cloudflare and outside the build-time image manifest. Now local.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-blog-dec22.ts [--apply]
 */
import { existsSync, readFileSync } from "node:fs";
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
const body = readFileSync(join(process.cwd(), "content", "posts", "visa.html"), "utf8").trim();
const at9am = (d: string) => new Date(`${d}T04:00:00.000Z`);

/** Covers moved off a heavy PNG and off the remote storage host. */
const RECOVER: Record<string, string> = {
  "serviced-apartment-vs-hotel-lahore-cost": "/images/blog/serviced-apartment-vs-hotel-lahore-cost.webp",
  "gold-crest-or-penta-square-where-to-stay": "/images/blog/gold-crest-or-penta-square-where-to-stay.webp",
};

const POST = {
  slug: "pakistan-tourist-visa-hotel-booking",
  title: "Pakistan wants a hotel booking before it gives you a visa",
  excerpt:
    "The tourist visa needs accommodation booked before you apply, and takes 7 to 10 working days. How to satisfy the form without putting money at risk.",
  seoTitle: "",
  seoDescription:
    "A Pakistan tourist visa requires hotel booking details up front and takes 7 to 10 working days. How to book for the application without risking money.",
  headKeyword: "Pakistan tourist visa hotel booking",
  longTailKeywords: [
    "do I need hotel booking for Pakistan visa",
    "Pakistan tourist visa processing time",
    "Pakistan visa required documents tourist",
    "Pakistan e-visa accommodation proof",
    "refundable booking for Pakistan visa application",
    "Pakistan tourist visa 2027",
    "Pakistan visa requirements 2027",
  ],
  audience:
    "A foreign passport holder, usually diaspora in the UK, US or Canada, about to apply for a Pakistan tourist visa and stuck on the accommodation requirement",
  keyPoints: [
    "Verified on visa.nadra.gov.pk, 27 Nov 2026: entry tourist visa requires photograph, passport, hotel booking details. Single entry up to 3 months.",
    "Processing 7 to 10 working days; Afghan and Somali passports 4 weeks; extension about 2 weeks.",
    "Sent back for review restarts the clock from resubmission, and cancels after 7 days without resubmission. This is the detail nobody writes about.",
    "Arrivals context reported from the Ministry of Inter-Provincial Coordination: ~2.1m in 2024, ~2.2m in 2025, Afghanistan largest source, then UK, US, Iran, Canada.",
    "Makes no claim that an apartment booking will be accepted by any given mission, and refuses to issue confirmations for stays not actually booked.",
    "The 100% refund at 24h+ before check-in is the answer to the sequencing trap, stated from policies.ts.",
  ],
  internalLinks: ["/contact", "/blog/serviced-apartment-vs-hotel-lahore-cost"],
  coverImage: "/images/blog/pakistan-tourist-visa-hotel-booking.webp",
  imageAlts: [
    "A closed navy passport on a pale wooden desk beside printed documents, reading glasses and a cup of coffee in window light",
  ],
  publishedAt: at9am("2026-12-22"),
};

async function main() {
  const liveUnits = new Set(
    ((await db.select().from(apartments)) as { slug: string; published: boolean }[])
      .filter((a) => a.published)
      .map((a) => a.slug),
  );

  let problems = 0;
  const fail = (m: string) => {
    console.log(`  ! ${m}`);
    problems++;
  };

  for (const m of body.matchAll(/\{(price|nights|monthly):([a-z0-9-]+)(?::(\d+))?\}/g)) {
    if (!liveUnits.has(m[2])) fail(`token ${m[0]} has no published unit`);
  }
  if (!body.startsWith("<p>")) fail("body does not start with <p>");
  for (const m of body.matchAll(/href="\/blog\/([a-z0-9-]+)"/g)) {
    const [t] = await db.select().from(posts).where(eq(posts.slug, m[1])).limit(1);
    if (!t || t.status !== "published") fail(`links to /blog/${m[1]}, not published`);
    else if (t.publishedAt && t.publishedAt > POST.publishedAt) fail(`links to /blog/${m[1]}, live after this post`);
  }
  const dashes = body.match(/—|–| - /g);
  if (dashes) fail(`${dashes.length} dash(es) in copy`);
  if (/airbnb/i.test(body + POST.title + POST.excerpt)) fail("mentions Airbnb");
  if (POST.seoDescription.length > 165) fail(`description is ${POST.seoDescription.length} characters`);
  if (!existsSync("public" + POST.coverImage)) fail(`cover image file missing: ${POST.coverImage}`);
  for (const path of Object.values(RECOVER)) {
    if (!existsSync("public" + path)) fail(`replacement cover missing: ${path}`);
  }
  if (problems) {
    console.log(`\nAborting: ${problems} problem(s) found above.`);
    process.exit(1);
  }

  const words = body.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  console.log(`\n${apply ? "APPLYING" : "DRY RUN"}\n`);

  const [existing] = await db.select().from(posts).where(eq(posts.slug, POST.slug)).limit(1);
  console.log(`  ${POST.slug}`);
  console.log(`      ${existing ? `${existing.status} -> published` : "new row, published"}, ${words} words, scheduled 2026-12-22`);
  console.log(`      title ${POST.title.length} chars, description ${POST.seoDescription.length} chars`);

  const fields = {
    title: POST.title, body, excerpt: POST.excerpt,
    headKeyword: POST.headKeyword, longTailKeywords: POST.longTailKeywords,
    audience: POST.audience, keyPoints: POST.keyPoints, internalLinks: POST.internalLinks,
    seoTitle: POST.seoTitle, seoDescription: POST.seoDescription,
    coverImage: POST.coverImage, imageAlts: POST.imageAlts,
    status: "published" as const, publishedAt: POST.publishedAt, updatedAt: new Date(),
  };
  if (apply) {
    if (existing) await db.update(posts).set(fields).where(eq(posts.slug, POST.slug));
    else await db.insert(posts).values({ slug: POST.slug, ...fields });
  }

  console.log("\nCover image repoints");
  for (const [slug, path] of Object.entries(RECOVER)) {
    const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (!row) { console.log(`  ! ${slug}: not found`); continue; }
    if (row.coverImage === path) { console.log(`  ${slug}: already correct`); continue; }
    console.log(`  ${slug}`);
    console.log(`      ${row.coverImage}`);
    console.log(`   -> ${path}`);
    if (apply) await db.update(posts).set({ coverImage: path, updatedAt: new Date() }).where(eq(posts.slug, slug));
  }

  console.log(apply ? "\nDone." : "\nDry run. Re-run with --apply.");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
