"use client";

import { useEffect } from "react";
import { detectSource, withRef, type RefSource } from "@/lib/whatsappRef";

const STORE_KEY = "yolu_ref_source";
/** How long an ad, search or AI visit is remembered if they come back direct. */
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;

/** Marks a page as being about one listing; WhatsAppRef reads it at tap time. */
export function RefCode({ code }: { code?: string }) {
  return code ? <span hidden data-yolu-ref={code} /> : null;
}

function rememberSource(): RefSource {
  const fresh = detectSource(location.search, document.referrer, location.hostname);
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null") as
      | { src: RefSource; at: number }
      | null;
    const savedValid = saved && Date.now() - saved.at < KEEP_MS;
    // Like GA: a direct visit keeps the earlier source; any other source replaces it.
    if (fresh === "DI" && savedValid) return saved.src;
    localStorage.setItem(STORE_KEY, JSON.stringify({ src: fresh, at: Date.now() }));
  } catch {
    // Private mode: the source still applies for this visit.
  }
  return fresh;
}

/**
 * Adds "Ref: GC1-AD" to the end of every pre-filled WhatsApp message when it
 * is tapped. See src/lib/whatsappRef.ts for the codes.
 *
 * Runs in the bubble phase, after the GA4 listener (capture phase) has already
 * recorded the tap, so whatsapp_click and its "enquiry" value stay exactly as
 * they were.
 */
export default function WhatsAppRef() {
  useEffect(() => {
    // Worked out once, on landing: later in-site navigations have no referrer
    // and no ad parameters.
    const source = rememberSource();

    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      const href = link?.getAttribute("href") ?? "";
      if (!link || !href.startsWith("https://wa.me/")) return;
      const listing =
        document.querySelector<HTMLElement>("[data-yolu-ref]")?.dataset.yoluRef ?? "WEB";
      link.setAttribute("href", withRef(href, `${listing}-${source}`));
      // The browser has read the link by the time this timer runs, so put the
      // original back: a second tap, GA4 and React all keep seeing the plain link.
      setTimeout(() => link.setAttribute("href", href), 0);
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
