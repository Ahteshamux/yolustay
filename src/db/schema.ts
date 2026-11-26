import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Everything editable from the admin lives here: buildings, apartments and
 * blog posts. Cars and security services stay in src/data/*.ts — they change
 * once or twice a year and are easier to edit as code.
 */

/**
 * The towers we host in. Kept in the database rather than a code file so the
 * photo and copy can be changed from the admin, the same as an apartment.
 *
 * Apartments point here by slug rather than by id: the slug is what appears
 * in the URL, and matching on it keeps the two editable independently.
 */
export const buildings = pgTable("buildings", {
  id: uuid("id").primaryKey().defaultRandom(),

  /** URL segment — /buildings/<slug>. Must be unique. */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),

  /** e.g. "DHA Phase 5", "Gulberg". */
  area: text("area").notNull().default(""),
  city: text("city").notNull().default("Lahore"),

  /** One-line pitch shown on cards. */
  blurb: text("blurb").notNull().default(""),
  /** Longer copy for the building page. */
  about: text("about").notNull().default(""),
  /** Things within reach — sells the location. */
  nearby: jsonb("nearby").$type<string[]>().notNull().default([]),

  image: text("image").notNull().default(""),
  /** Alt text for the photo above. One entry, kept as an array so every
   * table's SEO panel reads and writes the same shape. */
  imageAlts: jsonb("image_alts").$type<string[]>().notNull().default([]),

  /* ── SEO ──
   * Editable from the admin's SEO panel. Every one of these is optional:
   * empty means "use the sensible default", which is resolved in one place,
   * src/lib/seo.ts, so the fallback the editor is promised in the preview is
   * literally the same string the page renders.
   */

  /** The phrase this page is meant to rank for. Guidance only — never rendered. */
  seoFocusKeyword: text("seo_focus_keyword").notNull().default(""),
  /** Overrides <title>. */
  seoTitle: text("seo_title").notNull().default(""),
  /** Overrides <meta name="description">. */
  seoDescription: text("seo_description").notNull().default(""),
  /** Overrides the on-page <h1> when it should differ from the title. */
  seoH1: text("seo_h1").notNull().default(""),

  /** Lower numbers sort first. */
  sortOrder: integer("sort_order").notNull().default(0),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const apartments = pgTable("apartments", {
  id: uuid("id").primaryKey().defaultRandom(),

  /** URL segment — /apartments/<slug>. Must be unique. */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),

  /** Matches a slug in the buildings table. */
  buildingSlug: text("building_slug").notNull(),

  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(1),
  guests: integer("guests").notNull().default(2),
  /** Square feet. */
  area: integer("area").notNull().default(0),

  pricePkr: integer("price_pkr").notNull().default(0),
  priceUsd: integer("price_usd").notNull().default(0),

  summary: text("summary").notNull().default(""),
  description: text("description").notNull().default(""),

  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  /** Alt text, positionally aligned with the images above. */
  imageAlts: jsonb("image_alts").$type<string[]>().notNull().default([]),

  /* ── SEO ──
   * Editable from the admin's SEO panel. Every one of these is optional:
   * empty means "use the sensible default", which is resolved in one place,
   * src/lib/seo.ts, so the fallback the editor is promised in the preview is
   * literally the same string the page renders.
   */

  /** The phrase this page is meant to rank for. Guidance only — never rendered. */
  seoFocusKeyword: text("seo_focus_keyword").notNull().default(""),
  /** Overrides <title>. */
  seoTitle: text("seo_title").notNull().default(""),
  /** Overrides <meta name="description">. */
  seoDescription: text("seo_description").notNull().default(""),
  /** Overrides the on-page <h1> when it should differ from the title. */
  seoH1: text("seo_h1").notNull().default(""),

  /** Shows on the home page. */
  featured: boolean("featured").notNull().default(false),
  /** Optional brand-red ribbon, e.g. "Most booked". */
  badge: text("badge"),

  /** Unpublish to hide a unit without deleting it. */
  published: boolean("published").notNull().default(true),

  /** Lower numbers sort first within a listing grid. */
  sortOrder: integer("sort_order").notNull().default(0),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const posts = pgTable(
  "posts",
  {
  id: uuid("id").primaryKey().defaultRandom(),

  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),

  /** The post itself, as simple HTML. Empty until written. */
  body: text("body").notNull().default(""),

  /** Editorial brief, carried through so it's visible while writing. */
  headKeyword: text("head_keyword").notNull().default(""),
  longTailKeywords: jsonb("long_tail_keywords").$type<string[]>().notNull().default([]),
  audience: text("audience").notNull().default(""),
  keyPoints: jsonb("key_points").$type<string[]>().notNull().default([]),
  internalLinks: jsonb("internal_links").$type<string[]>().notNull().default([]),

  /** "planned" is invisible to visitors and to search engines. */
  status: text("status", { enum: ["planned", "published"] })
    .notNull()
    .default("planned"),

  /** Publish date, set when status flips to published. */
  publishedAt: timestamp("published_at", { withTimezone: true }),

  /** Cover image, optional. */
  coverImage: text("cover_image"),
  /** Alt text for the cover image above. One entry, kept as an array so every
   * table's SEO panel reads and writes the same shape. */
  imageAlts: jsonb("image_alts").$type<string[]>().notNull().default([]),

  /* ── SEO ──
   * Editable from the admin's SEO panel. Every one of these is optional:
   * empty means "use the sensible default", which is resolved in one place,
   * src/lib/seo.ts, so the fallback the editor is promised in the preview is
   * literally the same string the page renders.
   */

  /** The phrase this page is meant to rank for. Guidance only — never rendered. */
  seoFocusKeyword: text("seo_focus_keyword").notNull().default(""),
  /** Overrides <title>. */
  seoTitle: text("seo_title").notNull().default(""),
  /** Overrides <meta name="description">. */
  seoDescription: text("seo_description").notNull().default(""),
  /** Overrides the on-page <h1> when it should differ from the title. */
  seoH1: text("seo_h1").notNull().default(""),

    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // The enum above is TypeScript-only; this enforces it in the database too,
    // so a bad write can never make a post invisible-but-not-planned.
    check("posts_status_check", sql`${table.status} IN ('planned', 'published')`),
  ],
);

/**
 * Retired: the business no longer rents cars. Nothing reads this table. It stays
 * defined until the table is dropped, 30 days after launch, so a schema push
 * cannot remove the data early.
 */
export const cars = pgTable("cars", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull().default("Sedan"),
  pricePkr: integer("price_pkr").notNull().default(0),
  priceUsd: integer("price_usd").notNull().default(0),
  seats: integer("seats").notNull().default(4),
  /** Free text, e.g. "2022 / 2025". */
  modelYears: text("model_years").notNull().default(""),
  withDriver: boolean("with_driver").notNull().default(true),
  image: text("image").notNull().default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Retired with the private security service. Nothing reads this table. It stays
 * defined until it is dropped, 30 days after launch.
 */
export const securityPhotos = pgTable("security_photos", {
  slug: text("slug").primaryKey(),
  image: text("image").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * SEO overrides for the fixed pages — home, /apartments, /contact and the
 * rest. Keyed by route, because those pages are React files rather than rows
 * and so have nothing else to hang an id on.
 *
 * A missing row, or an empty field, means "use the copy written in
 * src/data/pages.ts". Only what has actually been overridden is stored, so
 * the defaults stay editable in code and stay visible in the diff.
 */
export const pageSeo = pgTable("page_seo", {
  /** The route this describes, e.g. "/" or "/contact". */
  path: text("path").primaryKey(),

  /** The phrase this page should rank for. Guidance only — never rendered. */
  seoFocusKeyword: text("seo_focus_keyword").notNull().default(""),
  /** Overrides <title>. */
  seoTitle: text("seo_title").notNull().default(""),
  /** Overrides <meta name="description">. */
  seoDescription: text("seo_description").notNull().default(""),

  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * The admin account.
 *
 * The password lived in an environment variable, which meant changing it was
 * a redeploy and a 161-character copy-paste. Here it can be changed from the
 * admin panel itself, the same way an apartment is edited.
 *
 * Only the scrypt hash is stored — never the password. The session signing
 * key stays in the environment, because a secret that signs cookies has no
 * business being readable from the database it protects.
 */
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: text("username").notNull().unique(),
  /** scrypt, stored as "<salt-hex>:<key-hex>". */
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Guests we have invoiced, one row per email address.
 *
 * Keyed on the email rather than on a name or CNIC: names are typed by hand
 * and arrive spelled three ways, while CNIC is optional and foreign guests
 * do not have one. The email is the thing we actually send to, so it is the
 * thing worth being unique.
 *
 * The consequence, which is deliberate: a guest invoiced without an email
 * gets no row here. Their invoice is still recorded in `invoices` with a null
 * customerId, so nothing is lost — they simply do not appear in the customer
 * list until an invoice is sent to an address.
 */
export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),

  /** Lowercased and trimmed before it is stored, so one guest is one row. */
  email: text("email").notNull().unique(),

  /** As last typed on an invoice. The newest spelling wins. */
  name: text("name").notNull(),

  phone: text("phone"),

  /*
   * No CNIC here, deliberately.
   *
   * It stays on the invoice row, where it is part of the financial and legal
   * trail. The privacy policy promises ID documents are used for nothing
   * beyond the Hotel Eye guest registration, and this is the table a
   * marketing export reads, so a national ID number has no business in it.
   */

  /**
   * Whether this guest agreed to hear from us about anything other than their
   * own booking, which is what an advertising list needs.
   *
   * Off until somebody actually says yes. It is not implied by having booked:
   * the email was given to receive an invoice, and Google Customer Match puts
   * the burden of having disclosed the ads use on the advertiser, not on
   * Google. An export reads this column, so an unanswered guest is simply
   * never uploaded.
   */
  marketingConsent: boolean("marketing_consent").notNull().default(false),
  /** When they agreed, which is the part that has to be evidenced later. */
  consentAt: timestamp("consent_at", { withTimezone: true }),
  /** How they agreed, e.g. "WhatsApp 2026-12-02" or "asked at check-in". */
  consentSource: text("consent_source"),

  /** Free text for the owner. Never rendered on the website. */
  notes: text("notes").notNull().default(""),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Every invoice the Slack command has produced, whether or not it was
 * emailed. Until now the PDF in Slack was the only record, which meant no
 * way to answer "what did we charge this guest in March".
 *
 * Money is stored in whole rupees as integers. Invoices are PKR only and
 * rounded to the rupee when drawn, so a float would add drift without
 * adding precision.
 *
 * Dates are kept as YYYY-MM-DD text, matching src/lib/invoice/model.ts: a
 * check-in is a calendar day, and a timestamp would shift it across zones.
 */
export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),

  /**
   * The number printed on the PDF, e.g. "YS-1127-MAK". Not unique: it is
   * built from the date and the guest's initials, so invoicing the same
   * guest twice in one day repeats it. The id is the identity.
   */
  invoiceNo: text("invoice_no").notNull(),

  /** "stay" when both dates are known, "token" for a refundable token. */
  kind: text("kind").notNull(),

  /** Null when the invoice was made without an email address. */
  customerId: uuid("customer_id").references(() => customers.id, {
    onDelete: "set null",
  }),

  /** Copied, not joined: what the PDF said, even if the customer is renamed. */
  guestName: text("guest_name").notNull(),
  email: text("email"),
  cnic: text("cnic"),
  building: text("building").notNull(),
  unitType: text("unit_type").notNull(),

  checkInDate: text("check_in_date"),
  checkOutDate: text("check_out_date"),
  /** Null on a token receipt, where the dates are not fixed yet. */
  nights: integer("nights"),

  nightlyRate: integer("nightly_rate").notNull(),
  /** Null on a token receipt: the total depends on dates nobody has set. */
  totalAmount: integer("total_amount"),
  received: integer("received").notNull().default(0),
  balance: integer("balance"),

  /** "not_sent" when no address was given, else "sent" or "failed". */
  emailStatus: text("email_status").notNull().default("not_sent"),
  /** The transport's complaint, kept so a failure can be diagnosed later. */
  emailError: text("email_error"),
  emailedAt: timestamp("emailed_at", { withTimezone: true }),

  /** Slack member ID of whoever ran /invoice, for "who sent this". */
  createdBySlackUser: text("created_by_slack_user"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check("invoices_kind", sql`${t.kind} in ('stay', 'token')`),
  check(
    "invoices_email_status",
    sql`${t.emailStatus} in ('not_sent', 'sent', 'failed')`,
  ),
]);

export type AdminUserRow = typeof adminUsers.$inferSelect;
export type CustomerRow = typeof customers.$inferSelect;
export type NewCustomerRow = typeof customers.$inferInsert;
export type InvoiceRow = typeof invoices.$inferSelect;
export type NewInvoiceRow = typeof invoices.$inferInsert;
export type PageSeoRow = typeof pageSeo.$inferSelect;
export type NewPageSeoRow = typeof pageSeo.$inferInsert;
export type BuildingRow = typeof buildings.$inferSelect;
export type NewBuildingRow = typeof buildings.$inferInsert;
export type ApartmentRow = typeof apartments.$inferSelect;
export type NewApartmentRow = typeof apartments.$inferInsert;
export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
