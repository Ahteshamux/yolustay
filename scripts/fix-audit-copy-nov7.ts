/**
 * Copy fixes from the 7 Nov 2026 SEO audit that live in the database:
 *
 * - Removes "Airbnb" from visible copy (brand rule): three apartment
 *   descriptions and two blog posts. The posts keep their argument (book
 *   through a platform or directly, and know which rules apply) with the
 *   platform left unnamed. Link URLs in the sources list are unchanged;
 *   only their visible text is.
 * - Removes the airport pickup promise from the Gold Crest or Penta Square
 *   post. Yolu does not offer pickup (src/data/policies.ts), and the FAQ,
 *   How booking works and the homepage all say so.
 *
 * Prices, slugs, photos, WhatsApp links and SEO keywords are not touched.
 * Writes a backup to ~/Desktop/Yolu Assets first. Each replacement must match
 * exactly once or the run stops before anything is written. Afterwards, Save
 * each changed row in /admin (or wait up to an hour) and purge the CDN.
 *
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-audit-copy-nov7.ts          # dry run
 *   npx tsx --env-file-if-exists=.env.local scripts/fix-audit-copy-nov7.ts --apply
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";

const APPLY = process.argv.includes("--apply");

type Edit = [column: string, from: string, to: string];

const APARTMENTS: Record<string, Edit[]> = {
  "1bhk-zameen-aurum": [
    [
      "description",
      "If you are comparing an Airbnb-style rental in Lahore with a serviced apartment,",
      "If you are comparing a private rental in Lahore with a serviced apartment,",
    ],
  ],
  "zameen-opal-studio-star-lights-dark-theme": [
    [
      "description",
      "it suits up to three guests looking for an Airbnb-style apartment in Lahore with a bit of theatre,",
      "it suits up to three guests looking for a private apartment in Lahore with a bit of theatre,",
    ],
  ],
  "gold-crest-studio-suite": [
    [
      "description",
      "For anyone weighing a luxury Airbnb-style apartment in DHA against a hotel,",
      "For anyone weighing a luxury private apartment in DHA against a hotel,",
    ],
  ],
};

const POSTS: Record<string, Edit[]> = {
  "gold-crest-or-penta-square-where-to-stay": [
    [
      "body",
      "It tells us when your car needs to be at arrivals, which for the 3am crowd is the whole game.",
      "It tells us when to expect you, so the flat is ready however late you land, which for the 3am crowd is the whole game.",
    ],
  ],
  "booking-lahore-apartment-whatsapp-checklist": [
    [
      "body",
      "If you're booking through Airbnb instead, payment should stay on Airbnb's own platform. Being asked to move an Airbnb booking's payment to WhatsApp is itself a warning sign, not a shortcut. Airbnb generally handles reservation payments through its own system for a reason.",
      "If you're booking through a booking platform instead, payment should stay on that platform. Being asked to move a platform booking's payment to WhatsApp is itself a warning sign, not a shortcut. Platforms handle reservation payments through their own systems for a reason.",
    ],
  ],
  "serviced-apartment-vs-hotel-lahore-cost": [
    [
      "body",
      "One visitor asked whether they should use a hotel or Airbnb while trying to stay near Old Lahore and the railway station.",
      "One visitor asked whether they should use a hotel or a rental apartment while trying to stay near Old Lahore and the railway station.",
    ],
    [
      "body",
      "Another traveller said they were avoiding Airbnb because of scam and safety concerns,",
      "Another traveller said they were avoiding apartments booked online because of scam and safety concerns,",
    ],
    ["body", "<h2>Apartment, Airbnb, or direct operator?</h2>", "<h2>Apartment, booking platform, or direct operator?</h2>"],
    [
      "body",
      `"Airbnb" is a platform.`,
      `"Booking platform" is the website or app you book through.`,
    ],
    [
      "body",
      "Airbnb itself warns guests not to take bookings or pre-booking communication off-platform because doing so can remove platform protections and increase fraud risk. Airbnb also bans indoor security cameras in listings, while allowing limited disclosed outdoor devices under its policy. Those rules are useful if you book through Airbnb. They are not proof that every Lahore apartment outside Airbnb is unsafe, and they are not Yolu's rules. They are platform rules.",
      "The large booking platforms warn guests not to take bookings or pre-booking communication off-platform, because doing so can remove platform protections and increase fraud risk. Some also ban indoor security cameras in listings, while allowing limited disclosed outdoor devices. Those rules are useful if you book through that platform. They are not proof that every Lahore apartment booked directly is unsafe, and they are not Yolu's rules. They are platform rules.",
    ],
    [
      "body",
      `compare a hotel against a real serviced apartment, not against the word "Airbnb."`,
      "compare a hotel against a real serviced apartment, not against whatever a listing calls itself.",
    ],
    [
      "body",
      ">Reddit: Hotels and Airbnb in Lahore</a>: used for reader questions around hotel versus Airbnb and areas to stay.",
      ">Reddit: hotels and apartments in Lahore</a>: used for reader questions around hotel versus apartment and areas to stay.",
    ],
    [
      "body",
      ">Airbnb off-platform policy</a> and <a",
      ">A booking platform's off-platform policy</a> and <a",
    ],
    [
      "body",
      ">Airbnb camera policy</a>:",
      ">camera policy</a>:",
    ],
  ],
};

type Row = Record<string, unknown> & { slug: string };

function plan(table: string, rows: readonly Row[], edits: Record<string, Edit[]>) {
  const updates: { table: string; slug: string; values: Record<string, string> }[] = [];
  for (const [slug, list] of Object.entries(edits)) {
    const row = rows.find((r) => r.slug === slug);
    if (!row) throw new Error(`${table}: no row for ${slug}`);
    const values: Record<string, string> = {};
    for (const [column, from, to] of list) {
      const current = values[column] ?? String(row[column] ?? "");
      if (current.split(from).length !== 2) {
        throw new Error(`${table}/${slug}/${column}: expected one match for "${from}"`);
      }
      values[column] = current.replace(from, to);
      console.log(`${slug} [${column}]\n  - ${from}\n  + ${to}`);
    }
    updates.push({ table, slug, values });
  }
  return updates;
}

function leftovers(updates: ReturnType<typeof plan>) {
  for (const { slug, values } of updates) {
    for (const [column, text] of Object.entries(values)) {
      // Link URLs (reddit.com/r/airbnbpakistan, airbnb.com/help) are sources,
      // not copy; only text a reader sees is checked.
      const visible = text.replace(/<[^>]+>/g, " ");
      if (/airbnb/i.test(visible)) console.warn(`  ! ${slug} [${column}] still shows "Airbnb"`);
      if (/[—–]| - /.test(visible)) console.warn(`  ! ${slug} [${column}] has a long or spaced dash`);
    }
  }
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 20 });

  const [apartments, posts] = await Promise.all([
    sql<Row[]>`select * from apartments`,
    sql<Row[]>`select * from posts`,
  ]);

  const updates = [...plan("apartments", apartments, APARTMENTS), ...plan("posts", posts, POSTS)];
  leftovers(updates);
  console.log(`\n${updates.length} rows to update.`);

  if (!APPLY) {
    console.log("\nDry run. Nothing was changed. Add --apply to write.");
    await sql.end();
    return;
  }

  const dir = join(homedir(), "Desktop", "Yolu Assets", "db-backups");
  mkdirSync(dir, { recursive: true });
  const backup = join(dir, `audit-copy-nov7-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(backup, JSON.stringify({ apartments, posts }, null, 2));
  console.log(`Backup written: ${backup}`);

  await sql.begin(async (tx) => {
    for (const { table, slug, values } of updates) {
      await tx`update ${tx(table)} set ${tx(values)}, updated_at = now() where slug = ${slug}`;
    }
  });

  console.log("\nApplied.");
  await sql.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
