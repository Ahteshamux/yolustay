/**
 * Blog bodies are stored as HTML from a small set of tags (headings,
 * paragraphs, lists, links, emphasis, quotes, tables). This turns that set
 * into Markdown for AI agents. It is not a general converter, and does not
 * need to be: anything it doesn't know is reduced to its text.
 */

const entities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
  "&hellip;": "…",
};

function decode(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&[a-z]+;|&#39;/gi, (e) => entities[e.toLowerCase()] ?? e);
}

export function htmlToMarkdown(html: string, baseUrl: string) {
  const abs = (href: string) => (href.startsWith("/") ? `${baseUrl}${href}` : href);

  let md = html
    .replace(/\r/g, "")
    .replace(/<(script|style|svg|button|figure)[\s\S]*?<\/\1>/gi, "")
    // Tables: one row per line, cells separated by pipes.
    .replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, inner: string) => {
      const rows = [...inner.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
        [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) =>
          c[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
        ),
      );
      if (!rows.length) return "";
      const head = `| ${rows[0].join(" | ")} |\n| ${rows[0].map(() => "---").join(" | ")} |`;
      const body = rows.slice(1).map((r) => `| ${r.join(" | ")} |`);
      return `\n\n${[head, ...body].join("\n")}\n\n`;
    })
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level: string, text: string) => `\n\n${"#".repeat(Number(level))} ${text.trim()}\n\n`)
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, text: string) => `[${text.trim()}](${abs(href)})`)
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*")
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, text: string) =>
      `\n\n${text
        .replace(/<li[^>]*>/gi, "\n- ")
        .replace(/<\/(p|li|div|h[1-6])>|<br\s*\/?>/gi, "\n")
        .replace(/\*\*\s*$/gm, "**")
        .replace(/<[^>]+>/g, "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => `> ${l}`)
        .join("\n>\n")}\n\n`,
    )
    .replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner: string) => {
      let n = 0;
      return `\n\n${inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, t: string) => `${++n}. ${t.trim()}\n`)}\n`;
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t: string) => `- ${t.trim()}\n`)
    .replace(/<\/?(ul|p|div|section|article)[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  md = decode(md)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return md;
}
