import { buildSiteMarkdown } from "@/lib/agentContent";

export const revalidate = 60;

/**
 * /llms.txt: a plain-text summary for AI assistants (llmstxt.org).
 *
 * Built from the same rows as the site (see src/lib/agentContent.ts), so the
 * buildings, prices and counts it states are the ones on the pages it links
 * to. A hand-written file would keep naming Opus long after the last unit
 * there came off the site.
 */
export async function GET() {
  return new Response(await buildSiteMarkdown(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
