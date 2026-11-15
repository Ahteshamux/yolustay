"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  inConsentRegion,
  OPEN_CONSENT_EVENT,
  saveConsent,
  storedConsent,
  type ConsentChoice,
} from "@/lib/consent";

/** Nothing to subscribe to: the values below only change via this component. */
const noSubscribe = () => () => {};

/**
 * The cookie question, for visitors in Europe and the UK (see lib/consent.ts),
 * and for anyone who presses "Cookie settings" in the footer.
 *
 * Sits above the mobile WhatsApp bar rather than over it: the bar is how
 * every booking starts.
 */
export default function CookieConsent() {
  // Browser-only facts: the server renders "not asking", so the banner never
  // flashes for visitors it doesn't apply to.
  const shouldAsk = useSyncExternalStore(
    noSubscribe,
    () => !storedConsent() && inConsentRegion(),
    () => false,
  );
  /** Set once the visitor answers or presses "Cookie settings". */
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? shouldAsk;

  useEffect(() => {
    const reopen = () => setOverride(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  function choose(choice: ConsentChoice) {
    saveConsent(choice);
    setOverride(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-4 bottom-28 z-50 mx-auto max-w-lg rounded-card border border-line/15 bg-white p-5 shadow-xl md:bottom-6"
    >
      <p className="text-sm leading-relaxed text-ink/80">
        Allow measurement cookies from Google, Microsoft Clarity and OpenAI? They show us which pages and
        ads help guests find us and where the site is hard to use, and never hold your name or
        number.{" "}
        <Link href="/privacy-policy#cookies" className="font-semibold text-ink underline">
          Privacy policy
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="h-10 flex-1 rounded-xl bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-3"
        >
          Allow
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="h-10 flex-1 rounded-xl border border-line/25 px-4 text-sm font-semibold text-ink hover:bg-paper-2"
        >
          Decline
        </button>
      </div>
    </div>
  );
}

/** The footer link that reopens the banner, so a choice can be withdrawn. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
