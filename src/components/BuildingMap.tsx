import Image from "next/image";
import type { BuildingRow } from "@/db/schema";
import { hasImage } from "@/data/imageManifest";
import Icon from "./Icon";

/**
 * A static map of the building, for "Where you'll be".
 *
 * A picture rather than an embedded Google Map: an embed loads around a
 * megabyte of script on every apartment page for something most guests only
 * glance at. The image lives at /images/maps/<building-slug>.jpg; until one
 * exists, the card shows the address with a link that opens Google Maps.
 */
export default function BuildingMap({ building }: { building: BuildingRow }) {
  const src = `/images/maps/${building.slug}.jpg`;
  const query = encodeURIComponent(`${building.name}, ${building.area}, ${building.city}`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex min-h-[200px] flex-col items-center justify-center overflow-hidden rounded-3xl bg-subtle text-center"
    >
      {hasImage(src) && (
        <Image
          src={src}
          alt={`Map of ${building.name}, ${building.area}, Lahore`}
          fill
          sizes="(max-width: 640px) 100vw, 380px"
          className="object-cover transition duration-500 group-hover:scale-[1.02]"
        />
      )}
      <span className="relative grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-[0_8px_24px_-8px_rgba(223,0,1,0.6)]">
        <Icon name="locationSolid" className="h-6 w-6" />
      </span>
      <span className="relative mt-3 rounded-full bg-white/90 px-3.5 py-1.5 text-[13px] font-semibold text-ink">
        {building.name}, {building.area}
      </span>
      <span className="relative mt-2 text-[13px] font-semibold text-ink underline underline-offset-4">
        Open in Google Maps
      </span>
    </a>
  );
}
