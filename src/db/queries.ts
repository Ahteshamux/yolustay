import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import {
  adminUsers,
  apartments,
  buildings,
  cars,
  securityPhotos,
  pageSeo,
  posts,
  type NewApartmentRow,
  type NewBuildingRow,
  type NewCarRow,
  type NewPageSeoRow,
  type NewPostRow,
  type PageSeoRow,
} from "./schema";

/* ── Buildings ────────────────────────────────────────────────────── */

export async function getBuildings() {
  if (!process.env.DATABASE_URL) return [];
  return db.select().from(buildings).orderBy(asc(buildings.sortOrder), asc(buildings.name));
}

export async function getBuildingBySlug(slug: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(buildings).where(eq(buildings.slug, slug)).limit(1);
  return row;
}

export async function getBuildingById(id: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(buildings).where(eq(buildings.id, id)).limit(1);
  return row;
}

export async function createBuilding(values: NewBuildingRow) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db.insert(buildings).values(values).returning();
  return row;
}

export async function updateBuilding(id: string, values: Partial<NewBuildingRow>) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db
    .update(buildings)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(buildings.id, id))
    .returning();
  return row;
}

export async function deleteBuilding(id: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.delete(buildings).where(eq(buildings.id, id));
}

/** How many apartments point at a building — a delete guard, and admin info. */
export async function countApartmentsInBuilding(slug: string) {
  if (!process.env.DATABASE_URL) return 0;
  const rows = await db
    .select({ id: apartments.id })
    .from(apartments)
    .where(eq(apartments.buildingSlug, slug));
  return rows.length;
}

/* ── Apartments: public reads ─────────────────────────────────────── */

export async function getPublishedApartments() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(apartments)
    .where(eq(apartments.published, true))
    .orderBy(asc(apartments.sortOrder), asc(apartments.pricePkr));
}

export async function getFeaturedApartments() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(apartments)
    .where(and(eq(apartments.published, true), eq(apartments.featured, true)))
    .orderBy(asc(apartments.sortOrder), asc(apartments.pricePkr));
}

export async function getApartmentBySlug(slug: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db
    .select()
    .from(apartments)
    .where(and(eq(apartments.slug, slug), eq(apartments.published, true)))
    .limit(1);
  return row;
}

export async function getApartmentsByBuilding(buildingSlug: string) {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(apartments)
    .where(
      and(eq(apartments.published, true), eq(apartments.buildingSlug, buildingSlug)),
    )
    .orderBy(asc(apartments.sortOrder), asc(apartments.pricePkr));
}

/* ── Apartments: admin ────────────────────────────────────────────── */

/** Includes unpublished units — admin only. */
export async function getAllApartments() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(apartments)
    .orderBy(asc(apartments.sortOrder), desc(apartments.createdAt));
}

export async function getApartmentById(id: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(apartments).where(eq(apartments.id, id)).limit(1);
  return row;
}

export async function createApartment(values: NewApartmentRow) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db.insert(apartments).values(values).returning();
  return row;
}

export async function updateApartment(id: string, values: Partial<NewApartmentRow>) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db
    .update(apartments)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(apartments.id, id))
    .returning();
  return row;
}

export async function deleteApartment(id: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.delete(apartments).where(eq(apartments.id, id));
}

/* ── Posts: public reads ──────────────────────────────────────────── */

export async function getPublishedPosts() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt));
}

export async function getPostBySlug(slug: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
    .limit(1);
  return row;
}

/* ── Posts: admin ─────────────────────────────────────────────────── */

/** Includes planned posts — admin only. */
export async function getAllPosts() {
  if (!process.env.DATABASE_URL) return [];
  return db.select().from(posts).orderBy(desc(posts.createdAt));
}

export async function getPostById(id: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return row;
}

export async function createPost(values: NewPostRow) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db.insert(posts).values(values).returning();
  return row;
}

export async function updatePost(id: string, values: Partial<NewPostRow>) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db
    .update(posts)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();
  return row;
}

export async function deletePost(id: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.delete(posts).where(eq(posts.id, id));
}

/* ── Admin account ────────────────────────────────────────────────── */

/** The stored admin, or undefined when none has been set up yet. */
export async function getAdminUser(username: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username))
    .limit(1);
  return row;
}

/** Creates the account on first run, replaces the password after that. */
export async function setAdminPassword(username: string, passwordHash: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db
    .insert(adminUsers)
    .values({ username, passwordHash })
    .onConflictDoUpdate({
      target: adminUsers.username,
      set: { passwordHash, updatedAt: new Date() },
    })
    .returning();
  return row;
}

/* ── Cars ─────────────────────────────────────────────────────────── */

/** Everything on /rent-a-car, in display order. */
export async function getPublishedCars() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(cars)
    .where(eq(cars.published, true))
    .orderBy(asc(cars.sortOrder), asc(cars.pricePkr));
}

/** Includes hidden cars — admin only. */
export async function getAllCars() {
  if (!process.env.DATABASE_URL) return [];
  return db.select().from(cars).orderBy(asc(cars.sortOrder), asc(cars.name));
}

export async function getCarById(id: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(cars).where(eq(cars.id, id)).limit(1);
  return row;
}

export async function createCar(values: NewCarRow) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db.insert(cars).values(values).returning();
  return row;
}

export async function updateCar(id: string, values: Partial<NewCarRow>) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db
    .update(cars)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(cars.id, id))
    .returning();
  return row;
}

export async function deleteCar(id: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.delete(cars).where(eq(cars.id, id));
}

/* ── Security photos ──────────────────────────────────────────────── */

/** slug → uploaded photo, for the services defined in src/data/security.ts. */
export async function getSecurityPhotos() {
  if (!process.env.DATABASE_URL) return {} as Record<string, string>;
  const rows = await db.select().from(securityPhotos);
  return Object.fromEntries(rows.filter((r) => r.image).map((r) => [r.slug, r.image]));
}

export async function setSecurityPhoto(slug: string, image: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db
    .insert(securityPhotos)
    .values({ slug, image })
    .onConflictDoUpdate({
      target: securityPhotos.slug,
      set: { image, updatedAt: new Date() },
    });
}

/* ── Fixed-page SEO ───────────────────────────────────────────────── */

/**
 * Overrides for the pages that are code rather than rows, keyed by route.
 *
 * Returned as a map so a page can look up its own row without a query per
 * page — there are only ever a handful of rows, and the whole set is read
 * through the Next cache anyway.
 */
export async function getPageSeo() {
  if (!process.env.DATABASE_URL) return {} as Record<string, PageSeoRow>;
  const rows = await db.select().from(pageSeo);
  return Object.fromEntries(rows.map((r) => [r.path, r]));
}

export async function setPageSeo(
  path: string,
  values: Pick<NewPageSeoRow, "seoFocusKeyword" | "seoTitle" | "seoDescription">,
) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db
    .insert(pageSeo)
    .values({ path, ...values })
    .onConflictDoUpdate({
      target: pageSeo.path,
      set: { ...values, updatedAt: new Date() },
    });
}
