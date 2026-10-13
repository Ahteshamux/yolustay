/**
 * Copies the starter content in src/data/*.ts into the database.
 *
 * Safe to run more than once: existing rows are matched by slug and updated
 * rather than duplicated, so nothing you have edited in the admin panel gets
 * a second copy. Cars go further and are only ever inserted — a car already
 * in the database keeps the rate and photo it was given there.
 *
 *   npm run db:seed
 */
import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  apartments as apartmentsTable,
  cars as carsTable,
  posts as postsTable,
} from "./schema";
import { apartments as seedApartments } from "@/data/apartments";
import { posts as seedPosts } from "@/data/blog";
import { cars as seedCars } from "@/data/cars";

async function seedApartmentRows() {
  let created = 0;
  let updated = 0;

  for (const [index, a] of seedApartments.entries()) {
    const values = {
      slug: a.slug,
      name: a.name,
      buildingSlug: a.buildingSlug,
      bedrooms: a.bedrooms,
      bathrooms: a.bathrooms,
      guests: a.guests,
      area: a.area,
      pricePkr: a.pricePkr,
      priceUsd: a.priceUsd,
      summary: a.summary,
      description: a.description,
      amenities: [...a.amenities],
      images: [...a.images],
      featured: a.featured ?? false,
      badge: a.badge ?? null,
      published: true,
      sortOrder: index,
    };

    const [existing] = await db
      .select({ id: apartmentsTable.id })
      .from(apartmentsTable)
      .where(eq(apartmentsTable.slug, a.slug))
      .limit(1);

    if (existing) {
      await db
        .update(apartmentsTable)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(apartmentsTable.id, existing.id));
      updated++;
    } else {
      await db.insert(apartmentsTable).values(values);
      created++;
    }
  }

  return { created, updated };
}

async function seedPostRows() {
  let created = 0;
  let updated = 0;

  for (const p of seedPosts) {
    const values = {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      body: p.body ?? "",
      headKeyword: p.headKeyword,
      longTailKeywords: [...p.longTailKeywords],
      audience: p.audience,
      internalLinks: [...p.internalLinks],
      status: p.status,
      publishedAt: p.date ? new Date(p.date) : null,
      coverImage: p.coverImage ?? null,
      imageAlts: [...(p.imageAlts ?? [])],
    };

    const [existing] = await db
      .select({ id: postsTable.id, status: postsTable.status })
      .from(postsTable)
      .where(eq(postsTable.slug, p.slug))
      .limit(1);

    if (existing) {
      // Never overwrite a post you have already written and published.
      if (existing.status === "published") continue;
      await db
        .update(postsTable)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(postsTable.id, existing.id));
      updated++;
    } else {
      await db.insert(postsTable).values(values);
      created++;
    }
  }

  return { created, updated };
}

async function seedCarRows() {
  let created = 0;
  let skipped = 0;

  for (const [index, c] of seedCars.entries()) {
    const [existing] = await db
      .select({ id: carsTable.id })
      .from(carsTable)
      .where(eq(carsTable.slug, c.slug))
      .limit(1);

    // A car already in the database is one the admin panel owns — its rate,
    // photo and published flag stay exactly as they were set there.
    if (existing) {
      skipped++;
      continue;
    }

    await db.insert(carsTable).values({
      slug: c.slug,
      name: c.name,
      category: c.category,
      pricePkr: c.pricePkr,
      priceUsd: c.priceUsd,
      seats: c.seats,
      modelYears: c.modelYears,
      withDriver: c.withDriver,
      image: c.image,
      published: true,
      sortOrder: index,
    });
    created++;
  }

  return { created, skipped };
}

async function main() {
  const a = await seedApartmentRows();
  const p = await seedPostRows();
  const c = await seedCarRows();

  console.log(`apartments — created ${a.created}, updated ${a.updated}`);
  console.log(`posts      — created ${p.created}, updated ${p.updated}`);
  console.log(`cars       — created ${c.created}, left alone ${c.skipped}`);
  console.log("done");
  process.exit(0);
}

main().catch((error) => {
  console.error("seed failed:", error);
  process.exit(1);
});
