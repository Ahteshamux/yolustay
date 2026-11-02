"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import CookieConsent from "./CookieConsent";
import { CONSENT_KEY, CONSENT_REGIONS, consentState } from "@/lib/consent";

/**
 * The live GA4 and Google Ads properties. IDs are public — they ship in the
 * page source of every site that uses them — so they are kept here rather than
 * in the host's environment settings, where forgetting them would silently mean
 * no analytics/ads measurement in production and no error to notice.
 *
 * Production only, so local work and preview deploys do not report into the
 * real properties. NEXT_PUBLIC_GA_ID and NEXT_PUBLIC_GOOGLE_ADS_ID override
 * them; set them to an empty string to switch reporting off for an environment.
 */
const GA_ID =
  process.env.NEXT_PUBLIC_GA_ID ??
  (process.env.NODE_ENV === "production" ? "G-MBJJQ4CLKT" : undefined);

const GOOGLE_ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ??
  (process.env.NODE_ENV === "production" ? "AW-374789185" : undefined);

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** GA4 caps every event parameter at 100 characters. */
function clip(value: string) {
  return value.trim().slice(0, 100);
}

/**
 * The pre-filled WhatsApp message names the apartment or car being asked
 * about, so it is the only thing that tells you which listing earned the
 * enquiry. Pulled out of the wa.me link rather than passed down through
 * every button.
 */
function messageFrom(href: string) {
  try {
    return new URL(href).searchParams.get("text") ?? "";
  } catch {
    return "";
  }
}

/**
 * Google Analytics, plus the click tracking that matters here.
 *
 * Every booking on this site starts by leaving it for WhatsApp, so a plain
 * pageview report can never say which page earns money. Rather than wiring an
 * onClick into each button — there are WhatsApp links in the header, the
 * footer, the sticky mobile bar, both grids and every listing page — one
 * delegated listener on the document catches all of them, including any added
 * later.
 *
 * Reports in production only, so local work never lands in the real
 * property.
 */
export default function Analytics() {
  const pathname = usePathname();
  const primaryId = GA_ID ?? GOOGLE_ADS_ID;

  // App Router navigations do not reload the page, so gtag's automatic
  // pageview only ever fires for the first one.
  useEffect(() => {
    if (!GA_ID || !window.gtag) return;
    window.gtag("event", "page_view", { page_path: pathname });
  }, [pathname]);

  useEffect(() => {
    if (!primaryId) return;

    function onClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;

      const href = link.getAttribute("href") ?? "";
      const shared = {
        page_path: pathname,
        link_text: clip(link.textContent ?? ""),
      };

      if (href.startsWith("https://wa.me/")) {
        window.gtag?.("event", "whatsapp_click", {
          ...shared,
          enquiry: clip(messageFrom(href)),
        });
      } else if (href.startsWith("tel:")) {
        window.gtag?.("event", "phone_click", shared);
      }
    }

    // Capture phase, so the event is recorded even where a handler further
    // down stops it propagating.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname, primaryId]);

  if (!primaryId) return null;

  // Consent comes before config. Europe and the UK default to denied (Google
  // reads the country from the IP); everywhere else keeps working as before.
  // A saved choice from the banner then overrides either default.
  return (
    <>
      <CookieConsent />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${primaryId}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', ${JSON.stringify({ ...consentState("denied"), region: CONSENT_REGIONS, wait_for_update: 500 })});
gtag('consent', 'default', ${JSON.stringify(consentState("granted"))});
try {
  var choice = localStorage.getItem('${CONSENT_KEY}');
  if (choice === 'granted' || choice === 'denied') {
    gtag('consent', 'update', { ad_storage: choice, ad_user_data: choice, ad_personalization: choice, analytics_storage: choice });
  }
} catch (e) {}
gtag('js', new Date());
${GA_ID ? `gtag('config', '${GA_ID}');` : ""}${GOOGLE_ADS_ID ? `\ngtag('config', '${GOOGLE_ADS_ID}');` : ""}`}
      </Script>
    </>
  );
}
