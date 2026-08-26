"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import ApartmentCard from "./ApartmentCard";
import type { ApartmentRow, BuildingRow } from "@/db/schema";

const BEDROOM_OPTIONS = [
  { value: "all", label: "Any size" },
  { value: "0", label: "Studio" },
  { value: "1", label: "1 Bed" },
  { value: "2", label: "2 Bed" },
  { value: "3", label: "3 Bed" },
];

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "size", label: "Largest first" },
];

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
  const [sort, setSort] = useState("featured");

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
    };
    // Arriving without filters is the common case, and it needs no update at
    // all — the state already holds these defaults.
    if (!applied.building && !applied.bedrooms && !applied.guests) return;

    startTransition(() => {
      if (applied.building) setBuilding(applied.building);
      if (applied.bedrooms) setBedrooms(applied.bedrooms);
      if (applied.guests) setGuests(applied.guests);
    });
  }, []);

  const results = useMemo(() => {
    const filtered = apartments.filter((a) => {
      if (building !== "all" && a.buildingSlug !== building) return false;
      if (bedrooms !== "all" && a.bedrooms !== Number(bedrooms)) return false;
      if (guests !== "all" && a.guests < Number(guests)) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.pricePkr - b.pricePkr);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.pricePkr - a.pricePkr);
        break;
      case "size":
        sorted.sort((a, b) => b.area - a.area);
        break;
      default:
        sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    }
    return sorted;
  }, [apartments, building, bedrooms, guests, sort]);

  const isFiltered = building !== "all" || bedrooms !== "all" || guests !== "all";

  return (
    <>
      {/* Building pills — horizontally scrollable on mobile */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <Pill active={building === "all"} onClick={() => setBuilding("all")}>
          All buildings
        </Pill>
        {buildings.map((b) => (
          <Pill key={b.slug} active={building === b.slug} onClick={() => setBuilding(b.slug)}>
            {b.name}
          </Pill>
        ))}
      </div>

      {/* Selects */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select label="Bedrooms" value={bedrooms} onChange={setBedrooms} options={BEDROOM_OPTIONS} />
        <Select
          label="Guests"
          value={guests}
          onChange={setGuests}
          options={[
            { value: "all", label: "Any" },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "4", label: "4+" },
            { value: "6", label: "6+" },
          ]}
        />
        <Select label="Sort by" value={sort} onChange={setSort} options={SORT_OPTIONS} />
        <div className="flex items-end">
          {isFiltered ? (
            <button
              type="button"
              onClick={() => {
                setBuilding("all");
                setBedrooms("all");
                setGuests("all");
              }}
              className="h-[46px] w-full rounded-xl border border-line/25 text-sm font-semibold transition hover:border-ink hover:bg-paper-2"
            >
              Clear filters
            </button>
          ) : (
            <p className="flex h-[46px] items-center text-sm text-muted">
              {results.length} apartments
            </p>
          )}
        </div>
      </div>

      {isFiltered && (
        <p aria-live="polite" className="mb-4 text-sm text-muted">
          Showing {results.length} of {apartments.length} apartments
        </p>
      )}

      {results.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((apartment) => (
            <ApartmentCard
              key={apartment.slug}
              apartment={apartment}
              building={buildings.find((b) => b.slug === apartment.buildingSlug)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-card border border-dashed border-line/30 py-16 text-center">
          <p className="text-base font-semibold">Nothing matches those filters</p>
          <p className="mt-2 text-sm text-ink/60">
            Try widening your search — or message us and we’ll find something.
          </p>
        </div>
      )}
    </>
  );
}

function Pill({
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
      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? "border-brand bg-brand text-white"
          : "border-line/25 bg-white text-ink/70 hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[46px] w-full rounded-xl border border-line/25 bg-white px-3 text-sm font-medium
                   focus:border-ink focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
