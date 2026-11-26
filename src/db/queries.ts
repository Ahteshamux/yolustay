import { and, asc, desc, eq, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "./index";
import {
  adminUsers,
  apartments,
  buildings,
  customers,
  invoices,
  pageSeo,
  posts,
  type NewApartmentRow,
  type NewBuildingRow,
  type NewCustomerRow,
  type NewInvoiceRow,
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

/**
 * Posts the public may see.
 *
 * "Published" is two conditions, not one. The status flag says the post is
 * finished; publishedAt says when it is due. A post dated in the future is
 * finished but not yet due, so it stays invisible until its date passes and
 * then appears on its own.
 *
 * That is what makes a publishing calendar possible without a cron job: the
 * schedule lives in the row, so it survives deploys, restarts and anything
 * running on anyone's laptop. A null date means "no embargo, show it", which
 * keeps older rows that predate this behaving exactly as they did.
 *
 * The admin deliberately does not use this. getAllPosts below shows editors
 * every row, scheduled ones included, which is the whole point of a queue.
 */
function publiclyVisible() {
  return and(
    eq(posts.status, "published"),
    or(isNull(posts.publishedAt), lte(posts.publishedAt, new Date())),
  );
}

export async function getPublishedPosts() {
  if (!process.env.DATABASE_URL) return [];
  return db.select().from(posts).where(publiclyVisible()).orderBy(desc(posts.publishedAt));
}

export async function getPostBySlug(slug: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), publiclyVisible()))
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

/* ── Customers and invoices ───────────────────────────────────────── */

/** One address, one row. Stored lowercase so "Ali@x.com" and "ali@x.com" match. */
export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/**
 * Finds the customer for an address, or makes one.
 *
 * The name is refreshed on every invoice, so a guest first saved as "ali
 * khan" becomes "Ali Khan" once it is typed properly. Optional fields are
 * only written when this invoice supplied them: a later invoice without a
 * CNIC must not wipe the CNIC an earlier one recorded.
 */
export async function upsertCustomer(values: { email: string; name: string; phone?: string }) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const email = normaliseEmail(values.email);
  const set: Partial<NewCustomerRow> = { name: values.name, updatedAt: new Date() };
  if (values.phone) set.phone = values.phone;

  // Note what is NOT in `set`: marketingConsent and its two companions. An
  // invoice must never grant consent as a side effect, so a repeat booking
  // leaves an existing answer exactly as the guest gave it.
  const [row] = await db
    .insert(customers)
    .values({ email, name: values.name, phone: values.phone })
    .onConflictDoUpdate({ target: customers.email, set })
    .returning();
  return row;
}

/**
 * Records a guest's answer about marketing. `source` is how they said it, so
 * a consent can be evidenced rather than just asserted.
 *
 * Withdrawing clears the date and the source: keeping "agreed on 2 Dec" next
 * to a No invites somebody to read the row the wrong way later.
 */
export async function setMarketingConsent(
  id: string,
  consent: boolean,
  source?: string,
) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db
    .update(customers)
    .set({
      marketingConsent: consent,
      consentAt: consent ? new Date() : null,
      consentSource: consent ? (source?.trim() || "recorded in admin") : null,
      updatedAt: new Date(),
    })
    .where(eq(customers.id, id));
}

/**
 * The guests who may lawfully be uploaded to an ad platform, and nothing
 * else: no CNIC, no notes, no invoice figures. Only the columns a Customer
 * Match or Custom Audience upload actually reads.
 */
export async function getConsentedCustomers() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select({
      email: customers.email,
      name: customers.name,
      phone: customers.phone,
      consentAt: customers.consentAt,
    })
    .from(customers)
    .where(eq(customers.marketingConsent, true))
    .orderBy(desc(customers.consentAt));
}

export async function recordInvoice(values: NewInvoiceRow) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  const [row] = await db.insert(invoices).values(values).returning();
  return row;
}

/** Marks how the email went, once the send has either worked or failed. */
export async function setInvoiceEmailResult(
  id: string,
  result: { status: "sent" | "failed"; error?: string },
) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db
    .update(invoices)
    .set({
      emailStatus: result.status,
      emailError: result.error ?? null,
      emailedAt: result.status === "sent" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, id));
}

/**
 * The customer list, newest first, each with its invoice tally.
 *
 * Counted in SQL rather than by loading every invoice and grouping in JS,
 * which would read the whole invoice table to render one page.
 */
export async function getCustomersWithTotals() {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select({
      id: customers.id,
      email: customers.email,
      name: customers.name,
      phone: customers.phone,
      notes: customers.notes,
      marketingConsent: customers.marketingConsent,
      consentAt: customers.consentAt,
      createdAt: customers.createdAt,
      invoiceCount: sql<number>`count(${invoices.id})::int`,
      lastInvoiceAt: sql<Date | null>`max(${invoices.createdAt})`,
      totalReceived: sql<number>`coalesce(sum(${invoices.received}), 0)::int`,
    })
    .from(customers)
    .leftJoin(invoices, eq(invoices.customerId, customers.id))
    .groupBy(customers.id)
    .orderBy(desc(customers.createdAt));
}

export async function getCustomerById(id: string) {
  if (!process.env.DATABASE_URL) return undefined;
  const [row] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return row;
}

/** Every invoice for one customer, newest first. */
export async function getInvoicesForCustomer(customerId: string) {
  if (!process.env.DATABASE_URL) return [];
  return db
    .select()
    .from(invoices)
    .where(eq(invoices.customerId, customerId))
    .orderBy(desc(invoices.createdAt));
}

/**
 * Recent invoices, including those made without an email address and so
 * belonging to no customer. Capped because this feeds a screen, not a report.
 */
export async function getRecentInvoices(limit = 100) {
  if (!process.env.DATABASE_URL) return [];
  return db.select().from(invoices).orderBy(desc(invoices.createdAt)).limit(limit);
}

export async function updateCustomerNotes(id: string, notes: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.update(customers).set({ notes, updatedAt: new Date() }).where(eq(customers.id, id));
}

export async function deleteCustomer(id: string) {
  if (!process.env.DATABASE_URL) throw new Error("Database not connected");
  await db.delete(customers).where(eq(customers.id, id));
}
