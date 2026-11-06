"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import WhatsAppButton from "./WhatsAppButton";

const nav = [
  { href: "/apartments", label: "Apartments" },
  { href: "/buildings", label: "Buildings" },
  { href: "/monthly-rental-apartments-lahore", label: "Monthly Stays" },
  { href: "/faq", label: "FAQ" },
  { href: "/blog", label: "Guides" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);

  // Derive open state from the route: navigating away closes the drawer
  // without an effect, so there's no flash of an open menu on the new page.
  const open = openedAt === pathname;
  const setOpen = (next: boolean | ((v: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(open) : next;
    setOpenedAt(value ? pathname : null);
  };

  const drawer = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  /**
   * Lock page scroll while the drawer is open.
   *
   * On <html>, not <body>. With overflow on the body, the body became the sticky
   * header's scroll container, so on a page already scrolled down the header
   * jumped out of view and took the close button with it: the menu opened and
   * could not be closed. The touchmove guard is for iOS Safari, which can still
   * scroll the page behind an overflow:hidden root.
   */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";

    const stopPageScroll = (event: TouchEvent) => {
      if (!drawer.current?.contains(event.target as Node)) event.preventDefault();
    };
    document.addEventListener("touchmove", stopPageScroll, { passive: false });

    // The drawer does not exist at the desktop width, so turning a tablet to a
    // wide layout must not leave an invisible menu holding the page locked.
    const wide = window.matchMedia("(min-width: 1024px)");
    const closeWhenWide = () => {
      if (wide.matches) setOpenedAt(null);
    };
    wide.addEventListener("change", closeWhenWide);

    return () => {
      root.style.overflow = "";
      document.removeEventListener("touchmove", stopPageScroll);
      wide.removeEventListener("change", closeWhenWide);
    };
  }, [open]);

  /**
   * Keyboard handling for the open drawer.
   *
   * The drawer covers the screen, but focus does not know that: tabbing from
   * an open menu walked straight into the page behind it, where a sighted
   * keyboard user could not see what was focused and a screen reader read out
   * links that were not on screen. Escape closes, Tab cycles within the
   * drawer, and closing puts focus back on the button that opened it rather
   * than dropping it at the top of the document.
   */
  useEffect(() => {
    if (!open) return;

    const opener = toggle.current;
    const panel = drawer.current;
    panel?.querySelector<HTMLElement>("a, button")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // Move focus back before unmounting. Waiting until the cleanup runs is
        // too late: the drawer is already gone by then, focus has fallen to
        // <body>, and there is nothing left to ask where it had been.
        opener?.focus();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panel) return;

      const focusable = [
        ...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ].filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;

      // The toggle sits outside the panel but is visually part of it, so it
      // belongs in the loop — otherwise there is no way to tab to "close".
      // It comes first: it precedes the drawer in the document, and a ring in
      // any order but the document's wraps at the wrong element and lets
      // focus fall through to the page behind.
      const ring = opener ? [opener, ...focusable] : focusable;
      const first = ring[0];
      const last = ring[ring.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Reclaim focus when the drawer still had it, or when it was dropped on
      // <body> as the panel unmounted. A link that navigated has already moved
      // focus somewhere more useful, so leave that alone.
      const active = document.activeElement;
      if (!active || active === document.body || panel?.contains(active)) {
        opener?.focus();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      {/*
        The drawer is a sibling of the bar, not a child of it. A backdrop-filter
        makes an element the containing block for its position:fixed
        descendants, so inside the blurred header "top-16 bottom-0" resolved
        against the 64px bar rather than the screen — the menu opened with no
        height at all, and nothing appeared on a phone.
      */}
      <header className="sticky top-0 z-50 border-b border-line/15 bg-white/85 backdrop-blur-md">
        <div className="section flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center" aria-label={`${site.name} home`}>
            {/* 34px — 15% down from 40. No utility lands on it exactly. */}
            <img src="/Logo.svg" alt={site.name} className="h-[34px] w-auto" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                    active ? "bg-paper-2 text-ink" : "text-ink/70 hover:bg-paper-2 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${site.phone}`}
              className="btn-ink !hidden !px-4 !py-2.5 md:!inline-flex gap-2 items-center"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call now
            </a>

            <WhatsAppButton
              message={`Hi ${site.name}! I'd like to enquire about an apartment in Lahore.`}
              className="!hidden !px-4 !py-2.5 md:!inline-flex"
            >
              Enquire
            </WhatsAppButton>

            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid h-11 w-11 place-items-center rounded-full border border-line/25 lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

      </header>

      {/* Mobile drawer */}
      {open && (
        <div
          ref={drawer}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          // 45 sits above the sticky WhatsApp bar (40) and below the header
          // (50), so the close button stays reachable. Set as a style because
          // there is no z-45 utility and the value matters to the layering.
          style={{ zIndex: 45 }}
          className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain bg-white lg:hidden"
        >
          <nav className="section flex flex-col gap-1 py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                // Navigating closes the drawer through the route change, but
                // tapping the page you are already on changes nothing — so it
                // would sit there open.
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-4 text-lg font-semibold hover:bg-paper-2"
              >
                {item.label}
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </Link>
            ))}
            <WhatsAppButton
              message={`Hi ${site.name}! I'd like to enquire about an apartment in Lahore.`}
              className="mt-4 w-full"
            >
              Chat with us on WhatsApp
            </WhatsAppButton>

            <a
              href={`tel:${site.phone}`}
              className="btn-ink mt-2 w-full flex items-center justify-center gap-2"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call now
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
