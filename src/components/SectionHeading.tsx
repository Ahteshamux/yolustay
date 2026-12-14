import Link from "next/link";
import Icon from "./Icon";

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
      className={`mb-6 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end ${
        centered ? "sm:justify-center sm:text-center" : "sm:justify-between"
      }`}
    >
      <div className={centered ? "mx-auto max-w-3xl" : "max-w-3xl"}>
        <h2 className="title-xl">{title}</h2>
        {subtitle && <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-[17px]">{subtitle}</p>}
      </div>

      {href && !centered && (
        <Link
          href={href}
          className="pill-link group shrink-0 self-start sm:self-auto"
        >
          {linkLabel}
          <Icon name="arrow" direction="right" className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
