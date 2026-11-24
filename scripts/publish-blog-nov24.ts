/**
 * Publishes two posts now and queues three more on a weekly calendar, then
 * backfills the cover images, alt text and the one missing meta description
 * on the posts that were already live.
 *
 * The three queued posts are written in full and set to "published" with a
 * future publishedAt. getPublishedPosts only returns rows whose date has
 * passed, so each one appears on its own day with nothing left running.
 *
 * Bodies live beside this file in content/posts/ so the HTML stays readable
 * and diffable rather than buried in a string literal.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/publish-blog-nov24.ts [--apply]
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { posts, apartments } from "../src/db/schema";

const apply = process.argv.includes("--apply");
/**
 * Writes only the posts whose date has already passed.
 *
 * The future-dated posts rely on the date filter in getPublishedPosts. Until
 * that code is actually deployed, production still selects on status alone,
 * so writing a future-dated "published" row there would put all of them live
 * at once. Run with this flag before the deploy, and without it after.
 */
const liveOnly = process.argv.includes("--live-only");
const DIR = join(process.cwd(), "content", "posts");
const body = (f: string) => readFileSync(join(DIR, f), "utf8").trim();

/** 9am Pakistan time on the given day. */
const at9am = (d: string) => new Date(`${d}T04:00:00.000Z`);

type Update = {
  slug: string;
  title: string;
  file: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  headKeyword: string;
  longTailKeywords: string[];
  coverImage: string;
  imageAlts: string[];
  publishedAt: Date;
};

const UPDATES: Update[] = [
  {
    slug: "lahore-wedding-guest-apartments",
    title: "Where to put forty wedding guests in Lahore",
    file: "wedding.html",
    excerpt:
      "Punjab wedding halls close at 10pm by law. How many apartments a Lahore wedding party actually needs, who goes where, and what buildings will not allow.",
    seoTitle: "Wedding Accommodation Lahore: Apartments for Guests",
    seoDescription:
      "Punjab wedding halls close at 10pm by law. How many apartments a Lahore wedding party actually needs, who goes where, and what buildings will not allow.",
    headKeyword: "wedding accommodation Lahore",
    longTailKeywords: [
      "apartments for wedding guests Lahore",
      "family accommodation Lahore wedding December",
      "book multiple apartments Lahore wedding",
      "where to put baraat guests Lahore",
      "wedding guest apartments DHA Lahore",
    ],
    coverImage: "/images/blog/lahore-wedding-guest-apartments.webp",
    imageAlts: [
      "Embroidered red and gold wedding outfits hanging in a sunlit apartment bedroom beside an open suitcase",
    ],
    publishedAt: at9am("2026-11-24"),
  },
  {
    slug: "dha-phase-4-vs-5-vs-6-where-to-stay",
    title: "DHA Phase 4, 5 or 6: which one to actually stay in",
    file: "dha.html",
    excerpt:
      "Phase 5 to walk to food, Phase 4 for quiet and space, and why we have no apartments in Phase 6. An honest guide to picking a DHA phase to stay in.",
    seoTitle: "Where to Stay in DHA Lahore: Phase 4 vs 5 vs 6",
    seoDescription:
      "Phase 5 to walk to food, Phase 4 for quiet and space, and why we have no apartments in Phase 6. An honest guide to picking a DHA phase to stay in.",
    headKeyword: "where to stay in DHA Lahore",
    longTailKeywords: [
      "DHA Phase 5 vs Phase 6 Lahore",
      "best DHA phase to stay Lahore",
      "DHA Phase 4 Lahore area guide",
      "quietest area DHA Lahore",
      "DHA Lahore apartment which phase",
    ],
    coverImage: "/images/blog/dha-phase-4-vs-5-vs-6-where-to-stay.webp",
    imageAlts: [
      "A wide tree-lined residential boulevard in DHA Lahore at golden hour, lined with low-rise apartment buildings",
    ],
    publishedAt: at9am("2026-11-24"),
  },
  {
    slug: "lahore-smog-season-honest-guide",
    title: "Lahore's smog season, honestly",
    file: "smog.html",
    excerpt:
      "What a Lahore winter is actually like: when smog peaks, which masks work, how it delays flights and trips the grid, and who should reconsider the trip.",
    seoTitle: "Lahore Smog Season: An Honest Visitor's Guide",
    seoDescription:
      "What a Lahore winter is actually like: when smog peaks, which masks work, how it delays flights and trips the grid, and who should reconsider the trip.",
    headKeyword: "Lahore smog season",
    longTailKeywords: [
      "visiting Lahore in winter smog",
      "Lahore air quality November December",
      "is it safe to travel to Lahore in winter",
      "Lahore AQI winter travel",
      "staying in Lahore during smog season",
    ],
    coverImage: "/images/blog/lahore-smog-season-honest-guide.webp",
    imageAlts: [
      "Apartment towers fading into thick grey winter smog over Lahore, with a pale sun barely visible",
    ],
    publishedAt: at9am("2026-12-01"),
  },
  {
    slug: "load-shedding-lahore-what-stays-on",
    title: "Load-shedding in Lahore: what stays on, and for how long",
    file: "loadshedding.html",
    excerpt:
      "Lahore load-shedding changes month to month. The five questions to ask any building about backup power, and why the generator matters more than the area.",
    seoTitle: "Load-Shedding in Lahore: What Stays On",
    seoDescription:
      "Lahore load-shedding changes month to month. The five questions to ask any building about backup power, and why the generator matters more than the area.",
    headKeyword: "load shedding Lahore",
    longTailKeywords: [
      "Lahore load shedding schedule today",
      "backup power apartment Lahore",
      "generator UPS apartment Lahore",
      "does load shedding affect DHA Lahore",
      "electricity in Lahore for visitors",
    ],
    coverImage: "/images/blog/load-shedding-lahore-what-stays-on.webp",
    imageAlts: [
      "A warmly lamp-lit apartment living room at dusk with the city dark beyond the window",
    ],
    publishedAt: at9am("2026-12-08"),
  },
  {
    slug: "landing-at-lahore-airport-getting-to-dha",
    title: "Landing at Lahore airport at 3am and getting to DHA in one piece",
    file: "airport.html",
    excerpt:
      "SIM, cash, Careem or prepaid taxi, and the one thing that actually strands people at 4am. A practical guide to a late-night arrival at Lahore airport.",
    seoTitle: "Lahore Airport to DHA: A 3am Arrival Guide",
    seoDescription:
      "SIM, cash, Careem or prepaid taxi, and the one thing that actually strands people at 4am. A practical guide to a late-night arrival at Lahore airport.",
    headKeyword: "Lahore airport to DHA",
    longTailKeywords: [
      "Lahore airport taxi to DHA cost",
      "Careem from Lahore airport",
      "late night arrival Lahore apartment",
      "SIM card Lahore airport arrivals",
      "Allama Iqbal airport to Gulberg",
    ],
    coverImage: "/images/blog/landing-at-lahore-airport-getting-to-dha.webp",
    imageAlts: [
      "An empty Lahore road at night seen through a car windscreen, lit by orange street lights",
    ],
    publishedAt: at9am("2026-12-15"),
  },
];

/** Cover art and alt text for posts that were already live. Blanks only. */
const BACKFILL: Record<string, { coverImage?: string; imageAlts?: string[]; seoDescription?: string }> = {
  "booking-lahore-apartment-whatsapp-checklist": {
    coverImage: "/images/blog/booking-lahore-apartment-whatsapp-checklist.webp",
    imageAlts: ["A phone, apartment keys and a notebook on a pale wooden table beside a bright window"],
  },
  "is-it-safe-for-a-woman-to-stay-alone-in-lahore": {
    coverImage: "/images/blog/is-it-safe-for-a-woman-to-stay-alone-in-lahore.webp",
    imageAlts: ["The entrance hall of a serviced apartment at night, with a bolted front door and a single suitcase beside it"],
  },
  "room-for-a-couple-in-lahore": {
    coverImage: "/images/blog/room-for-a-couple-in-lahore.webp",
    imageAlts: ["A neatly made bed with white linen and two cups of tea on the bedside table in morning light"],
  },
  "what-serviced-actually-means-lahore": {
    coverImage: "/images/blog/what-serviced-actually-means-lahore.webp",
    imageAlts: ["Freshly folded white towels stacked on a crisply made bed in a serviced apartment"],
  },
  "gold-crest-or-penta-square-where-to-stay": {
    imageAlts: ["A furnished living room in a Lahore apartment tower with daylight through a wide window"],
  },
  "serviced-apartment-vs-hotel-lahore-cost": {
    seoDescription:
      "What ten nights in Lahore actually costs in a serviced apartment against a hotel, with the kitchen, the laundry and the extras nobody quotes counted in.",
  },
};

async function main() {
  const live = new Set(
    ((await db.select().from(apartments)) as { slug: string; published: boolean }[])
      .filter((a) => a.published)
      .map((a) => a.slug),
  );

  // A price token pointing at an unpublished unit silently renders
  // "on request". Catch that here instead of discovering it on the page.
  let problems = 0;
  for (const u of UPDATES) {
    const html = body(u.file);
    for (const m of html.matchAll(/\{(price|nights|monthly):([a-z0-9-]+)(?::(\d+))?\}/g)) {
      if (!live.has(m[2])) {
        console.log(`  ! ${u.slug}: token ${m[0]} has no published unit`);
        problems++;
      }
    }
    if (!html.startsWith("<p>")) console.log(`  ! ${u.slug}: body does not start with <p>`);
    // A post may not link to a post that goes live after it does. The link
    // would 404 for everyone who reads it in between, and the gap is
    // invisible until someone clicks it in that window.
    for (const m of html.matchAll(/href="\/blog\/([a-z0-9-]+)"/g)) {
      const target = UPDATES.find((x) => x.slug === m[1]);
      if (target && target.publishedAt > u.publishedAt) {
        console.log(
          `  ! ${u.slug}: links to ${m[1]}, which goes live ` +
            `${target.publishedAt.toISOString().slice(0, 10)}, after this post`,
        );
        problems++;
      }
    }
    const dashes = html.match(/—|–| - /g);
    if (dashes) console.log(`  ! ${u.slug}: ${dashes.length} dash(es) in copy`);
  }
  if (problems) {
    console.log(`\nAborting: ${problems} problem(s) found above.`);
    process.exit(1);
  }

  const now = new Date();
  console.log(`\n${apply ? "APPLYING" : "DRY RUN"}  (now: ${now.toISOString()})\n`);

  console.log("Posts written and scheduled");
  for (const u of UPDATES) {
    const [existing] = await db.select().from(posts).where(eq(posts.slug, u.slug)).limit(1);
    if (!existing) {
      console.log(`  ! ${u.slug}: no row with this slug, skipping`);
      continue;
    }
    const html = body(u.file);
    const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
    const future = u.publishedAt > now;
    if (liveOnly && future) {
      console.log(`  ${u.slug}`);
      console.log(`      held: needs the date filter deployed first`);
      continue;
    }
    const due = future ? `scheduled ${u.publishedAt.toISOString().slice(0, 10)}` : "LIVE NOW";
    console.log(`  ${u.slug}`);
    console.log(`      ${existing.status} -> published, ${words} words, ${due}`);
    if (apply) {
      await db
        .update(posts)
        .set({
          title: u.title,
          body: html,
          excerpt: u.excerpt,
          seoTitle: u.seoTitle,
          seoDescription: u.seoDescription,
          headKeyword: u.headKeyword,
          longTailKeywords: u.longTailKeywords,
          coverImage: u.coverImage,
          imageAlts: u.imageAlts,
          status: "published",
          publishedAt: u.publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(posts.slug, u.slug));
    }
  }

  console.log("\nBackfill on posts already live");
  for (const [slug, fix] of Object.entries(BACKFILL)) {
    const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (!row) {
      console.log(`  ! ${slug}: not found`);
      continue;
    }
    const set: Record<string, unknown> = {};
    if (fix.coverImage && !row.coverImage) set.coverImage = fix.coverImage;
    if (fix.imageAlts && row.imageAlts.length === 0) set.imageAlts = fix.imageAlts;
    if (fix.seoDescription && !row.seoDescription) set.seoDescription = fix.seoDescription;
    if (Object.keys(set).length === 0) {
      console.log(`  ${slug}: nothing to fill`);
      continue;
    }
    console.log(`  ${slug}: ${Object.keys(set).join(", ")}`);
    if (apply) {
      await db
        .update(posts)
        .set({ ...set, updatedAt: new Date() })
        .where(eq(posts.slug, slug));
    }
  }

  console.log(apply ? "\nDone. Press Save in /admin to flush the page cache." : "\nDry run. Re-run with --apply.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
