"use client";

import { useState } from "react";
import SmartImage from "./SmartImage";
import WhatsAppButton from "./WhatsAppButton";
import { carCategories } from "@/data/cars";
import type { CarRow } from "@/db/schema";
import { site } from "@/data/site";

export default function CarGrid({ cars }: { cars: CarRow[] }) {
  const [category, setCategory] = useState<string>("All");

  const visible = category === "All" ? cars : cars.filter((c) => c.category === category);

  return (
    <>
      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {carCategories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
              category === c
                ? "border-brand bg-brand text-white"
                : "border-line/25 bg-white text-ink/70 hover:border-ink hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((car) => (
          <article
            key={car.slug}
            className="flex flex-col overflow-hidden rounded-card border border-line/15 bg-white"
          >
            <div className="relative aspect-[4/3] bg-ink-2">
              <SmartImage
                src={car.image}
                alt={car.name}
                label={car.name}
                sizes="(max-width: 640px) 90vw, 33vw"
              />
              <span className="absolute left-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur">
                {car.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-base font-bold">{car.name}</h3>
              <p className="mt-1 text-sm text-ink/60">
                PKR {car.pricePkr.toLocaleString()} / day · ${car.priceUsd}
              </p>

              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                <MiniSpec label="Seats" value={`${car.seats}`} />
                <MiniSpec label="Model" value={car.modelYears} />
                <MiniSpec label="Driver" value={car.withDriver ? "Included" : "Optional"} />
              </dl>

              <WhatsAppButton
                message={`Hi ${site.name}! I'd like to rent the ${car.name} (PKR ${car.pricePkr.toLocaleString()}/day with driver).\nDates: \nRoute: `}
                variant="ink"
                className="mt-5 w-full"
              >
                Book this car
              </WhatsAppButton>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function MiniSpec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-paper-2 px-2 py-2.5">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-0.5 text-xs font-bold">{value}</dd>
    </div>
  );
}
