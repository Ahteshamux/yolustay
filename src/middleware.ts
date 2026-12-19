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

/**
 * Pages with a Markdown version (src/lib/pageMarkdown.ts). Any other page
 * asked for as Markdown gets its HTML, which beats a 404.
 */
const MARKDOWN_PATH =
  /^\/(?:|apartments|blog|faq|contact|how-booking-works|(?:studio|1-bedroom|2-bedroom|daily-rental)-apartments-lahore|apartments-in-(?:dha|gulberg|johar-town)-lahore|apartments-in-lahore|apartments-near-lahore-airport|(?:family|wedding-group)-apartments-lahore|apartments-for-overseas-pakistanis-lahore|(?:apartments|buildings|blog)\/[^/.]+)\/?$/;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /*
   * A page asked for with Accept: text/markdown gets its Markdown version
   * (src/app/md). Off unless MARKDOWN_NEGOTIATION=1: the Cloudflare cache rule
   * ignores origin Cache-Control, so it must first be told to bypass requests
   * whose Accept header contains text/markdown. Without that, it could store
   * the Markdown under the page's URL and serve it to people.
   */
  if (!pathname.startsWith("/admin")) {
    if (process.env.MARKDOWN_NEGOTIATION !== "1" || !MARKDOWN_PATH.test(pathname)) {
      return NextResponse.next();
    }
    const headers = new Headers(request.headers);
    headers.set("x-markdown-negotiated", "1");
    return NextResponse.rewrite(new URL(`/md${pathname === "/" ? "" : pathname}`, request.url), {
      request: { headers },
    });
  }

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
  matcher: [
    "/admin/:path*",
    {
      source: "/((?!admin|api|md|mcp|_next|.*\\.).*)",
      has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
    },
  ],
};
