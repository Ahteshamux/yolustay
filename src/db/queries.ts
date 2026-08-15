import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { apartments, posts, type NewApartmentRow, type NewPostRow } from "./schema";

/* ── Apartments: public reads ─────────────────────────────────────── */

export async function getPublishedApartments() {
  return db
    .select()
    .from(apartments)
    .where(eq(apartments.published, true))
    .orderBy(asc(apartments.sortOrder), asc(apartments.pricePkr));
}

export async function getFeaturedApartments() {
  return db
    .select()
    .from(apartments)
    .where(and(eq(apartments.published, true), eq(apartments.featured, true)))
    .orderBy(asc(apartments.sortOrder), asc(apartments.pricePkr));
}

export async function getApartmentBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(apartments)
    .where(and(eq(apartments.slug, slug), eq(apartments.published, true)))
    .limit(1);
  return row;
}

export async function getApartmentsByBuilding(buildingSlug: string) {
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
  return db
    .select()
    .from(apartments)
    .orderBy(asc(apartments.sortOrder), desc(apartments.createdAt));
}

export async function getApartmentById(id: string) {
  const [row] = await db.select().from(apartments).where(eq(apartments.id, id)).limit(1);
  return row;
}

export async function createApartment(values: NewApartmentRow) {
  const [row] = await db.insert(apartments).values(values).returning();
  return row;
}

export async function updateApartment(id: string, values: Partial<NewApartmentRow>) {
  const [row] = await db
    .update(apartments)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(apartments.id, id))
    .returning();
  return row;
}

export async function deleteApartment(id: string) {
  await db.delete(apartments).where(eq(apartments.id, id));
}

/* ── Posts: public reads ──────────────────────────────────────────── */

export async function getPublishedPosts() {
  return db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt));
}

export async function getPostBySlug(slug: string) {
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
  return db.select().from(posts).orderBy(desc(posts.createdAt));
}

export async function getPostById(id: string) {
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return row;
}

export async function createPost(values: NewPostRow) {
  const [row] = await db.insert(posts).values(values).returning();
  return row;
}

export async function updatePost(id: string, values: Partial<NewPostRow>) {
  const [row] = await db
    .update(posts)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();
  return row;
}

export async function deletePost(id: string) {
  await db.delete(posts).where(eq(posts.id, id));
}
