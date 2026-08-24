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
 * Only the things you add often live in the database: apartments and blog
 * posts. Buildings, cars and security services stay in src/data/*.ts because
 * they change once or twice a year and are easier to edit as code.
 */

export const apartments = pgTable("apartments", {
  id: uuid("id").primaryKey().defaultRandom(),

  /** URL segment — /apartments/<slug>. Must be unique. */
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),

  /** Matches a slug in src/data/buildings.ts. */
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

  /** Shows on the home page. */
  featured: boolean("featured").notNull().default(false),
  /** Optional yellow ribbon, e.g. "Most booked". */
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

export type AdminUserRow = typeof adminUsers.$inferSelect;
export type ApartmentRow = typeof apartments.$inferSelect;
export type NewApartmentRow = typeof apartments.$inferInsert;
export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
