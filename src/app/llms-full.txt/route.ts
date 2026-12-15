import { fullSiteMarkdown } from "@/lib/pageMarkdown";

export const revalidate = 3600;

/**
 * /llms-full.txt: the whole site in one Markdown file, for AI assistants that
 * would rather read everything at once than follow links from /llms.txt.
 * Every building, every apartment, every FAQ and every guide.
 */
export async function GET() {
  return new Response(await fullSiteMarkdown(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
