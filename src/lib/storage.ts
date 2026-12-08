import "server-only";
import { createClient } from "@supabase/supabase-js";
import { r2Configured, r2Put } from "@/lib/r2";

/**
 * Photo storage, shared by the admin uploader (/api/upload) and the Slack bot
 * (/api/slack), so a photo sent from either lands in the same place under the
 * same naming scheme.
 *
 * Cloudflare R2 when it is configured, which is the normal case: it never
 * charges for downloads. Supabase Storage remains as the fallback so a host
 * that hasn't been given the R2 variables yet keeps accepting uploads.
 */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const BUCKET = process.env.SUPABASE_BUCKET || "yolu";

function supabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function storageConfigured() {
  return r2Configured() || supabaseConfigured();
}

/** Stores one image and returns its public URL. Throws with a readable reason. */
export async function storeImage(bytes: ArrayBuffer, contentType: string) {
  // Random name, original extension. Never trust the uploaded filename.
  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;

  if (r2Configured()) return r2Put(path, bytes, contentType);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Image storage is not configured. Add the R2_* variables (or SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) — see README.",
    );
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
