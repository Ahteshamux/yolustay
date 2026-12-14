import Link from "next/link";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { bedroomLabel } from "@/lib/format";
import CardGallery from "./CardGallery";
import Icon, { type IconName } from "./Icon";
import type { PhotoLoading } from "@/lib/photoLoading";

/**
 * The apartment card from the Figma theme: a white card with the photos in
 * a rounded frame, specs with icons, and the price in a cream box so it is
 * the first thing the eye lands on.
 */
export default function ApartmentCard({
  apartment,
  building,
  photoLoading = "lazy",
  sizes = "(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 380px",
}: {
  apartment: ApartmentRow;
  /** Pass `photoLoadingFor(index)` from a grid; cards below the fold stay lazy. */
  photoLoading?: PhotoLoading;
  /** Passed in rather than looked up: this renders inside a client component. */
  building?: BuildingRow;
  /** Narrower rows (four across) can ask for a smaller photo. */
  sizes?: string;
}) {
  const specs: { icon: IconName; label: string }[] = [
    { icon: "bed", label: bedroomLabel(apartment.bedrooms) },
    { icon: "bath", label: `${apartment.bathrooms} bath` },
    { icon: "user", label: `${apartment.guests} guests` },
    // Floor area isn't recorded for every listing yet. Showing "0 sq ft"
    // reads as broken, so the spec is left out rather than printed.
    ...(apartment.area > 0
      ? [{ icon: "area" as const, label: `${apartment.area.toLocaleString()} sq ft` }]
      : []),
  ];

  return (
    <Link
      href={`/apartments/${apartment.slug}`}
      draggable={false}
      className="group flex h-full flex-col rounded-3xl bg-white p-2 transition duration-300 hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div className="relative aspect-[10/7] overflow-hidden rounded-[18px] bg-paper-2">
        <CardGallery
          images={apartment.images}
          alt={`${apartment.name} at ${building?.name ?? "Yolu"}`}
          // Written per photo in the admin's SEO panel; the card shows the
          // same photos as the listing page, so it uses the same text.
          alts={apartment.imageAlts}
          label={apartment.name}
          sizes={sizes}
          firstPhoto={photoLoading}
        />
        {apartment.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {apartment.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-1 pt-3.5">
        <h3 className="truncate text-[17px] font-semibold leading-snug text-ink">{apartment.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Icon name="location" className="h-4 w-4 shrink-0" />
          <span className="truncate">{building ? `${building.name}, ${building.area}` : "Lahore"}</span>
        </p>

        <ul className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px] text-muted">
          {specs.map((spec) => (
            <li key={spec.label} className="flex items-center gap-1.5">
              <Icon name={spec.icon} className="h-4 w-4 shrink-0 text-ink/70" />
              {spec.label}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-3.5">
          <div className="flex items-center justify-between rounded-[14px] bg-cream py-2.5 pl-3.5 pr-2.5">
            <p className="text-ink">
              <span className="text-base font-extrabold">PKR {apartment.pricePkr.toLocaleString()}</span>
              <span className="ml-1.5 text-[13px] text-muted">/ night</span>
            </p>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink transition group-hover:bg-ink group-hover:text-white">
              <Icon name="arrow" direction="right" className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
