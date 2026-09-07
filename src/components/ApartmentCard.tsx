import Link from "next/link";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { bedroomLabel } from "@/lib/format";
import CardGallery from "./CardGallery";

export default function ApartmentCard({
  apartment,
  building,
}: {
  apartment: ApartmentRow;
  /** Passed in rather than looked up: this renders inside a client component. */
  building?: BuildingRow;
}) {
  return (
    <Link
      href={`/apartments/${apartment.slug}`}
      draggable={false}
      className="group flex flex-col overflow-hidden rounded-card border border-line/15 bg-white transition
                 hover:-translate-y-0.5 hover:border-line/30 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.18)]
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
        <CardGallery
          images={apartment.images}
          alt={`${apartment.name} at ${building?.name ?? "Yolu"}`}
          // Written per photo in the admin's SEO panel; the card shows the
          // same photos as the listing page, so it uses the same text.
          alts={apartment.imageAlts}
          label={apartment.name}
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 30vw"
        />
        {apartment.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            {apartment.badge}
          </span>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-ink/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          PKR {apartment.pricePkr.toLocaleString()}{" "}
          <span className="font-normal text-white/60">/ night</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
          {building ? `${building.name} · ${building.area}` : "Lahore"}
        </p>
        <h3 className="mt-1.5 text-base font-bold leading-snug">{apartment.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/60">
          {apartment.summary}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs font-medium text-ink/70">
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
      </div>
    </Link>
  );
}

const Spec = ({ children }: { children: React.ReactNode }) => <span>{children}</span>;
const Dot = () => <span className="text-line/60" aria-hidden>·</span>;
