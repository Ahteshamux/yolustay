"use client";

import { useState, type ReactNode } from "react";

/**
 * Folds long text on a phone so the facts below it stay close. The full text is
 * always in the HTML, and tablets and desktops always show all of it.
 */
export default function ReadMore({ children, long }: { children: ReactNode; long: boolean }) {
  const [open, setOpen] = useState(false);
  const folded = long && !open;

  return (
    <>
      <div
        className={
          folded
            ? "max-sm:max-h-44 max-sm:overflow-hidden max-sm:[mask-image:linear-gradient(black_65%,transparent)]"
            : undefined
        }
      >
        {children}
      </div>
      {folded && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4 sm:hidden"
        >
          Show more
        </button>
      )}
    </>
  );
}
