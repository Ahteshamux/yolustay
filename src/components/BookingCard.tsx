"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Stepper } from "./HeroSearch";
import { site, waLink } from "@/data/site";
import { WhatsAppIcon } from "./WhatsAppButton";
import Icon from "./Icon";

/**
 * The booking card on an apartment page.
 *
 * The dates and guests are optional. Whatever the guest fills in is written
 * into the same pre-filled WhatsApp message the page has always sent
 * ("Check-in: … Check-out: … Guests: …"), so they do not type it twice.
 * Nothing is submitted anywhere else.
 */
export default function BookingCard({
  pricePkr,
  priceUsd,
  maxGuests,
  messageHead,
  askMessage,
  perks,
}: {
  pricePkr: number;
  priceUsd: number;
  maxGuests: number;
  /** The booking message up to the dates, e.g. `Hi Yolu Stay! I'd like to book … (PKR …/night).` */
  messageHead: string;
  askMessage: string;
  perks: string[];
}) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(0);
  const [open, setOpen] = useState<"dates" | "guests" | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  const toggle = (next: "dates" | "guests") => setOpen((current) => (current === next ? null : next));

  // Close on a tap outside, or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (picker.current && !picker.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Same message as before: an empty guest count stays empty.
  const message = `${messageHead}\nCheck-in: ${pretty(checkIn)}\nCheck-out: ${pretty(checkOut)}\nGuests: ${guests || ""}`;

  return (
    <div className="rounded-[28px] bg-white p-4 sm:p-6 lg:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.18)]">
      <div className="rounded-[18px] bg-cream px-5 py-4">
        <p className="flex items-baseline gap-1.5 text-ink">
          <span className="text-[28px] font-extrabold tracking-[-0.02em] lg:text-3xl">
            PKR {pricePkr.toLocaleString()}
          </span>
          <span className="text-[15px] font-medium text-muted">/ night</span>
        </p>
        {priceUsd > 0 && (
          <p className="mt-1 text-[13px] font-medium text-muted">≈ ${priceUsd} per night · taxes included</p>
        )}
      </div>

      {/* The same calendar and guest counter as the search, opening right under the fields. */}
      <div ref={picker} className="relative mt-3">
        <div className="grid grid-cols-2 gap-2">
          <PickerField label="Check-in" value={pretty(checkIn) || "Add date"} empty={!checkIn} active={open === "dates"} onClick={() => toggle("dates")} />
          <PickerField label="Check-out" value={pretty(checkOut) || "Add date"} empty={!checkOut} active={open === "dates"} onClick={() => toggle("dates")} />
          <div className="col-span-2">
            <PickerField
              label="Guests"
              value={guests ? `${guests} ${guests === 1 ? "guest" : "guests"}` : "Add guests"}
              empty={!guests}
              active={open === "guests"}
              onClick={() => toggle("guests")}
            />
          </div>
        </div>

        {open === "dates" && (
          <div className="animate-pop absolute inset-x-0 top-[calc(100%+8px)] z-30 rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)] sm:p-5">
            <Calendar
              from={checkIn}
              to={checkOut}
              months={1}
              onPick={(day) => {
                if (!checkIn || checkOut || day <= checkIn) {
                  setCheckIn(day);
                  setCheckOut("");
                } else {
                  setCheckOut(day);
                  setOpen(null);
                }
              }}
            />
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-subtle pt-3">
              <button
                type="button"
                onClick={() => {
                  setCheckIn("");
                  setCheckOut("");
                }}
                className="text-sm font-semibold underline underline-offset-4"
              >
                Clear dates
              </button>
              <button type="button" onClick={() => setOpen(null)} className="min-h-10 rounded-full bg-ink px-5 text-sm font-semibold text-white">
                Done
              </button>
            </div>
          </div>
        )}

        {open === "guests" && (
          <div className="animate-pop absolute inset-x-0 top-[calc(100%+8px)] z-30 rounded-[24px] bg-white p-4 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)] sm:p-5">
            <Stepper
              label="Guests"
              hint={`Up to ${Math.max(1, maxGuests)} in this apartment`}
              value={guests}
              onChange={setGuests}
              max={Math.max(1, maxGuests)}
            />
            <button type="button" onClick={() => setOpen(null)} className="mt-2 min-h-11 w-full rounded-full bg-ink text-sm font-semibold text-white">
              Done
            </button>
          </div>
        )}
      </div>

      <a
        href={waLink(message)}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="btn-whatsapp mt-4 min-h-14 w-full !text-base"
      >
        <WhatsAppIcon />
        Book on WhatsApp
      </a>
      <a href={`tel:${site.phone}`} className="btn-ink mt-2.5 min-h-14 w-full !text-base">
        <Icon name="call" className="h-5 w-5" />
        Call {site.phoneDisplay}
      </a>
      <a
        href={waLink(askMessage)}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="mt-1.5 flex min-h-11 w-full items-center justify-center text-[15px] font-bold text-ink underline-offset-4 hover:underline"
      >
        Ask a question first
      </a>

      <ul className="mt-3 space-y-2.5 border-t border-ink/[0.06] pt-4">
        {perks.map((perk) => (
          <li key={perk} className="flex gap-2.5 text-sm leading-snug text-muted">
            <Icon name="tick" className="h-[18px] w-[18px] shrink-0 text-brand" />
            {perk}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "2026-12-24" → "24 Dec 2026", the way a person would write it in the chat. */
function pretty(date: string) {
  if (!date) return "";
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function PickerField({
  label,
  value,
  empty,
  active,
  onClick,
}: {
  label: string;
  value: string;
  empty: boolean;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={active}
      className={`block w-full rounded-[14px] px-4 py-3 text-left transition ${active ? "bg-subtle" : "bg-paper-2 hover:bg-subtle"}`}
    >
      <span className="block text-xs font-bold text-ink">{label}</span>
      <span className={`mt-0.5 block truncate text-[15px] font-medium ${empty ? "text-muted" : "text-ink"}`}>{value}</span>
    </button>
  );
}
