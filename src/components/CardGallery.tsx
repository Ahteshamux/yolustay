"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SmartImage from "./SmartImage";

/**
 * Swipeable photos inside a listing card.
 *
 * The card is a link, so every control here has to stop the click reaching it —
 * otherwise paging through photos would navigate away instead. Dragging is
 * caught the same way: a swipe that ends past the threshold changes the photo
 * and never counts as a tap on the card.
 */

/** A card is a preview, not the gallery. The rest are on the apartment page. */
const MAX = 5;
/** How far a drag must travel before it counts as a swipe. */
const SWIPE = 60;

export default function CardGallery({
  images,
  alt,
  label,
  sizes,
}: {
  images: string[];
  alt: string;
  label?: string;
  sizes?: string;
}) {
  const photos = images.length ? images.slice(0, MAX) : [""];
  // How far the last gesture travelled, so a swipe is not mistaken for a tap.
  const dragged = useRef(0);
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const many = photos.length > 1;

  const go = (step: 1 | -1) =>
    setState(([current]) => [(current + step + photos.length) % photos.length, step]);

  // Buttons inside a link: without this, every tap follows the href.
  const intercept = (fn: () => void) => (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    fn();
  };

  return (
    <div
      className="group/gallery relative h-full w-full overflow-hidden bg-ink-2"
      // An anchor is natively draggable, so a swipe inside the card started a
      // browser link-drag and the gesture never reached the carousel.
      draggable={false}
      onDragStart={(event) => event.preventDefault()}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          className="absolute inset-0"
          // Vertical page scrolling must still work through the photo.
          style={{ touchAction: "pan-y" }}
          initial={{ x: direction === 0 ? 0 : direction > 0 ? "100%" : "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: direction > 0 ? "-100%" : "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 34 }}
          drag={many ? "x" : false}
          dragMomentum={false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -SWIPE) go(1);
            else if (info.offset.x > SWIPE) go(-1);
          }}
          // Every press starts the measurement again. Without this a plain tap
          // still carries the distance of the last swipe, and the first tap
          // after paging through photos would be swallowed instead of opening
          // the apartment.
          onPointerDown={() => {
            dragged.current = 0;
          }}
          onDrag={(_, info) => {
            dragged.current = info.offset.x;
          }}
          // A swipe finishes as a click on the card; swallow that one.
          onClickCapture={(event: React.MouseEvent) => {
            if (Math.abs(dragged.current) > 6) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          <SmartImage
            src={photos[index]}
            alt={photos.length > 1 ? `${alt} — photo ${index + 1}` : alt}
            label={label}
            sizes={sizes}
          />
        </motion.div>
      </AnimatePresence>

      {many && (
        <>
          <Arrow side="left" onClick={intercept(() => go(-1))} />
          <Arrow side="right" onClick={intercept(() => go(1))} />

          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
            {photos.map((photo, i) => (
              <span
                key={`${photo}-${i}`}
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

function Arrow({ side, onClick }: { side: "left" | "right"; onClick: (e: React.MouseEvent) => void }) {
  const isLeft = side === "left";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isLeft ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full
                  bg-white/90 text-ink shadow-[0_2px_10px_-2px_rgba(0,0,0,0.45)]
                  opacity-0 transition hover:bg-white hover:scale-105 active:scale-95
                  focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2
                  group-hover/gallery:opacity-100 ${isLeft ? "left-2" : "right-2"}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={isLeft ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );
}
