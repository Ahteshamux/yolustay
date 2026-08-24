"use client";

import { useState } from "react";
import SmartImage from "./SmartImage";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const many = images.length > 1;

  // Wrapping means the arrows never dead-end: 14 photos is a lot to click
  // back through when you overshoot the last one.
  const step = (direction: -1 | 1) =>
    setActive((current) => (current + direction + images.length) % images.length);

  return (
    <div>
      <div
        className="group relative aspect-[4/3] overflow-hidden rounded-card bg-ink-2 sm:aspect-[16/10]"
        // Arrow keys work once the gallery has been clicked or tabbed into.
        onKeyDown={(event) => {
          if (!many) return;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
        }}
        tabIndex={many ? 0 : undefined}
        role={many ? "group" : undefined}
        aria-label={many ? `${alt} — photo gallery` : undefined}
      >
        <SmartImage
          src={images[active]}
          alt={`${alt} — photo ${active + 1}`}
          label={alt}
          sizes="(max-width: 1024px) 100vw, 60vw"
          priority
        />

        {many && (
          <>
            <Arrow direction="prev" onClick={() => step(-1)} />
            <Arrow direction="next" onClick={() => step(1)} />

            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {many && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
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

/**
 * Always visible on touch, where there is no hover to reveal it, and always
 * visible on desktop too — a control you have to discover is a control most
 * people never find.
 */
function Arrow({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const isPrev = direction === "prev";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isPrev ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full
                  bg-white/90 text-ink shadow-[0_2px_12px_-2px_rgba(0,0,0,0.45)] backdrop-blur
                  transition hover:bg-white active:scale-95
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink
                  sm:h-11 sm:w-11 ${isPrev ? "left-3" : "right-3"}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={isPrev ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}
