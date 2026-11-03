/** Run without --apply to review; --apply backs up and updates published HTML atomically. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { and, eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { apartments, buildings, posts } from "../src/db/schema";
import { guideSlugs as g } from "../src/lib/internalLinking";

const additions: Record<string, string> = {
  [g.cost]: '<p>For a shorter visit, browse our <a href="/daily-rental-apartments-lahore">daily apartment rentals in Lahore</a>. If you are choosing between DHA buildings, our <a href="/blog/gold-crest-or-penta-square-where-to-stay">Gold Crest and Penta Square comparison</a> explains the differences.</p>',
  [g.serviced]: '<p>To compare the full cost of a stay, read our <a href="/blog/serviced-apartment-vs-hotel-lahore-cost">hotel versus serviced-apartment cost breakdown for Lahore</a>, including the assumptions behind the figures.</p>',
  [g.monthly]: '<p>Browse our <a href="/monthly-rental-apartments-lahore">monthly rental apartments in Lahore</a> to compare locations and available units. Before sending an advance, use our <a href="/blog/booking-lahore-apartment-whatsapp-checklist">WhatsApp booking checklist</a> to confirm the quote and terms.</p>',
  [g.booking]: '<p>Match the quote to the length of your visit: compare <a href="/daily-rental-apartments-lahore">daily apartment rentals</a> for a short stay or <a href="/monthly-rental-apartments-lahore">monthly apartment stays in Lahore</a> for a longer visit.</p>',
  [g.documents]: '<p>If you will be travelling alone, our <a href="/blog/is-it-safe-for-a-woman-to-stay-alone-in-lahore">guide to privacy and safety for women staying alone in Lahore</a> covers additional questions about the building, access and check-in.</p>',
  [g.safety]: '<p>When comparing locations, you can browse our <a href="/apartments-in-gulberg-lahore">apartments in Gulberg</a> and ask about the exact unit and building access. Use the <a href="/blog/booking-lahore-apartment-whatsapp-checklist">booking checklist</a> to get the price, dates and terms in writing before paying.</p>',
  [g.comparison]: '<p>For other options in the area, browse our <a href="/apartments-in-dha-lahore">apartments in DHA Lahore</a>. Still deciding between an apartment and a hotel? Compare the assumptions in our <a href="/blog/serviced-apartment-vs-hotel-lahore-cost">Lahore hotel and apartment cost guide</a>.</p>',
};

export function improveBody(slug: string, original: string) {
  let body = original;
  if (slug === g.documents) {
    body = body.replace('<a href="/apartments">one-bedroom apartment</a>', '<a href="/1-bedroom-apartments-lahore">one-bedroom apartment</a>');
  }
  if (slug === g.comparison) {
    // Keep the place name; it must not promise a mall destination and open our inventory.
    body = body.replace('<a href="/apartments">Packages Mall</a>', 'Packages Mall');
  }
  if (slug === g.monthly) {
    body = body.replace('>1-bedroom, Gold Crest, DHA Phase 4</a>', '>Gold Crest Studio, DHA Phase 4</a>');
  }
  const addition = additions[slug];
  if (addition && !body.includes(addition)) body = `${body.trimEnd()}\n${addition}`;
  return body;
}

async function main() {
  const published = await db.select().from(posts).where(eq(posts.status, "published"));
  const units = await db.select().from(apartments).where(eq(apartments.published, true));
  const places = await db.select().from(buildings);
  const knownPaths = new Set([
    "/apartments", "/buildings", "/contact", "/studio-apartments-lahore",
    "/1-bedroom-apartments-lahore", "/2-bedroom-apartments-lahore",
    "/monthly-rental-apartments-lahore", "/daily-rental-apartments-lahore",
    "/apartments-in-dha-lahore", "/apartments-in-gulberg-lahore", "/apartments-in-johar-town-lahore",
    ...published.map((p) => `/blog/${p.slug}`),
    ...units.map((u) => `/apartments/${u.slug}`),
    ...places.map((b) => `/buildings/${b.slug}`),
  ]);
  for (const slug of Object.keys(additions)) {
    if (!published.some((p) => p.slug === slug)) throw new Error(`Expected published guide: ${slug}`);
  }
  const goldCrest = units.find((u) => u.slug === "gold-crest-duplex-2-bed");
  // Its display name and bedroom count disagree. Use the exact listing name,
  // without inventing or changing the unit's physical layout.
  if (!goldCrest || goldCrest.name !== "Gold Crest Studio") throw new Error("Recheck Gold Crest unit label against current inventory");

  const changes = published.flatMap((p) => {
    if (!additions[p.slug]) return [];
    const body = improveBody(p.slug, p.body);
    if (improveBody(p.slug, body) !== body) throw new Error(`Non-idempotent edit: ${p.slug}`);
    const internalLinks = [...new Set([...body.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)].map((m) => m[1]))];
    for (const path of internalLinks) {
      if (!knownPaths.has(path)) throw new Error(`Unverified destination ${path} in ${p.slug}`);
    }
    return body === p.body ? [] : [{ post: p, body, internalLinks }];
  });
  const reportDir = join(process.cwd(), "yolustay.com-audit", "internal-linking");
  mkdirSync(reportDir, { recursive: true });
  const preview = join(reportDir, "article-edit-preview.json");
  if (changes.length || !existsSync(preview)) {
    writeFileSync(preview, JSON.stringify(changes.map(({ post, body, internalLinks }) => ({ slug: post.slug, before: post.body, after: body, internalLinks })), null, 2));
  }
  console.log(`Verified ${changes.length} article edits; all destinations resolve to known published content/routes; edits are idempotent.`);
  for (const c of changes) console.log(`${c.post.slug}: ${c.internalLinks.length} unique body destinations`);
  if (!process.argv.includes("--apply")) return;
  if (!changes.length) return;

  const backup = join(tmpdir(), `yolu-internal-linking-${Date.now()}.json`);
  writeFileSync(backup, JSON.stringify(changes.map(({ post }) => post), null, 2), { mode: 0o600 });
  console.log(`Original rows backed up: ${backup}`);
  await db.transaction(async (tx) => {
    for (const c of changes) {
      const updated = await tx.update(posts).set({ body: c.body, internalLinks: c.internalLinks, updatedAt: new Date() })
        .where(and(eq(posts.id, c.post.id), eq(posts.body, c.post.body), eq(posts.status, "published")))
        .returning({ id: posts.id });
      if (updated.length !== 1) throw new Error(`Concurrent edit detected for ${c.post.slug}; rolling back`);
    }
  });
  console.log(`Updated ${changes.length} published articles. Website cache still needs refresh/deployment.`);
}

main().then(() => process.exit(0)).catch((error: unknown) => {
  // Do not print DB connection details from an underlying driver error.
  console.error(error instanceof Error ? error.message.split("\n")[0] : "Internal linking update failed");
  process.exit(1);
});
