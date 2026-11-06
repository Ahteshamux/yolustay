"use client";

import { Children, isValidElement, useState, type ReactNode } from "react";

/**
 * Shortens a long list on a phone, where every card is a full screen tall.
 *
 * The rest stay in the HTML, only hidden, so search engines still read them and
 * their links, and hidden photos are not downloaded until they are asked for.
 * Tablets and desktops always show everything.
 */
export default function ShowMore({
  children,
  initial,
  label,
  className,
}: {
  children: ReactNode;
  /** How many to show on a phone before the button. */
  initial: number;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const items = Children.toArray(children);

  return (
    <>
      <div className={className}>
        {items.map((item, i) => (
          <div
            key={isValidElement(item) && item.key != null ? item.key : i}
            className={!open && i >= initial ? "max-sm:hidden" : undefined}
          >
            {item}
          </div>
        ))}
      </div>
      {!open && items.length > initial && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 min-h-12 w-full rounded-2xl bg-cool px-5 text-sm font-semibold text-ink sm:hidden"
        >
          {label}
        </button>
      )}
    </>
  );
}
