"use client";

import { useEffect } from "react";
import {
  CONSENT_CHANGED_EVENT,
  inConsentRegion,
  storedConsent,
  type ConsentChoice,
} from "@/lib/consent";

// Public pixel ID from the Yolustay ChatGPT Ads Manager account.
const PIXEL_ID = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID ??
  (process.env.NODE_ENV === "production" ? "CnQ88oHo2gemrtACeg31oZ" : undefined);

declare global {
  interface Window {
    oaiq?: ((...args: unknown[]) => void) & { q?: unknown[][] };
    yoluOpenAIInitialized?: boolean;
  }
}

/** Contact-button taps, independent of the existing Google measurement. */
export default function OpenAIConversions() {
  useEffect(() => {
    if (!PIXEL_ID) return;

    if (!window.oaiq) {
      const queue: unknown[][] = [];
      window.oaiq = Object.assign(
        (...args: unknown[]) => { queue.push(args); },
        { q: queue },
      );
    }

    let allowed = (storedConsent() ?? (inConsentRegion() ? "denied" : "granted")) === "granted";
    window.oaiq("consent", allowed);

    if (!window.yoluOpenAIInitialized) {
      window.oaiq("init", { pixelId: PIXEL_ID });
      window.yoluOpenAIInitialized = true;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://bzrcdn.openai.com/sdk/oaiq.min.js";
      document.head.appendChild(script);
    }

    function onConsent(event: Event) {
      allowed = (event as CustomEvent<ConsentChoice>).detail === "granted";
      window.oaiq?.("consent", allowed);
    }

    function onClick(event: MouseEvent) {
      if (!allowed || !(event.target instanceof Element)) return;
      const href = event.target.closest("a")?.getAttribute("href") ?? "";
      const name = href.startsWith("https://wa.me/") ? "whatsapp_click"
        : href.startsWith("tel:") ? "phone_click" : null;
      if (name) {
        window.oaiq?.("measure", "custom", { type: "custom" }, { custom_event_name: name });
      }
    }

    window.addEventListener(CONSENT_CHANGED_EVENT, onConsent);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, onConsent);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
