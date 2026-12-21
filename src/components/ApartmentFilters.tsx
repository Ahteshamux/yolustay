"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import { photoLoadingFor } from "@/lib/photoLoading";
import ApartmentCard from "./ApartmentCard";
import SortControl, { sortApartments, type SortKey } from "./SortControl";
import HeroSearch, { MobileSearchPill, type SearchValues } from "./HeroSearch";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { AREAS, type AreaKey } from "@/lib/areas";

/** A whole area rides in the building filter as "area:dha", so one control covers both. */
const AREA_PREFIX = "area:";
const areaOf = (value: string) =>
  value.startsWith(AREA_PREFIX) ? (value.slice(AREA_PREFIX.length) as AreaKey) : null;

const BEDROOM_OPTIONS = [
  { value: "all", label: "Any size" },
  { value: "0", label: "Studio" },
  { value: "1", label: "1 Bed" },
  { value: "2", label: "2 Bed" },
  { value: "3", label: "3 Bed" },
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
  const [dates, setDates] = useState({ from: "", to: "" });
  const [sort, setSort] = useState<SortKey>("recommended");

  // Reading the URL after mount rather than during render is deliberate.
  // useSearchParams() opts this component out of server rendering, which sent
  // search engines a page with the heading and nothing beneath it, and made
  // every visitor wait for JavaScript before a single apartment appeared.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const applied = {
      // The home search sends ?area=dha for a whole area.
      building:
        params.get("building") ??
        (params.get("area") && params.get("area")! in AREAS ? `${AREA_PREFIX}${params.get("area")}` : null),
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
      const area = areaOf(building);
      if (area) {
        const b = buildings.find((x) => x.slug === a.buildingSlug);
        if (!b || !AREAS[area]?.match(b.area)) return false;
      } else if (building !== "all" && a.buildingSlug !== building) return false;
      if (bedrooms !== "all" && a.bedrooms !== Number(bedrooms)) return false;
      if (guests !== "all" && a.guests < Number(guests)) return false;
      return true;
    });

    // Featured first, then the order the admin gave them.
    const featuredFirst = [...filtered].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return sortApartments(featuredFirst, sort);
  }, [apartments, buildings, building, bedrooms, guests, sort]);

  const area = areaOf(building);
  const searchValues = {
    area: area ?? undefined,
    building: building !== "all" && !area ? building : undefined,
    checkIn: dates.from,
    checkOut: dates.to,
    guests: guests === "all" ? 0 : Number(guests),
  };
  // Remount the search whenever the filters change, so it always shows them.
  const searchKey = `${building}|${dates.from}|${dates.to}|${guests}`;

  const applySearch = (v: SearchValues) => {
    const nextBuilding = v.building ?? (v.area ? `${AREA_PREFIX}${v.area}` : "all");
    setBuilding(nextBuilding);
    setDates({ from: v.checkIn, to: v.checkOut });
    setGuests(v.guests > 0 ? String(v.guests) : "all");
    const query = new URLSearchParams();
    if (v.building) query.set("building", v.building);
    else if (v.area) query.set("area", v.area);
    if (v.guests > 0) query.set("guests", String(v.guests));
    if (v.checkIn) query.set("checkIn", v.checkIn);
    if (v.checkOut) query.set("checkOut", v.checkOut);
    const qs = query.toString();
    window.history.replaceState(null, "", qs ? `/apartments?${qs}` : "/apartments");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clear = () => {
    setBuilding("all");
    setBedrooms("all");
    setGuests("all");
    setDates({ from: "", to: "" });
  };


  return (
    <>
      {/*
        The same search as the home page, filled in with what was searched.
        Searching again narrows this list in place and updates the address,
        so the results and the link stay in step without a reload.
      */}
      <div className="sticky top-[72px] z-30 -mx-4 mb-4 bg-paper-2/95 px-4 pb-3 pt-1 sm:mx-0 sm:px-0">
        <div className="hidden lg:block">
          <HeroSearch key={searchKey} buildings={buildings} initial={searchValues} onSearch={applySearch} />
        </div>
        <div className="lg:hidden">
          <MobileSearchPill key={searchKey} buildings={buildings} initial={searchValues} onSearch={applySearch} />
        </div>
      </div>

      {/* Size is the one filter the search does not ask, so it sits under it as chips. */}
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {BEDROOM_OPTIONS.map((o) => (
          <Chip key={o.value} active={bedrooms === o.value} onClick={() => setBedrooms(o.value)}>
            {o.label}
          </Chip>
        ))}
      </div>

      {/*
        The page still needs one h1, and search engines still read it. It sits
        with the count instead of in a block above the search, so it costs a
        line rather than a screen.
      */}
      <h1 className="title-md mb-6">
        {results.length} {results.length === 1 ? "apartment" : "apartments"} in{" "}
        {building === "all"
          ? "Lahore"
          : areaOf(building)
            ? (AREAS[areaOf(building)!]?.name ?? "Lahore")
            : (buildings.find((b) => b.slug === building)?.name ?? "Lahore")}
      </h1>

      {results.length > 0 ? (
        <>
          {/* Cards are h3s; without this they skip a level under the h1. */}
          <h2 className="sr-only">Available apartments</h2>
          {results.length > 1 && (
            <div className="-mt-2 mb-4 flex justify-end">
              <SortControl value={sort} onChange={setSort} />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {results.map((apartment, index) => (
              <ApartmentCard
                key={apartment.slug}
                apartment={apartment}
                photoLoading={photoLoadingFor(index)}
                building={buildings.find((b) => b.slug === apartment.buildingSlug)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-3xl bg-white px-6 py-16 text-center">
          <p className="text-base font-semibold">Nothing matches those filters</p>
          <p className="mt-2 text-sm text-muted">
            Try widening your search, or message us and we&rsquo;ll find something.
          </p>
          <button
            type="button"
            onClick={clear}
            className="pill-link mt-5 !bg-paper-2 hover:!bg-subtle"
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
      className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-[18px] text-sm font-semibold transition ${
        active ? "bg-ink text-white" : "bg-white text-ink hover:bg-subtle"
      }`}
    >
      {children}
    </button>
  );
}

