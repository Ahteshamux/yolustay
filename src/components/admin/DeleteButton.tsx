"use client";

import { useFormStatus } from "react-dom";

/** Submit button that asks for confirmation first. Deletes are permanent. */
export default function DeleteButton({ name }: { name: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm(`Delete “${name}”?\n\nThis cannot be undone.`)) {
          e.preventDefault();
        }
      }}
      className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold
                 text-red-700 transition hover:border-red-400 hover:bg-red-50
                 disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
