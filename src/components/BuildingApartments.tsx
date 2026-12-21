"use client";

import { useState, type ReactNode } from "react";
import ApartmentCard from "./ApartmentCard";
import SortControl, { sortApartments, type SortKey } from "./SortControl";
import { photoLoadingFor } from "@/lib/photoLoading";
import { BEST_PHOTOS } from "@/data/bestPhotos";
import type { ApartmentRow, BuildingRow } from "@/db/schema";

/** Every apartment in a list, all shown, best photos first, with a price sort. */
export default function BuildingApartments({
  apartments,
  buildings,
  eagerPhotos = false,
  heading,
  children,
}: {
  apartments: ApartmentRow[];
  /** Looked up by each apartment's building slug. */
  buildings: Record<string, BuildingRow | undefined>;
  /** Load the first few photos straight away (a list that starts high on the page). */
  eagerPhotos?: boolean;
  /** The section heading, so it can share a line with the sort on a phone. */
  heading: ReactNode;
  /** Sits under the heading row, before the cards. */
  children?: ReactNode;
}) {
  const [sort, setSort] = useState<SortKey>("recommended");
  // "Recommended" puts the best-photographed apartments first, in the order of
  // the list in src/data/bestPhotos.ts, then the rest as they were.
  const rank = (slug: string) => {
    const i = BEST_PHOTOS.indexOf(slug);
    return i === -1 ? BEST_PHOTOS.length : i;
  };
  const recommended = [...apartments].sort((a, b) => rank(a.slug) - rank(b.slug));
  const list = sortApartments(recommended, sort);

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        {heading}
        {apartments.length > 1 && <SortControl value={sort} onChange={setSort} />}
      </div>
      {children}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {list.map((a, i) => (
          <ApartmentCard
            key={a.slug}
            apartment={a}
            building={buildings[a.buildingSlug]}
            photoLoading={eagerPhotos ? photoLoadingFor(i) : undefined}
          />
        ))}
      </div>
    </>
  );
}
