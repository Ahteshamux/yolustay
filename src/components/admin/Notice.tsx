/** Confirmation banner shown after a save or delete. */
export default function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="mb-5 flex items-center gap-2.5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="m5 13 4 4L19 7" />
      </svg>
      {children}
    </p>
  );
}
