"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import WhatsAppButton from "./WhatsAppButton";

const nav = [
  { href: "/apartments", label: "Apartments" },
  { href: "/buildings", label: "Buildings" },
  { href: "/rent-a-car", label: "Rent a Car" },
  { href: "/security", label: "Security" },
  { href: "/blog", label: "Blog" },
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

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line/15 bg-white/85 backdrop-blur-md">
      <div className="section flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label={`${site.name} home`}>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink">
            <span className="h-3 w-3 rounded-sm bg-brand" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">{site.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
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
          <WhatsAppButton
            message={`Hi ${site.name}! I'd like to enquire about an apartment in Lahore.`}
            className="!hidden !px-4 !py-2.5 md:!inline-flex"
          >
            Enquire
          </WhatsAppButton>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-10 w-10 place-items-center rounded-full border border-line/25 md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 bg-white md:hidden">
          <nav className="section flex flex-col gap-1 py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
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
          </nav>
        </div>
      )}
    </header>
  );
}
