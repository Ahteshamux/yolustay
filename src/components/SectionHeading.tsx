import Link from "next/link";

type Props = {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "View all",
  align = "left",
}: Props) {
  const centered = align === "center";

  return (
    <div
      className={`mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end ${
        centered ? "sm:justify-center sm:text-center" : "sm:justify-between"
      }`}
    >
      <div className={centered ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2.5 text-sm leading-relaxed text-ink/60 sm:text-base">{subtitle}</p>}
      </div>

      {href && !centered && (
        <Link
          href={href}
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start text-sm font-semibold underline underline-offset-4 hover:text-ink/70 sm:self-auto"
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
