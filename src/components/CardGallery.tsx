"use client";

import { useRef, useState } from "react";
import SmartImage from "./SmartImage";
import type { PhotoLoading } from "@/lib/photoLoading";

/**
 * Swipeable photos inside a listing card.
 *
 * This is a scroll container with snap points, not a JavaScript gesture. The
 * browser already knows how to fling a row of images with a finger, and doing
 * it natively sidesteps the thing that kept breaking: the card is a link, so a
 * drag implemented in script fought the browser's own drag-a-link behaviour
 * and the swipe went nowhere. A scroll is not a click, so nothing has to be
 * intercepted and nothing navigates by accident.
 *
 * The arrows scroll the same container, and only have to swallow their own
 * click so it does not reach the link around them.
 */

/** A card is a preview. The rest of the photos are on the apartment page. */
const MAX = 5;

export default function CardGallery({
  images,
  alt,
  alts = [],
  label,
  sizes,
  firstPhoto = "lazy",
}: {
  images: string[];
  alt: string;
  /** Per-photo alt text from the admin's SEO panel, aligned with `images`. */
  alts?: string[];
  label?: string;
  sizes?: string;
  /** How the first photo loads. The others always wait until scrolled to. */
  firstPhoto?: PhotoLoading;
}) {
  const photos = images.length ? images.slice(0, MAX) : [""];
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = photos.length > 1;

  const altFor = (i: number) => alts[i]?.trim() || (many ? `${alt}, photo ${i + 1}` : alt);

  return (
    <div className="group/gallery relative h-full w-full overflow-hidden bg-ink-2">
      <div
        ref={scroller}
        onScroll={(event) => {
          const el = event.currentTarget;
          const at = Math.round(el.scrollLeft / el.clientWidth);
          if (at !== index) setIndex(at);
        }}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden
                   [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, i) => (
          <div key={`${photo}-${i}`} className="relative h-full w-full flex-none snap-center">
            <SmartImage
              src={photo}
              alt={altFor(i)}
              label={label}
              sizes={sizes}
              // Only the photo on show is worth fetching up front; the rest
              // arrive as they are scrolled to.
              priority={i === 0 && firstPhoto === "priority"}
              loading={i === 0 && firstPhoto !== "lazy" ? "eager" : "lazy"}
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
              const next = (index + direction + photos.length) % photos.length;
              el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
              setIndex(next);
            }}
          />
          <Arrow
            side="right"
            onStep={(direction) => {
              const el = scroller.current;
              if (!el) return;
              const next = (index + direction + photos.length) % photos.length;
              el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
              setIndex(next);
            }}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
            {photos.map((photo, i) => (
              <span
                key={`${photo}-dot-${i}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        </>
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
      onClick={(event) => {
        // The arrow sits inside the card's link.
        event.preventDefault();
        event.stopPropagation();
        onStep(isLeft ? -1 : 1);
      }}
      aria-label={isLeft ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full
                  bg-white/90 text-ink shadow-[0_2px_10px_-2px_rgba(0,0,0,0.45)]
                  transition hover:bg-white hover:scale-105 active:scale-95
                  focus-visible:outline-2 focus-visible:outline-offset-2
                  md:grid md:opacity-0 md:group-hover/gallery:opacity-100
                  ${isLeft ? "left-2" : "right-2"}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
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
