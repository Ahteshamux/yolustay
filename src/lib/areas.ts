import type { ApartmentRow, BuildingRow } from "@/db/schema";

/**
 * The three areas there is real inventory in. A building's `area` is free
 * text ("DHA Phase 4", "Gulberg"), so each area is matched by prefix rather
 * than by an exact value — a new DHA phase lands on the DHA page by itself.
 *
 * There is deliberately no area page for anywhere without apartments: an
 * empty area page is the thin-content pattern the audit warned about.
 */
export const AREAS = {
  dha: { name: "DHA", match: (area: string) => /^DHA\b/i.test(area.trim()) },
  gulberg: { name: "Gulberg", match: (area: string) => /^Gulberg\b/i.test(area.trim()) },
  "johar-town": { name: "Johar Town", match: (area: string) => /^Johar Town\b/i.test(area.trim()) },
} as const;

export type AreaKey = keyof typeof AREAS;

/** The area's buildings that have something to book, and their units, cheapest first. */
export function inArea(key: AreaKey, buildings: BuildingRow[], apartments: ApartmentRow[]) {
  const areaBuildings = buildings.filter((b) => AREAS[key].match(b.area));
  const slugs = new Set(areaBuildings.map((b) => b.slug));
  const units = apartments
    .filter((a) => slugs.has(a.buildingSlug))
    .sort((a, b) => a.pricePkr - b.pricePkr);
  return {
    buildings: areaBuildings.filter((b) => units.some((u) => u.buildingSlug === b.slug)),
    units,
  };
}
