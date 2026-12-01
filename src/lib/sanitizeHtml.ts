import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Blog post bodies are HTML written in the admin and rendered with
 * dangerouslySetInnerHTML. Only a signed-in admin can write them, so this is
 * not an anonymous-visitor hole — but rendering stored HTML raw means a
 * compromised admin session (or a future second author) could plant script
 * that runs on every visitor's page. This strips everything that is not the
 * small set of formatting tags the blog template is built to style, so a
 * post can only ever be text, links, lists, quotes and images.
 *
 * The tag list mirrors the comment in blog/[slug]/page.tsx. Anything else —
 * <script>, inline event handlers, javascript: URLs, <iframe>, <style> — is
 * dropped. Styling is handled by the parent's descendant selectors, so no
 * class or style attribute needs to survive.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h2", "h3", "h4",
    "p", "br", "hr",
    "ul", "ol", "li",
    "blockquote",
    "a",
    "figure", "figcaption", "img",
    "strong", "em", "b", "i", "code", "pre", "span",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  // A link opening a new tab gets rel="noopener" so the opened page can't
  // reach back through window.opener.
  transformTags: {
    a: (tagName, attribs) => {
      if (attribs.target === "_blank") {
        attribs.rel = "noopener noreferrer";
      }
      return { tagName, attribs };
    },
  },
};

export function sanitizePostHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}
