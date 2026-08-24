"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

/**
 * Two-step delete. Deletes are permanent, so the first click only arms the
 * button and the second one submits.
 *
 * This used to ask through window.confirm(). Browsers offer to block a page
 * from opening more dialogs after a few of them, and a blocked confirm()
 * simply returns false — so the button quietly stopped deleting anything,
 * with no message and nothing in the console to explain it.
 */
export default function DeleteButton({
  name,
  blockedReason,
}: {
  name: string;
  /** When set, deletion is refused and this explains why. */
  blockedReason?: string;
}) {
  const { pending } = useFormStatus();
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (blockedReason) {
    return (
      <span
        title={blockedReason}
        className="cursor-not-allowed rounded-lg border border-line/25 px-2.5 py-1.5 text-xs
                   font-semibold text-ink/35"
      >
        Delete
      </span>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={armed ? `Confirm deleting ${name}` : `Delete ${name}`}
      onClick={(event) => {
        if (armed) return; // second click submits
        event.preventDefault();
        setArmed(true);
        // Reverts on its own, so a stray click can't leave it armed.
        timer.current = setTimeout(() => setArmed(false), 5000);
      }}
      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition
                  disabled:opacity-50 ${
                    armed
                      ? "border-red-600 bg-red-600 text-white hover:bg-red-700"
                      : "border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                  }`}
    >
      {pending ? "Deleting…" : armed ? "Tap to confirm" : "Delete"}
    </button>
  );
}
