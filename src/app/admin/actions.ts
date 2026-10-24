"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  APARTMENTS_TAG,
  BUILDINGS_TAG,
  CARS_TAG,
  PAGE_SEO_TAG,
  POSTS_TAG,
  SECURITY_TAG,
} from "@/db/cached";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSessionUsername, isAuthenticated } from "@/lib/auth";
import { getSitePage } from "@/data/pages";
import { slugify } from "@/lib/format";
import { purgeCdn } from "@/lib/cdnPurge";
import { hashPassword, verifyPassword, MIN_PASSWORD_LENGTH } from "@/lib/password";
import {
  getAdminUser,
  setAdminPassword,
  createBuilding,
  createCar,
  deleteCar,
  updateCar,
  setPageSeo,
  setSecurityPhoto,
  deleteBuilding,
  updateBuilding,
  createApartment,
  createPost,
  deleteApartment,
  deletePost,
  updateApartment,
  updatePost,
} from "@/db/queries";

/**
 * Every action re-checks the session. A server action is a public HTTP
 * endpoint — the fact that its button only renders behind a login is not
 * protection on its own.
 */
async function requireAdmin() {
  if (!(await isAuthenticated())) {
    throw new Error("Not authorised");
  }
}

/** Textarea with one item per line → array, blanks dropped. */
function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ── SEO fields ───────────────────────────────────────────────────── */

/**
 * The shared SEO panel posts the same five names on every form, so it is read
 * the same way on every save.
 *
 * Nothing is rejected for being over the recommended length — the counter in
 * the admin is advice, and a 62-character title is a judgement call, not an
 * error. The caps below are only there so a stray paste cannot put a whole
 * article into a <title>. Empty stays empty: the fallback is resolved when the
 * page renders, by src/lib/seo.ts, not frozen into the row at save time.
 */
/**
 * Collapses runs of whitespace and trims. Names are pasted from WhatsApp and
 * spreadsheets, and "Gold Crest  " with two trailing spaces went on to print
 * "Gold Crest  ?" in FAQ schema and "Gold Crest , DHA" in every alt text and
 * breadcrumb that built on it.
 */
function tidy(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

/** A required name, tidied before it is checked, so "   " still fails. */
const nameField = z.string().transform(tidy).pipe(z.string().min(1, "Name is required").max(120));

const seoSchema = z.object({
  seoFocusKeyword: z.string().max(200),
  seoTitle: z.string().max(300),
  seoDescription: z.string().max(600),
  seoH1: z.string().max(300),
  imageAlts: z.array(z.string().max(300)).max(30),
});

/**
 * Alt text posts one field per photo — `imageAlt-0`, `imageAlt-1` — rather than
 * a textarea of lines, because position is what ties an alt to its photo and a
 * blank line in the middle would be silently dropped, shifting every alt below
 * it onto the wrong image.
 */
function readSeoForm(formData: FormData, imageCount: number) {
  const imageAlts: string[] = [];
  for (let i = 0; i < imageCount; i++) {
    imageAlts.push(String(formData.get(`imageAlt-${i}`) ?? "").trim());
  }

  // Trailing blanks carry no information, and trimming them keeps a listing
  // whose photos were all described and then removed from storing ["", "", ""].
  while (imageAlts.length && !imageAlts[imageAlts.length - 1]) imageAlts.pop();

  return {
    seoFocusKeyword: tidy(String(formData.get("seoFocusKeyword") ?? "")),
    seoTitle: tidy(String(formData.get("seoTitle") ?? "")),
    seoDescription: tidy(String(formData.get("seoDescription") ?? "")),
    seoH1: tidy(String(formData.get("seoH1") ?? "")),
    imageAlts,
  };
}

/**
 * The text to match a database error against.
 *
 * Drizzle wraps the driver's error, and its own message is only ever
 * "Failed query: insert into ..." — the reason lives on `.cause`. Matching
 * String(error) therefore never saw "duplicate key", so every save that hit a
 * slug already in use reported the generic "Could not save. Please try again."
 * instead of naming the address that clashed, which is the one thing that
 * would have told the editor what to change.
 */
function errorText(error: unknown) {
  const seen: string[] = [];
  let current: unknown = error;

  for (let depth = 0; current && depth < 5; depth++) {
    seen.push(String(current));
    current = (current as { cause?: unknown }).cause;
  }

  return seen.join(" | ");
}

/* ── Buildings ────────────────────────────────────────────────────── */

const buildingSchema = z.object({
  slug: z.string().min(1, "Web address is required").max(80),
  name: nameField,
  area: z.string().max(120),
  city: z.string().max(80),
  blurb: z.string().max(300),
  about: z.string().max(4000),
  nearby: z.array(z.string().max(200)).max(20),
  image: z.string().max(500),
  sortOrder: z.coerce.number().int().min(0).max(9999),
}).extend(seoSchema.shape);

export async function saveBuildingAction(
  id: string | null,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();

  const parsed = buildingSchema.safeParse({
    slug: rawSlug ? slugify(rawSlug) : slugify(name),
    name,
    area: String(formData.get("area") ?? ""),
    city: String(formData.get("city") ?? "") || "Lahore",
    blurb: String(formData.get("blurb") ?? ""),
    about: String(formData.get("about") ?? ""),
    nearby: lines(formData.get("nearby")),
    // One photo, but the uploader submits a line per image.
    image: lines(formData.get("image"))[0] ?? "",
    sortOrder: formData.get("sortOrder") || 0,
    ...readSeoForm(formData, 1),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  try {
    if (id) {
      await updateBuilding(id, parsed.data);
    } else {
      await createBuilding(parsed.data);
    }
  } catch (error) {
    const message = errorText(error);
    if (message.includes("buildings_slug_unique") || message.includes("duplicate key")) {
      return { error: `The web address "${parsed.data.slug}" is already used by another building.` };
    }
    return { error: "Could not save. Please try again." };
  }

  updateTag(BUILDINGS_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/buildings");
  revalidatePath(`/buildings/${parsed.data.slug}`);
  revalidatePath("/apartments");
  revalidatePath("/sitemap.xml");
  redirect("/admin/buildings?saved=1");
}

export async function deleteBuildingAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!id) return;

  await deleteBuilding(id);
  updateTag(BUILDINGS_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/buildings");
  revalidatePath("/sitemap.xml");
  redirect("/admin/buildings?deleted=1");
}

/* ── Apartments ───────────────────────────────────────────────────── */

const apartmentSchema = z.object({
  slug: z.string().min(1, "Slug is required").max(80),
  name: nameField,
  buildingSlug: z.string().min(1, "Pick a building"),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  guests: z.coerce.number().int().min(1).max(50),
  area: z.coerce.number().int().min(0).max(100_000),
  pricePkr: z.coerce.number().int().min(0).max(100_000_000),
  priceUsd: z.coerce.number().int().min(0).max(1_000_000),
  summary: z.string().max(300),
  description: z.string().max(8000),
  amenities: z.array(z.string().max(120)).max(60),
  images: z.array(z.string().max(500)).max(30),
  featured: z.boolean(),
  badge: z.string().max(40).nullable(),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
}).extend(seoSchema.shape);

function readApartmentForm(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const images = lines(formData.get("images"));

  return apartmentSchema.safeParse({
    slug: rawSlug ? slugify(rawSlug) : slugify(name),
    name,
    buildingSlug: formData.get("buildingSlug"),
    bedrooms: formData.get("bedrooms"),
    bathrooms: formData.get("bathrooms"),
    guests: formData.get("guests"),
    area: formData.get("area"),
    pricePkr: formData.get("pricePkr"),
    priceUsd: formData.get("priceUsd"),
    summary: String(formData.get("summary") ?? ""),
    description: String(formData.get("description") ?? ""),
    amenities: lines(formData.get("amenities")),
    images,
    featured: formData.get("featured") === "on",
    badge: String(formData.get("badge") ?? "").trim() || null,
    // "Save as draft" overrides the Published toggle. A draft is simply an
    // unpublished listing: invisible to visitors and to search engines, but
    // sitting in the admin waiting for the copy to be written.
    published: formData.get("intent") === "draft" ? false : formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") || 0,
    ...readSeoForm(formData, images.length),
  });
}

/** Refreshes every public page that could show this apartment. */
function revalidateApartment(slug: string, buildingSlug: string) {
  // The apartment list is cached, and every page below reads it. Dropping the
  // tag is what makes a save visible; revalidating the paths alone would
  // rebuild them from the same stale list.
  updateTag(APARTMENTS_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/apartments");
  revalidatePath(`/apartments/${slug}`);
  revalidatePath("/buildings");
  revalidatePath(`/buildings/${buildingSlug}`);
  revalidatePath("/sitemap.xml");
}

export async function saveApartmentAction(
  id: string | null,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const parsed = readApartmentForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  try {
    if (id) {
      await updateApartment(id, parsed.data);
    } else {
      await createApartment(parsed.data);
    }
  } catch (error) {
    const message = errorText(error);
    if (message.includes("apartments_slug_unique") || message.includes("duplicate key")) {
      return { error: `The web address "${parsed.data.slug}" is already used by another apartment.` };
    }
    return { error: "Could not save. Please try again." };
  }

  revalidateApartment(parsed.data.slug, parsed.data.buildingSlug);
  redirect(
    formData.get("intent") === "draft"
      ? "/admin/apartments?draft=1"
      : "/admin/apartments?saved=1",
  );
}

export async function deleteApartmentAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const buildingSlug = String(formData.get("buildingSlug") ?? "");
  if (!id) return;

  await deleteApartment(id);
  revalidateApartment(slug, buildingSlug);
  redirect("/admin/apartments?deleted=1");
}

/* ── Blog posts ───────────────────────────────────────────────────── */

const postSchema = z.object({
  slug: z.string().min(1, "Slug is required").max(80),
  title: z.string().min(1, "Title is required").max(200),
  excerpt: z.string().max(500),
  body: z.string().max(120_000),
  headKeyword: z.string().max(120),
  longTailKeywords: z.array(z.string().max(160)).max(30),
  audience: z.string().max(300),
  keyPoints: z.array(z.string().max(400)).max(40),
  internalLinks: z.array(z.string().max(200)).max(20),
  status: z.enum(["planned", "published"]),
  coverImage: z.string().max(500).nullable(),
}).extend(seoSchema.shape);

function readPostForm(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();

  return postSchema.safeParse({
    slug: rawSlug ? slugify(rawSlug) : slugify(title),
    title,
    excerpt: String(formData.get("excerpt") ?? ""),
    body: String(formData.get("body") ?? ""),
    headKeyword: String(formData.get("headKeyword") ?? ""),
    longTailKeywords: lines(formData.get("longTailKeywords")),
    audience: String(formData.get("audience") ?? ""),
    keyPoints: lines(formData.get("keyPoints")),
    internalLinks: lines(formData.get("internalLinks")),
    status: formData.get("status") === "published" ? "published" : "planned",
    coverImage: String(formData.get("coverImage") ?? "").trim() || null,
    ...readSeoForm(formData, 1),
  });
}

export async function savePostAction(
  id: string | null,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const parsed = readPostForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const data = parsed.data;

  // A published post with no body would be an empty page in search results.
  if (data.status === "published" && data.body.trim().length < 50) {
    return { error: "Write the post before publishing it — the body is empty." };
  }

  const existingPublishedAt = formData.get("publishedAt");
  const publishedAt =
    data.status === "published"
      ? existingPublishedAt
        ? new Date(String(existingPublishedAt))
        : new Date()
      : null;

  try {
    if (id) {
      await updatePost(id, { ...data, publishedAt });
    } else {
      await createPost({ ...data, publishedAt });
    }
  } catch (error) {
    const message = errorText(error);
    if (message.includes("posts_slug_unique") || message.includes("duplicate key")) {
      return { error: `The web address "${data.slug}" is already used by another post.` };
    }
    return { error: "Could not save. Please try again." };
  }

  updateTag(POSTS_TAG);
  purgeCdn();
  revalidatePath("/blog");
  revalidatePath(`/blog/${data.slug}`);
  revalidatePath("/sitemap.xml");
  redirect("/admin/blog?saved=1");
}

export async function deletePostAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!id) return;

  await deletePost(id);
  updateTag(POSTS_TAG);
  purgeCdn();
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
  redirect("/admin/blog?deleted=1");
}

/* ── Admin password ───────────────────────────────────────────────── */

/**
 * Changes the password from inside the admin panel.
 *
 * The current password is required, so someone who walks up to an unlocked
 * browser cannot lock the real owner out.
 */
export async function changePasswordAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();

  // Whoever is actually signed in — not whatever ADMIN_USERNAME happens to
  // say. With more than one account, reading it from the environment meant
  // every admin's "change my password" rewrote the same one account's
  // password, locking them out of their own while quietly changing someone
  // else's. The fallback covers sessions issued before the token carried a
  // username, and the single-account setup the environment variables describe.
  const username = (await getSessionUsername()) || (process.env.ADMIN_USERNAME || "admin").trim();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (next !== confirm) {
    return { error: "The two new passwords do not match." };
  }
  if (next.trim().length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  }

  const stored = await getAdminUser(username);
  const currentHash = stored?.passwordHash ?? process.env.ADMIN_PASSWORD_HASH ?? "";

  if (!currentHash || !(await verifyPassword(current, currentHash))) {
    return { error: "That is not your current password." };
  }

  try {
    await setAdminPassword(username, await hashPassword(next));
  } catch {
    return { error: "Could not save the new password. Please try again." };
  }

  return { ok: true };
}

/* ── Cars ─────────────────────────────────────────────────────────── */

const CAR_CATEGORIES = ["Sedan", "SUV", "Van", "Luxury"] as const;

const carSchema = z.object({
  slug: z.string().min(1, "Web address is required").max(80),
  name: nameField,
  category: z.enum(CAR_CATEGORIES),
  pricePkr: z.coerce.number().int().min(0).max(100_000_000),
  priceUsd: z.coerce.number().int().min(0).max(1_000_000),
  seats: z.coerce.number().int().min(1).max(60),
  modelYears: z.string().max(60),
  withDriver: z.boolean(),
  image: z.string().max(500),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export async function saveCarAction(
  id: string | null,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "Sedan");

  const parsed = carSchema.safeParse({
    slug: rawSlug ? slugify(rawSlug) : slugify(name),
    name,
    category: (CAR_CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "Sedan",
    pricePkr: formData.get("pricePkr"),
    priceUsd: formData.get("priceUsd"),
    seats: formData.get("seats"),
    modelYears: String(formData.get("modelYears") ?? ""),
    withDriver: formData.get("withDriver") === "on",
    // One photo, but the uploader submits a line per image.
    image: lines(formData.get("image"))[0] ?? "",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  try {
    if (id) {
      await updateCar(id, parsed.data);
    } else {
      await createCar(parsed.data);
    }
  } catch (error) {
    const message = errorText(error);
    if (message.includes("cars_slug_unique") || message.includes("duplicate key")) {
      return { error: `The web address "${parsed.data.slug}" is already used by another car.` };
    }
    return { error: "Could not save. Please try again." };
  }

  updateTag(CARS_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/rent-a-car");
  redirect("/admin/cars?saved=1");
}

export async function deleteCarAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await deleteCar(id);
  updateTag(CARS_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/rent-a-car");
  redirect("/admin/cars?deleted=1");
}

/* ── Security photos ──────────────────────────────────────────────── */

/**
 * Only the photography is editable — the service names, descriptions and
 * bullet points stay in src/data/security.ts.
 */
export async function saveSecurityPhotosAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  await requireAdmin();

  const slugs = formData.getAll("slug").map(String);

  try {
    for (const slug of slugs) {
      await setSecurityPhoto(slug, lines(formData.get(`image-${slug}`))[0] ?? "");
    }
  } catch {
    return { error: "Could not save the photos. Please try again." };
  }

  updateTag(SECURITY_TAG);
  purgeCdn();
  revalidatePath("/");
  revalidatePath("/security");
  return { ok: true };
}

/* ── Fixed-page SEO ───────────────────────────────────────────────── */

const pageSeoSchema = z.object({
  seoFocusKeyword: z.string().max(200),
  seoTitle: z.string().max(300),
  seoDescription: z.string().max(600),
});

/**
 * Saves the SEO overrides for one of the fixed pages — home, /rent-a-car and
 * the rest.
 *
 * The route is not taken from the form. A path posted by the browser would let
 * anyone with a session write a row for any string they liked; taking it from
 * the registry means only the seven real pages can ever be written.
 */
export async function savePageSeoAction(
  key: string,
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  await requireAdmin();

  const page = getSitePage(key);
  if (!page) return { error: "That page does not exist." };

  const parsed = pageSeoSchema.safeParse({
    seoFocusKeyword: tidy(String(formData.get("seoFocusKeyword") ?? "")),
    seoTitle: tidy(String(formData.get("seoTitle") ?? "")),
    seoDescription: tidy(String(formData.get("seoDescription") ?? "")),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  try {
    await setPageSeo(page.path, parsed.data);
  } catch {
    return { error: "Could not save. Please try again." };
  }

  updateTag(PAGE_SEO_TAG);
  purgeCdn();
  revalidatePath(page.path);
  redirect("/admin/pages?saved=1");
}
