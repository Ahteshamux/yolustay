import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  storageConfigured,
  storeImage,
} from "@/lib/storage";

/**
 * Receives a photo from the admin panel and stores it in Supabase Storage.
 *
 * Returns { url } — a public URL that goes straight into the apartment's
 * image list. Requires a signed-in admin; this endpoint is reachable by
 * anyone who knows the path, so the session check is mandatory.
 */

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

  if (!storageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Image storage is not configured. Add the R2_* variables (or SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) — see README.",
      },
      { status: 500 },
    );
  }

  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received" }, { status: 400 });
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP or AVIF image." },
      { status: 400 },
    );
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: `That image is ${(file.size / 1024 / 1024).toFixed(1)}MB. The limit is 8MB.` },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json({ url: await storeImage(await file.arrayBuffer(), file.type) });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
