import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Redirects signed-out visitors away from /admin.
 *
 * This is a convenience layer, not the security boundary — the admin layout
 * checks the session again on the server before rendering anything, and every
 * server action checks it before touching the database. Middleware alone is
 * never enough to protect a route.
 */

const PUBLIC_ADMIN_PATHS = ["/admin/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = request.cookies.get("yolu_session")?.value;
  let valid = false;

  if (token && process.env.SESSION_SECRET) {
    try {
      await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET));
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
