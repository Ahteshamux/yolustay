"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SmartImage from "./SmartImage";
import Icon from "./Icon";

/**
 * The apartment photos.
 *
 * Phone: one swipeable photo with a frosted counter, and four small photos
 * under it that jump to their place. Desktop: the Figma mosaic, one large
 * photo beside a 2 × 2 grid. Any photo, or "Show all photos", opens a
 * full-screen viewer that swipes, takes arrow keys, and closes on Escape.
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
  const [viewer, setViewer] = useState<number | null>(null);
  const many = images.length > 1;

  const altFor = (index: number) =>
    alts[index]?.trim() || (many ? `${alt}, photo ${index + 1}` : alt);

  const goTo = (i: number) => {
    scroller.current?.scrollTo({ left: i * scroller.current.clientWidth, behavior: "smooth" });
    setActive(i);
  };

  return (
    <div>
      {/* Phone and tablet */}
      <div className="lg:hidden">
        <div className="relative aspect-[358/300] overflow-hidden rounded-3xl bg-paper-2 sm:aspect-[16/10]">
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
              <button
                type="button"
                key={`${img}-${i}`}
                onClick={() => setViewer(i)}
                aria-label={`Open photo ${i + 1} full screen`}
                className="relative h-full w-full flex-none snap-center"
              >
                <SmartImage
                  src={img}
                  alt={altFor(i)}
                  label={alt}
                  // Hidden from 1024px up, where the mosaic takes over: ask for the
                  // smallest file so the desktop does not fetch this photo twice.
                  sizes="(max-width: 1023px) 100vw, 1px"
                  priority={i === 0}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </button>
            ))}
          </div>
          {many && (
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-3 py-1.5 text-[13px] font-bold text-ink backdrop-blur-md">
              <Icon name="image" className="h-4 w-4" />
              {active + 1} / {images.length}
            </span>
          )}
        </div>

        {many && (
          <div className="mt-2 grid grid-cols-4 gap-2">
            {images.slice(1, 5).map((img, n) => {
              const i = n + 1;
              return (
                <button
                  key={`${img}-thumb-${i}`}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === active}
                  className={`relative aspect-[5/4] overflow-hidden rounded-[14px] bg-paper-2 transition ${
                    i === active ? "ring-2 ring-ink ring-offset-2 ring-offset-paper-2" : ""
                  }`}
                >
                  {/* The button already says "Show photo 3", so no alt here. */}
                  <SmartImage src={img} alt="" label={`${i + 1}`} sizes="90px" loading="lazy" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop mosaic */}
      <div className="relative hidden h-[520px] gap-2 overflow-hidden rounded-3xl lg:flex">
        <button
          type="button"
          onClick={() => setViewer(0)}
          aria-label="Open the photos full screen"
          className="group relative h-full flex-1 overflow-hidden bg-paper-2"
        >
          <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.02]">
            <SmartImage src={images[0] ?? ""} alt={altFor(0)} label={alt} sizes="(min-width: 1024px) 760px, 1px" loading="eager" />
          </div>
        </button>
        {many && (
          <div className="grid h-full flex-1 grid-cols-2 grid-rows-2 gap-2">
            {[1, 2, 3, 4].map((i) =>
              images[i] ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => setViewer(i)}
                  aria-label={`Open photo ${i + 1} full screen`}
                  className="group relative overflow-hidden bg-paper-2"
                >
                  <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]">
                    <SmartImage src={images[i]} alt={altFor(i)} label={alt} sizes="300px" />
                  </div>
                </button>
              ) : (
                <div key={i} className="bg-subtle" />
              ),
            )}
          </div>
        )}
        {many && (
          <button
            type="button"
            onClick={() => setViewer(0)}
            className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-ink shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)] transition hover:bg-paper-2"
          >
            <Icon name="image" className="h-[18px] w-[18px]" />
            Show all {images.length} photos
          </button>
        )}
      </div>

      {viewer !== null && (
        <Viewer images={images} altFor={altFor} label={alt} start={viewer} onClose={() => setViewer(null)} />
      )}
    </div>
  );
}

function Viewer({
  images,
  altFor,
  label,
  start,
  onClose,
}: {
  images: string[];
  altFor: (i: number) => string;
  label: string;
  start: number;
  onClose: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(start);

  const step = useCallback(
    (direction: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      const next = Math.min(images.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth) + direction));
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [images.length],
  );

  useEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [start, onClose, step]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${label} photos`} className="fixed inset-0 z-[60] flex flex-col bg-ink">
      <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6">
        <span className="text-sm font-semibold">
          {at + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold transition hover:bg-white/20"
        >
          <Icon name="close" className="h-5 w-5" />
          Close
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={track}
          onScroll={(event) => {
            const el = event.currentTarget;
            setAt(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div key={`${img}-full-${i}`} className="relative h-full w-full flex-none snap-center">
              <div className="absolute inset-0 [&_img]:!object-contain">
                <SmartImage src={img} alt={altFor(i)} label={label} sizes="100vw" loading={Math.abs(i - start) < 2 ? "eager" : "lazy"} />
              </div>
            </div>
          ))}
        </div>
        {at > 0 && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous photo"
            className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink sm:grid"
          >
            <Icon name="arrow" direction="left" className="h-5 w-5" />
          </button>
        )}
        {at < images.length - 1 && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next photo"
            className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink sm:grid"
          >
            <Icon name="arrow" direction="right" className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
