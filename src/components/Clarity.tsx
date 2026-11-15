"use client";

import Script from "next/script";
import { useEffect } from "react";
import { clarityConsent, inConsentRegion, storedConsent } from "@/lib/consent";

/**
 * Microsoft Clarity: heatmaps and session replays, so you can see where
 * visitors scroll, tap and give up before reaching the WhatsApp button.
 *
 * The ID is the "Yolu stay" project at clarity.microsoft.com. It is public,
 * like the GA ID, so it lives here for the same reason (see Analytics.tsx).
 * Production only, so local work never lands in the real recordings.
 * NEXT_PUBLIC_CLARITY_ID overrides it; an empty string switches Clarity off.
 *
 * Consent follows the same rule as Google: Europe, the UK and Switzerland
 * stay on "denied" (Clarity then runs cookieless) until the banner says
 * otherwise; everyone else is granted. Saving a choice in the banner updates
 * Clarity too, see saveConsent.
 */
const CLARITY_ID =
  process.env.NEXT_PUBLIC_CLARITY_ID ??
  (process.env.NODE_ENV === "production" ? "zdxqtgjnqw" : undefined);

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

export default function Clarity() {
  useEffect(() => {
    if (!CLARITY_ID) return;
    // The effect can run before the snippet below, so set up the same queue
    // it would; the snippet keeps an existing one.
    if (!window.clarity) {
      const queue: unknown[] = [];
      window.clarity = Object.assign((...args: unknown[]) => void queue.push(args), { q: queue });
    }
    const saved = storedConsent();
    clarityConsent(saved ?? (inConsentRegion() ? "denied" : "granted"));
  }, []);

  if (!CLARITY_ID) return null;

  // The stub queues calls until the real script arrives and replays them.
  return (
    <Script id="clarity-init" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});`}
    </Script>
  );
}
