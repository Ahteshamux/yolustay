/**
 * Google Ads compliance wording in the database, 20 Oct 2026. The code side
 * is in the same commit.
 *
 * The account was suspended in Sept 2026 for looking like an official site for
 * a real-estate development. Yolu rents out its own whole apartments inside
 * these buildings; it does not manage the buildings. So:
 *
 *   - /buildings title: "Apartment Buildings We Manage" → "Apartment Buildings"
 *   - what-serviced post: "all seven buildings we manage" → the live building
 *     count ({buildings}) and our own apartments, not the buildings
 *   - gold-crest-or-penta post: "We manage apartments in both" → "We have our
 *     own apartments in both", and "you only know from managing them" (the
 *     towers) → from looking after apartments inside them
 *   - two posts quoted Yolu prices that no longer existed, and a "duplex 2-bed"
 *     that never did. They now name real units and use {price:…} tokens, which
 *     the blog page fills with the current rate (src/lib/postFigures.ts).
 *
 *   - 1bhk-zameen-aurum description: "comparing an Airbnb in Lahore" →
 *     "an Airbnb-style rental", so the copy never reads as Airbnb itself.
 *     The two descriptions that already say "Airbnb-style" are left alone.
 *
 * The "🔥Most booked" and "🔥TRENDING" badges stay: the owner confirmed them.
 *
 * Post updatedAt is left alone, as tidy-listing-seo.ts did: the prices are
 * now live, so the date a reader sees should not jump for a wording fix.
 *
 * Deploy the code first: before it, the blog would print the tokens literally.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/compliance-copy-oct20.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/compliance-copy-oct20.ts --apply
 *
 * The backup goes to ~/Desktop/Yolu Assets/db-backups, not into the repo.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings, pageSeo, posts } from "../src/db/schema";
import { fillPostFigures } from "../src/lib/postFigures";

const apply = process.argv.includes("--apply");

const PAGE_TITLE = { path: "/buildings", seoTitle: "Apartment Buildings in Lahore | Yolu Stay" };

const unit = (slug: string, label: string) =>
  `<li><strong><a href="/apartments/${slug}">${label}</a></strong> — PKR {price:${slug}}/night × 30 = PKR {nights:${slug}:30}. Monthly rate: roughly PKR {monthly:${slug}}.</li>`;

const row = (slug: string, label: string, note: string) =>
  `<tr><td><a href="/apartments/${slug}">${label}</a></td><td>PKR {price:${slug}}</td><td>PKR {nights:${slug}:10}</td><td>${note}</td></tr>`;

/** Apartment slug → [exact old text, new text] in its description. */
const APARTMENT_DESCRIPTIONS: Record<string, [string, string]> = {
  "1bhk-zameen-aurum": [
    "If you are comparing an Airbnb in Lahore with a serviced apartment",
    "If you are comparing an Airbnb-style rental in Lahore with a serviced apartment",
  ],
};

/** slug → field → [exact old text, new text]. Each old text must occur exactly once. */
const POSTS: Record<string, Partial<Record<"body" | "excerpt", [string, string][]>>> = {
  "what-serviced-actually-means-lahore": {
    body: [
      [
        `across all <a href="/buildings">seven buildings</a> we manage.`,
        `across all {buildings} <a href="/buildings">buildings where we have apartments</a>. We manage our own apartments inside them; each building is run by its own management.`,
      ],
    ],
  },
  "gold-crest-or-penta-square-where-to-stay": {
    excerpt: [["We manage apartments in both", "We have our own apartments in both"]],
    body: [
      ["We manage apartments in both", "We have our own apartments in both"],
      [
        "it's the kind of thing you only know from managing them.",
        "it's the kind of thing you only learn from looking after apartments inside them.",
      ],
    ],
  },
  "furnished-apartment-lahore-one-month": {
    body: [
      [
        "Each of these is a live nightly rate, multiplied by 30, with our standard monthly discount applied — a flat 10 to 15 percent off, confirmed and consistent across buildings. The nightly price can move; this is what these specific listings work out to as of writing.",
        "Each of these is the listing's current nightly rate, multiplied by 30, with our standard monthly discount applied: a flat 10 to 15 percent off, consistent across buildings. The figures update with the listings, so they are always today's rates.",
      ],
      [
        `<li><strong>Studio, Zameen Opal, Johar Town</strong> — PKR 9,500/night × 30 = PKR 285,000. Monthly rate: roughly PKR 242,000–256,500.</li>
<li><strong>1-bedroom, Penta Square, DHA Phase 5</strong> — PKR 14,500/night × 30 = PKR 435,000. Monthly rate: roughly PKR 369,750–391,500.</li>
<li><strong>1-bedroom, Gold Crest, DHA Phase 4</strong> — PKR 15,800/night × 30 = PKR 474,000. Monthly rate: roughly PKR 402,900–426,600.</li>
<li><strong>2-bedroom, Zameen Opal, Johar Town</strong> — PKR 15,000/night × 30 = PKR 450,000. Monthly rate: roughly PKR 382,500–405,000.</li>`,
        [
          unit("zameen-opal-studio-apartment", "Studio, Zameen Opal, Johar Town"),
          unit("penta-square-one-bed-apartment-dha", "1-bedroom, Penta Square, DHA Phase 5"),
          unit("gold-crest-duplex-2-bed", "1-bedroom, Gold Crest, DHA Phase 4"),
          unit("zameen-opal-apartment-2bhk", "2-bedroom, Zameen Opal, Johar Town"),
        ].join("\n"),
      ],
    ],
  },
  "serviced-apartment-vs-hotel-lahore-cost": {
    body: [
      [
        `<tr><td>Yolu Gold Crest 2-bed</td><td>PKR 19,999</td><td>PKR 199,990</td><td>One apartment for up to 5 guests, kitchen, living room, housekeeping.</td></tr>
<tr><td>Yolu Gold Crest duplex 2-bed</td><td>PKR 27,999</td><td>PKR 279,990</td><td>More space, two floors, two bathrooms, family layout.</td></tr>
<tr><td>Yolu Penta Square 3-bed</td><td>PKR 34,999</td><td>PKR 349,990</td><td>Works for larger families where hotel rooms multiply quickly.</td></tr>`,
        [
          row("2bhk-gold-crest-apartment", "Yolu Gold Crest 2-bed", "Two bedrooms in one apartment, with a kitchen, a living room and daily housekeeping."),
          row("3bhk-cozy-vibe-apartment", "Yolu Penta Square 3-bed", "Three bedrooms and three bathrooms; works for larger families where hotel rooms multiply quickly."),
        ].join("\n"),
      ],
    ],
  },
};

async function main() {
  const backup: Record<string, unknown> = {};
  const writes: (() => Promise<unknown>)[] = [];
  const live = await db.select().from(apartments).where(eq(apartments.published, true));
  // The count /buildings shows: buildings with at least one published unit.
  const buildingCount = (await db.select().from(buildings)).filter((b) =>
    live.some((a) => a.buildingSlug === b.slug),
  ).length;
  const fill = (html: string) => fillPostFigures(html, live, buildingCount);

  const [page] = await db.select().from(pageSeo).where(eq(pageSeo.path, PAGE_TITLE.path));
  if (!page) throw new Error("/buildings page_seo row not found");
  console.log(`PAGE /buildings seoTitle\n    - ${page.seoTitle}\n    + ${PAGE_TITLE.seoTitle}`);
  backup.pageSeo = { path: page.path, seoTitle: page.seoTitle };
  writes.push(() => db.update(pageSeo).set({ seoTitle: PAGE_TITLE.seoTitle, updatedAt: new Date() }).where(eq(pageSeo.path, PAGE_TITLE.path)));

  backup.apartments = [];
  for (const [slug, [from, to]] of Object.entries(APARTMENT_DESCRIPTIONS)) {
    const [apt] = await db.select().from(apartments).where(eq(apartments.slug, slug));
    if (!apt) throw new Error(`apartment ${slug} not found`);
    const n = apt.description.split(from).length - 1;
    if (n !== 1) throw new Error(`${slug}.description: expected the old text once, found ${n}`);
    console.log(`APT ${slug} description\n    - ${from}\n    + ${to}`);
    (backup.apartments as unknown[]).push({ slug, description: apt.description });
    const description = apt.description.replace(from, to);
    writes.push(() => db.update(apartments).set({ description, updatedAt: new Date() }).where(eq(apartments.id, apt.id)));
  }

  backup.posts = [];
  for (const [slug, fields] of Object.entries(POSTS)) {
    const [post] = await db.select().from(posts).where(eq(posts.slug, slug));
    if (!post) throw new Error(`post ${slug} not found`);
    const next: Partial<Record<"body" | "excerpt", string>> = {};
    for (const [field, pairs] of Object.entries(fields) as ["body" | "excerpt", [string, string][]][]) {
      let text = post[field];
      for (const [from, to] of pairs) {
        const n = text.split(from).length - 1;
        if (n !== 1) throw new Error(`${slug}.${field}: expected the old text once, found ${n}: ${from.slice(0, 60)}`);
        text = text.replace(from, to);
        console.log(`POST ${slug} ${field}\n    - ${from.replace(/\s+/g, " ")}\n    + ${fill(to).replace(/\s+/g, " ")}`);
      }
      next[field] = text;
    }
    // Every token must resolve to a live unit, or the post would say "on request".
    const rendered = fill(next.body ?? "");
    if (rendered.includes("on request") && !post.body.includes("on request")) throw new Error(`${slug}: a token points at an unpublished unit`);
    (backup.posts as unknown[]).push({ slug, excerpt: post.excerpt, body: post.body });
    writes.push(() => db.update(posts).set(next).where(eq(posts.id, post.id)));
  }

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    process.exit(0);
  }
  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `compliance-copy-oct20.backup-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2));
  for (const w of writes) await w();
  console.log(`\nBackup: ${file}\nWritten.`);
  process.exit(0);
}

main();
