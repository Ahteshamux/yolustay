import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Photo storage in Supabase, shared by the admin uploader (/api/upload) and
 * the Slack bot (/api/slack), so a photo sent from either lands in the same
 * bucket under the same naming scheme.
 */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const BUCKET = process.env.SUPABASE_BUCKET || "yolu";

export function storageConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Stores one image and returns its public URL. Throws with a readable reason. */
export async function storeImage(bytes: ArrayBuffer, contentType: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Image storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY — see README.",
    );
  }

  // Random name, original extension. Never trust the uploaded filename.
  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
