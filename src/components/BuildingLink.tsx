import Link from "next/link";
import SmartImage from "@/components/SmartImage";
import type { BuildingRow } from "@/db/schema";
import { buildingDefaults, resolveImageAlt } from "@/lib/seo";

/** One building as a compact row: every building is one tap away, with no sideways scrolling. */
export default function BuildingLink({ building, detail }: { building: BuildingRow; detail: string }) {
  return (
    <Link href={`/buildings/${building.slug}`} className="group flex items-center gap-4 rounded-[20px] bg-white p-2.5 pr-4 transition hover:bg-white/70">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[14px] bg-paper-2">
        <SmartImage
          src={building.image}
          alt={resolveImageAlt(building, 0, buildingDefaults(building).alt(0))}
          label={building.name}
          sizes="80px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">
          {building.name}
        </h3>
        <p className="mt-0.5 text-[15px] text-muted">{detail}</p>
      </div>
    </Link>
  );
}
