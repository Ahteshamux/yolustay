import { site } from "@/data/site";

export const dynamic = "force-static";

/**
 * robots.txt, written by hand rather than through Next's robots.ts, because
 * the metadata API has no field for Content-Signal (contentsignals.org).
 *
 * search=yes: search engines may index pages and link to them.
 * ai-input=yes: AI assistants may read pages to answer a question, which is
 *   how the site gets named in ChatGPT, Perplexity and AI Overviews.
 * ai-train=yes: AI models may learn from pages. A model can only recommend
 *   a business it has heard of, so the site is offered, not withheld.
 *
 * The AI crawlers are also named one by one. "*" already lets them in; some
 * tools only trust an explicit entry, and naming them costs nothing.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "Amazonbot",
  "meta-externalagent",
  "DuckAssistBot",
  "MistralAI-User",
  "CCBot",
];

const RULES = `Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /admin
Disallow: /api`;

export function GET() {
  const body = `# Content signals: https://contentsignals.org
# A summary of the site for AI assistants: ${site.url}/llms.txt
User-Agent: *
${RULES}

${AI_CRAWLERS.map((bot) => `User-Agent: ${bot}`).join("\n")}
${RULES}

Sitemap: ${site.url}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
