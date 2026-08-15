import Link from "next/link";

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel = "View all",
  align = "left",
}: Props) {
  const centered = align === "center";

  return (
    <div
      className={`mb-8 flex flex-col gap-4 sm:flex-row sm:items-end ${
        centered ? "sm:justify-center sm:text-center" : "sm:justify-between"
      }`}
    >
      <div className={centered ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {eyebrow && (
          <p className="mb-2 inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2.5 text-sm leading-relaxed text-ink/60 sm:text-base">{subtitle}</p>}
      </div>

      {href && !centered && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:text-ink/70"
        >
          {linkLabel}
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      )}
    </div>
  );
}
