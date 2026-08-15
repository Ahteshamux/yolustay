import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SmartImage from "@/components/SmartImage";
import StickyWhatsApp from "@/components/StickyWhatsApp";
import { apartmentsByBuilding } from "@/data/apartments";
import { buildings } from "@/data/buildings";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Buildings we host in — DHA Lahore",
  description:
    "Penta Square, Gold Crest, Opus, Goldberg and Aurum — the five DHA Lahore towers where Yolu manages serviced apartments.",
};

export default function BuildingsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Buildings"
        title="Five towers. One standard of service."
        subtitle="We manage apartments inside Lahore's most recognisable DHA addresses. Pick a building to see everything available in it."
      />

      <div className="section space-y-6 py-10">
        {buildings.map((building) => {
          const count = apartmentsByBuilding(building.slug).length;
          const from = Math.min(...apartmentsByBuilding(building.slug).map((a) => a.pricePkr));

          return (
            <Link
              key={building.slug}
              href={`/buildings/${building.slug}`}
              className="group grid overflow-hidden rounded-card border border-line/15 bg-white transition
                         hover:border-line/30 hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.2)] sm:grid-cols-[340px_1fr]"
            >
              <div className="relative aspect-[16/10] bg-ink-2 sm:aspect-auto sm:min-h-[220px]">
                <SmartImage
                  src={building.image}
                  alt={building.name}
                  label={building.name}
                  sizes="(max-width: 640px) 100vw, 340px"
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                  {building.area}, {building.city}
                </p>
                <h2 className="mt-1.5 text-xl font-extrabold sm:text-2xl">{building.name}</h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink/60">
                  {building.about}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-ink">
                    {count} {count === 1 ? "apartment" : "apartments"}
                  </span>
                  <span className="text-sm text-ink/70">
                    From <strong>PKR {from.toLocaleString()}</strong> / night
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <StickyWhatsApp
        message={`Hi ${site.name}! Which building would you recommend for my stay in Lahore?`}
        cta="Ask us on WhatsApp"
      />
    </>
  );
}
