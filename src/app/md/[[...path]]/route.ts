import { pageMarkdown } from "@/lib/pageMarkdown";

/**
 * Markdown versions of the site's pages, for AI agents (see
 * src/lib/pageMarkdown.ts). Never visited at /md directly: "<page>.md" is
 * rewritten here by next.config.ts, and "<page>" asked for with
 * Accept: text/markdown is rewritten here by src/middleware.ts.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const joined = path.join("/");
  const markdown = await pageMarkdown(joined === "index" ? "/" : `/${joined}`);

  /*
   * A negotiated response shares its URL with the HTML page. A CDN that keys
   * on the URL alone would hand one to the other, so it is never stored by a
   * shared cache. A ".md" URL is its own address and caches like any page.
   */
  const negotiated = request.headers.get("x-markdown-negotiated") === "1";
  const cacheControl = negotiated ? "private, no-store" : "public, max-age=300, s-maxage=3600";

  if (markdown === null) {
    return new Response("# Not found\n\nThere is no page here. Start at https://yolustay.com/llms.txt\n", {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": cacheControl,
      Vary: "Accept",
      "X-Robots-Tag": "noindex",
    },
  });
}
