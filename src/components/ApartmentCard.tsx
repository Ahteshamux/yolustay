import Link from "next/link";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { bedroomLabel } from "@/lib/format";
import CardGallery from "./CardGallery";
import type { PhotoLoading } from "@/lib/photoLoading";

export default function ApartmentCard({
  apartment,
  building,
  photoLoading = "lazy",
}: {
  apartment: ApartmentRow;
  /** Pass `photoLoadingFor(index)` from a grid; cards below the fold stay lazy. */
  photoLoading?: PhotoLoading;
  /** Passed in rather than looked up: this renders inside a client component. */
  building?: BuildingRow;
}) {
  return (
    <Link
      href={`/apartments/${apartment.slug}`}
      draggable={false}
      className="group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2">
        <CardGallery
          images={apartment.images}
          alt={`${apartment.name} at ${building?.name ?? "Yolu"}`}
          // Written per photo in the admin's SEO panel; the card shows the
          // same photos as the listing page, so it uses the same text.
          alts={apartment.imageAlts}
          label={apartment.name}
          // The grid is three columns of about 350px inside max-w-6xl, so a
          // viewport-relative size asked desktops for a 640px photo.
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 360px"
          firstPhoto={photoLoading}
        />
        {apartment.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {apartment.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <h3 className="font-semibold leading-snug text-ink">{apartment.name}</h3>
        <p className="mt-0.5 text-[15px] text-ink/60">
          {building ? `${building.name}, ${building.area}` : "Lahore"}
        </p>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[15px] text-ink/60">
          {[
            bedroomLabel(apartment.bedrooms),
            `${apartment.bathrooms} bath`,
            `${apartment.guests} guests`,
            // Floor area isn't recorded for every listing yet. Showing
            // "0 sq ft" reads as broken, not as an honest gap, so the spec
            // is left out entirely rather than printing a false number.
            ...(apartment.area > 0 ? [`${apartment.area.toLocaleString()} sq ft`] : []),
          ].map((spec, i) => (
            <span key={spec} className="contents">
              {i > 0 && <Dot />}
              <Spec>{spec}</Spec>
            </span>
          ))}
        </div>

        <p className="mt-1.5 text-[15px] text-ink">
          <span className="font-semibold">PKR {apartment.pricePkr.toLocaleString()}</span> night
        </p>
      </div>
    </Link>
  );
}

const Spec = ({ children }: { children: React.ReactNode }) => <span>{children}</span>;
const Dot = () => <span aria-hidden>·</span>;
