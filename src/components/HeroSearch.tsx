"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BuildingRow } from "@/db/schema";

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
      onSubmit={handleSearch}
      className="w-full max-w-4xl rounded-2xl bg-white p-3 shadow-[0_10px_36px_-16px_rgba(0,0,0,0.35)] border border-line/20 text-ink lg:rounded-full"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-0 lg:divide-x lg:divide-line/20">
        
        {/* Destination (Building) */}
        <div className="flex-1 px-4 py-1.5 text-left">
          <label className="block">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Where to?
            </span>
            <select
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="mt-1 block w-full bg-transparent text-sm font-semibold text-ink focus:outline-none"
            >
              <option value="all">All towers / locations</option>
              {buildings.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name} ({b.area})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Check In Date */}
        <div className="flex-1 px-4 py-1.5 text-left">
          <label className="block">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Check-in
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="mt-1 block w-full bg-transparent text-sm font-semibold text-ink focus:outline-none [color-scheme:light]"
            />
          </label>
        </div>

        {/* Check Out Date */}
        <div className="flex-1 px-4 py-1.5 text-left">
          <label className="block">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Check-out
            </span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              min={checkIn}
              className="mt-1 block w-full bg-transparent text-sm font-semibold text-ink focus:outline-none [color-scheme:light]"
            />
          </label>
        </div>

        {/* Guests */}
        <div className="flex-1 px-4 py-1.5 text-left">
          <label className="block">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Guests
            </span>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="mt-1 block w-full bg-transparent text-sm font-semibold text-ink focus:outline-none"
            >
              <option value="all">Any guests</option>
              <option value="1">1 Guest</option>
              <option value="2">2+ Guests</option>
              <option value="4">4+ Guests</option>
              <option value="6">6+ Guests</option>
            </select>
          </label>
        </div>

        {/* Search Submit Button */}
        <div className="px-2 py-1 lg:pl-4">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold text-white transition hover:bg-brand/90 hover:scale-[1.02] active:scale-[0.98] lg:rounded-full lg:py-4"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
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
