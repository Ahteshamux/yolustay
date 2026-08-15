"use client";

import { useState } from "react";
import SmartImage from "./SmartImage";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-ink-2 sm:aspect-[16/10]">
        <SmartImage
          src={images[active]}
          alt={`${alt} — photo ${active + 1}`}
          label={alt}
          sizes="(max-width: 1024px) 100vw, 60vw"
          priority
        />
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {active + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-ink-2 transition ${
                i === active ? "ring-2 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"
              }`}
            >
              <SmartImage src={img} alt="" label={`${i + 1}`} sizes="25vw" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
