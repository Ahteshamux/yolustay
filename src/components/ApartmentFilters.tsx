"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import { photoLoadingFor } from "@/lib/photoLoading";
import ApartmentCard from "./ApartmentCard";
import ShowMore from "./ShowMore";
import type { ApartmentRow, BuildingRow } from "@/db/schema";

const BEDROOM_OPTIONS = [
  { value: "all", label: "Any size" },
  { value: "0", label: "Studio" },
  { value: "1", label: "1 Bed" },
  { value: "2", label: "2 Bed" },
  { value: "3", label: "3 Bed" },
];

const GUEST_OPTIONS = [
  { value: "all", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "4", label: "4+" },
  { value: "6", label: "6+" },
];

/** "2026-08-27" → "27 Aug". Invalid or missing input gives nothing back. */
function shortDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "27 – 28 Aug" when the month is shared, "27 Aug – 2 Sept" when it is not. */
function dateRange(from: string, to: string) {
  const a = shortDate(from);
  const b = shortDate(to);
  if (!a && !b) return "";
  if (!b) return a;
  if (!a) return b;
  const [, monthA] = a.split(" ");
  const [dayB, monthB] = b.split(" ");
  return monthA === monthB ? `${a.split(" ")[0]} to ${dayB} ${monthB}` : `${a} to ${b}`;
}

export default function ApartmentFilters({
  apartments,
  buildings,
}: {
  apartments: ApartmentRow[];
  buildings: BuildingRow[];
}) {
  const [building, setBuilding] = useState("all");
  const [bedrooms, setBedrooms] = useState("all");
  const [guests, setGuests] = useState("all");
  const [dates, setDates] = useState({ from: "", to: "" });
  const [open, setOpen] = useState(false);

  // Reading the URL after mount rather than during render is deliberate.
  // useSearchParams() opts this component out of server rendering, which sent
  // search engines a page with the heading and nothing beneath it, and made
  // every visitor wait for JavaScript before a single apartment appeared.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const applied = {
      building: params.get("building"),
      bedrooms: params.get("bedrooms"),
      guests: params.get("guests"),
      // The home page search sends these. They do not narrow the results —
      // we hold no availability calendar — but throwing them away meant the
      // page gave no sign it had heard the dates at all.
      checkIn: params.get("checkIn") ?? "",
      checkOut: params.get("checkOut") ?? "",
    };
    if (
      !applied.building &&
      !applied.bedrooms &&
      !applied.guests &&
      !applied.checkIn &&
      !applied.checkOut
    ) {
      return;
    }

    startTransition(() => {
      if (applied.building) setBuilding(applied.building);
      if (applied.bedrooms) setBedrooms(applied.bedrooms);
      if (applied.guests) setGuests(applied.guests);
      if (applied.checkIn || applied.checkOut) {
        setDates({ from: applied.checkIn, to: applied.checkOut });
      }
    });
  }, []);

  const results = useMemo(() => {
    const filtered = apartments.filter((a) => {
      if (building !== "all" && a.buildingSlug !== building) return false;
      if (bedrooms !== "all" && a.bedrooms !== Number(bedrooms)) return false;
      if (guests !== "all" && a.guests < Number(guests)) return false;
      return true;
    });

    // Featured first, then the order the admin gave them.
    return [...filtered].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [apartments, building, bedrooms, guests]);

  const activeCount =
    (building !== "all" ? 1 : 0) + (bedrooms !== "all" ? 1 : 0) + (guests !== "all" ? 1 : 0);

  const clear = () => {
    setBuilding("all");
    setBedrooms("all");
    setGuests("all");
    setDates({ from: "", to: "" });
  };

  const where =
    building === "all"
      ? "All towers"
      : (buildings.find((b) => b.slug === building)?.name ?? building);

  // Where, when, who — one line, in the order someone would say it out loud.
  // The references put the same three on a single row for the same reason:
  // it is the sentence of the search, not a list of filters.
  const when = dateRange(dates.from, dates.to) || "Any dates";
  const who = guests === "all" ? "Any guests" : `${guests}+ guests`;

  return (
    <>
      {/* Summary bar — what you searched, and the way into the filters. */}
      <div className="sticky top-16 z-30 -mx-4 mb-4 bg-paper/95 px-4 pb-3 pt-1 backdrop-blur sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center gap-3 rounded-full border border-line/20 bg-white px-4 py-2.5
                     text-left shadow-[0_4px_16px_-8px_rgba(0,0,0,0.25)] transition hover:border-line/40
                     focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold leading-tight">{where}</span>
            <span className="block truncate text-xs text-muted">
              {when} · {who}
            </span>
          </span>

          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition ${
              activeCount
                ? "border-brand bg-brand text-white"
                : "border-line/25 text-ink"
            }`}
          >
            {activeCount ? (
              <span className="text-xs font-bold">{activeCount}</span>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
            )}
          </span>
        </button>
      </div>

      {/* A sideways row is awkward on a phone, where the search button above already picks the building. */}
      <div className="mb-4 hidden gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden">
        <Chip active={building === "all"} onClick={() => setBuilding("all")}>
          All buildings
        </Chip>
        {buildings.map((b) => (
          <Chip key={b.slug} active={building === b.slug} onClick={() => setBuilding(b.slug)}>
            {b.name}
          </Chip>
        ))}
      </div>

      {/*
        Tapping the summary opens the same search that was made on the home
        page — where, both dates, guests — because someone on a listing page
        wants to change their search, not only narrow it. Size rides along
        underneath, where it belongs.
      */}
      {open && (
        <div className="mb-6 rounded-2xl bg-white p-4 shadow-[0_10px_36px_-16px_rgba(0,0,0,0.3)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold tracking-tight">Change your search</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="grid h-11 w-11 place-items-center rounded-full bg-paper-2 text-ink transition hover:bg-line/20"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Where to?">
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className={control}
              >
                <option value="all">All towers / locations</option>
                {buildings.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name} ({b.area})
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Guests">
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className={control}
              >
                {GUEST_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.value === "all" ? "Any guests" : `${o.label} guests`}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Check-in">
              <input
                type="date"
                value={dates.from}
                onChange={(e) => setDates((d) => ({ ...d, from: e.target.value }))}
                className={`${control} [color-scheme:light]`}
              />
            </Field>

            <Field label="Check-out">
              <input
                type="date"
                value={dates.to}
                min={dates.from}
                onChange={(e) => setDates((d) => ({ ...d, to: e.target.value }))}
                className={`${control} [color-scheme:light]`}
              />
            </Field>

            <Field label="Bedrooms">
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className={control}
              >
                {BEDROOM_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>

          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-brand flex-1 !py-3"
            >
              Show {results.length} {results.length === 1 ? "apartment" : "apartments"}
            </button>
            {(activeCount > 0 || dates.from || dates.to) && (
              <button
                type="button"
                onClick={clear}
                className="shrink-0 text-sm font-semibold text-ink underline underline-offset-4 hover:text-ink/70"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/*
        The page still needs one h1, and search engines still read it. It sits
        with the count instead of in a block above the search, so it costs a
        line rather than a screen.
      */}
      <h1 className="mb-4 text-base font-bold text-ink">
        {results.length} {results.length === 1 ? "apartment" : "apartments"} in{" "}
        {building === "all"
          ? "Lahore"
          : (buildings.find((b) => b.slug === building)?.name ?? "Lahore")}
      </h1>

      {results.length > 0 ? (
        <>
          {/* Cards are h3s; without this they skip a level under the h1. */}
          <h2 className="sr-only">Available apartments</h2>
          <ShowMore
            // Remounts on a new search, so a filtered list starts short again.
            key={`${building}-${bedrooms}-${guests}`}
            initial={8}
            label={`Show all ${results.length} apartments`}
            className="grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3"
          >
            {results.map((apartment, index) => (
              <ApartmentCard
                key={apartment.slug}
                apartment={apartment}
                photoLoading={photoLoadingFor(index)}
                building={buildings.find((b) => b.slug === apartment.buildingSlug)}
              />
            ))}
          </ShowMore>
        </>
      ) : (
        <div className="rounded-card border border-dashed border-line/30 py-16 text-center">
          <p className="text-base font-semibold">Nothing matches those filters</p>
          <p className="mt-2 text-sm text-ink/60">
            Try widening your search, or message us and we&rsquo;ll find something.
          </p>
          <button
            type="button"
            onClick={clear}
            className="mt-5 text-sm font-semibold text-ink underline underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${
        active
          ? "border-ink bg-ink text-white"
          : "border-line/25 bg-white text-ink/70 hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** 42px and 16px type, matching the search on the home page. */
const control =
  "h-[42px] w-full min-w-0 cursor-pointer appearance-none rounded-xl bg-paper-2 px-3.5 " +
  "text-base font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-ink/15 lg:text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}
