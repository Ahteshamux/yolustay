"use client";

import type { ApartmentRow } from "@/db/schema";

export type SortKey = "recommended" | "price-asc" | "price-desc";

const OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Lowest price" },
  { value: "price-desc", label: "Highest price" },
];

/** Sorts a copy. "recommended" keeps the order it was given. */
export function sortApartments(list: ApartmentRow[], sort: SortKey) {
  if (sort === "recommended") return list;
  const dir = sort === "price-asc" ? 1 : -1;
  return [...list].sort((a, b) => (a.pricePkr - b.pricePkr) * dir);
}

/** One small pill with a native picker, so it takes a single line on a phone. */
export default function SortControl({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (next: SortKey) => void;
}) {
  return (
    <label className="relative inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-white pl-3 pr-8 text-sm font-semibold text-ink ring-1 ring-black/10 hover:bg-subtle">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
      </svg>
      <span className="sr-only">Sort apartments by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="min-h-10 cursor-pointer appearance-none bg-transparent pr-1 text-sm font-semibold outline-none"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}
