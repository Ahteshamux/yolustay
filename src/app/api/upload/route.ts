import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAuthenticated } from "@/lib/auth";

/**
 * Receives a photo from the admin panel and stores it in Supabase Storage.
 *
 * Returns { url } — a public URL that goes straight into the apartment's
 * image list. Requires a signed-in admin; this endpoint is reachable by
 * anyone who knows the path, so the session check is mandatory.
 */

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const BUCKET = process.env.SUPABASE_BUCKET || "yolu";

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    // Nearly always a 12-hour session that ran out while a form sat open: the
    // page still renders, only the upload is refused. Both uploaders print
    // this verbatim, so say what to do rather than just "Not authorised".
    return NextResponse.json(
      {
        error:
          "Your sign-in has expired. Sign in again at /admin/login in a new tab, then come back and choose the photos again — nothing on this page is lost.",
      },
      { status: 401 },
    );
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json(
      {
        error:
          "Image storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY — see README.",
      },
      { status: 500 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP or AVIF image." },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `That image is ${(file.size / 1024 / 1024).toFixed(1)}MB. The limit is 8MB.` },
      { status: 400 },
    );
  }

  // Random name, original extension. Never trust the uploaded filename.
  const extension = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    return NextResponse.json(
      { error: `Upload failed: ${error.message}` },
      { status: 500 },
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ url: publicUrl });
}
