"use client";

import { useRef, useState } from "react";
import SmartImage from "./SmartImage";

/**
 * The gallery on an apartment page.
 *
 * Same native scroller as the listing cards: the browser handles the fling,
 * so a finger works here as it does everywhere else. The arrows, the counter
 * and the thumbnails all drive the same scroll position.
 *
 * `alt` is the listing's name — the placeholder label, and the fallback.
 * `alts` is the per-photo alt text written in the admin's SEO panel, aligned
 * by position with `images`. An empty entry falls back to the numbered
 * description rather than to nothing: a listing photo is never decorative.
 */
export default function Gallery({
  images,
  alt,
  alts = [],
}: {
  images: string[];
  alt: string;
  alts?: string[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const many = images.length > 1;

  const altFor = (index: number) =>
    alts[index]?.trim() || (many ? `${alt}, photo ${index + 1}` : alt);

  return (
    <div>
      <div className="group relative -mx-4 aspect-[5/4] overflow-hidden bg-paper-2 sm:mx-0 sm:aspect-[16/10] sm:rounded-2xl">
        <div
          ref={scroller}
          onScroll={(event) => {
            const el = event.currentTarget;
            const at = Math.round(el.scrollLeft / el.clientWidth);
            if (at !== active) setActive(at);
          }}
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden
                     [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div key={`${img}-${i}`} className="relative h-full w-full flex-none snap-center">
              <SmartImage
                src={img}
                alt={altFor(i)}
                label={alt}
                sizes="(max-width: 1024px) 100vw, 60vw"
                // The first is the one on screen when the page opens.
                priority={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>

        {many && (
          <>
            <Arrow
              side="left"
              onStep={(direction) => {
                const el = scroller.current;
                if (!el) return;
                const next = (active + direction + images.length) % images.length;
                el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
                setActive(next);
              }}
            />
            <Arrow
              side="right"
              onStep={(direction) => {
                const el = scroller.current;
                if (!el) return;
                const next = (active + direction + images.length) % images.length;
                el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
                setActive(next);
              }}
            />

            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-white">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {many && (
        <div className="mt-3 hidden grid-cols-4 gap-3 sm:grid">
          {images.map((img, i) => (
            <button
              key={`${img}-thumb-${i}`}
              type="button"
              onClick={() => {
                const el = scroller.current;
                if (!el) return;
                el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
                setActive(i);
              }}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-ink-2 transition ${
                i === active ? "ring-2 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"
              }`}
            >
              {/* The button already announces "Show photo 3" — describing the
                  photo here as well would read it out twice. */}
              <SmartImage src={img} alt="" label={`${i + 1}`} sizes="25vw" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Arrow({
  side,
  onStep,
}: {
  side: "left" | "right";
  onStep: (direction: 1 | -1) => void;
}) {
  const isLeft = side === "left";
  return (
    <button
      type="button"
      onClick={() => onStep(isLeft ? -1 : 1)}
      aria-label={isLeft ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 sm:grid place-items-center rounded-full
                  bg-white/90 text-ink shadow-[0_2px_12px_-2px_rgba(0,0,0,0.45)] backdrop-blur
                  transition hover:bg-white active:scale-95
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink
                  sm:h-11 sm:w-11 ${isLeft ? "left-3" : "right-3"}`}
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
        <path d={isLeft ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}
