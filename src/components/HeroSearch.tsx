"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BuildingRow } from "@/db/schema";

/**
 * The hero search.
 *
 * Two layouts from one markup. On a phone each field is a filled box under its
 * own label, because on white the controls read as plain text and nothing
 * tells you they can be tapped. From lg up the boxes fall away and the fields
 * sit in a single divided pill.
 */
export default function HeroSearch({ buildings }: { buildings: BuildingRow[] }) {
  const router = useRouter();
  const [building, setBuilding] = useState("all");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("all");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (building !== "all") query.set("building", building);
    if (guests !== "all") query.set("guests", guests);
    if (checkIn) query.set("checkIn", checkIn);
    if (checkOut) query.set("checkOut", checkOut);

    router.push(`/apartments?${query.toString()}`);
  };

  return (
    <form
      // A real GET form to a real URL. The handler below takes over when
      // JavaScript is running, but if it has not loaded, has been blocked, or
      // failed to hydrate, the browser still submits and the search works.
      action="/apartments"
      method="get"
      onSubmit={handleSearch}
      className="w-full max-w-4xl rounded-2xl border border-line/20 bg-white p-3 text-ink
                 shadow-[0_10px_36px_-16px_rgba(0,0,0,0.35)] sm:p-4 lg:rounded-full lg:p-3"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-0 lg:divide-x lg:divide-line/20">
        <Field
          label="Where to?"
          icon={
            <>
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </>
          }
        >
          <select
            name="building"
            value={building}
            onChange={(e) => setBuilding(e.target.value)}
            className={control}
            aria-label="Where to?"
          >
            <option value="all">All towers / locations</option>
            {buildings.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name} ({b.area})
              </option>
            ))}
          </select>
        </Field>

        {/* Side by side on a phone, so the form leaves room for the apartments below it. */}
        <div className="grid gap-3 min-[360px]:grid-cols-2 lg:flex lg:flex-[2] lg:gap-0 lg:divide-x lg:divide-line/20">
        <Field label="Check-in" icon={calendar}>
          <input
            type="date"
            name="checkIn"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className={`${control} [color-scheme:light]`}
            aria-label="Check-in"
          />
        </Field>

        <Field label="Check-out" icon={calendar}>
          <input
            type="date"
            name="checkOut"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            min={checkIn}
            className={`${control} [color-scheme:light]`}
            aria-label="Check-out"
          />
        </Field>
        </div>

        <Field
          label="Guests"
          icon={
            <>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </>
          }
        >
          <select
            name="guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className={control}
            aria-label="Guests"
          >
            <option value="all">Any guests</option>
            <option value="1">1 Guest</option>
            <option value="2">2+ Guests</option>
            <option value="4">4+ Guests</option>
            <option value="6">6+ Guests</option>
          </select>
        </Field>

        <div className="pt-1 lg:pl-4 lg:pt-0">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-base
                       font-bold text-white transition hover:bg-brand-dim active:scale-[0.98]
                       focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink
                       lg:rounded-full lg:py-4 lg:text-sm"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 lg:h-4 lg:w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}

/**
 * 16px on the smaller screens is deliberate: below that, Safari zooms the page
 * the moment a field takes focus, and the visitor is left scrolled sideways.
 */
const control =
  "w-full min-w-0 cursor-pointer appearance-none bg-transparent text-base font-semibold " +
  "text-ink focus:outline-none lg:text-sm";

const calendar = (
  <>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </>
);

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block flex-1 text-left lg:px-4 lg:py-1.5">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted lg:mb-0">
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 shrink-0 text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden
        >
          {icon}
        </svg>
        {label}
      </span>

      {/*
        The filled box is the phone layout; from lg it disappears.

        No outline: the fill alone separates the field from the card, and at
        this weight a border would draw more attention than the value inside
        it. 42px, with the label above inside the same <label>, so the tap
        target is larger than the box looks.

        A ring appears on focus only. That is not a permanent stroke, and
        something has to show a keyboard user where they are.
      */}
      <span
        className="mt-0 flex h-[42px] items-center rounded-xl bg-paper-2 px-3.5
                   transition focus-within:bg-line/10 focus-within:ring-2 focus-within:ring-ink/15
                   lg:mt-1 lg:h-auto lg:rounded-none lg:bg-transparent lg:px-0
                   lg:focus-within:ring-0"
      >
        {children}
      </span>
    </label>
  );
}
