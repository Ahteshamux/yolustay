import Link from "next/link";
import { site } from "@/data/site";

/**
 * Two buildings carry the name of their developer, Zameen.com. Google Ads
 * suspended the account in September 2026 for implying an official
 * connection, and the fix was saying plainly, on the page itself, that there
 * is none. It belongs on every page those names lead on, not only the
 * building's own: an ad or a search result is just as likely to land on one
 * of the apartments.
 */
export default function ZameenDisclaimer({
  building,
  className = "",
}: {
  building: { slug: string; name: string };
  className?: string;
}) {
  if (!building.slug.startsWith("zameen-")) return null;

  return (
    <p
      className={`rounded-card border border-line/15 bg-paper-2 p-4 text-xs leading-relaxed text-ink/60 ${className}`}
    >
      {site.name} independently manages and rents apartments inside {building.name}. We are not
      Zameen.com and are not affiliated with, endorsed by, or acting on behalf of Zameen.com or the
      building&apos;s developer.{" "}
      <Link href="/about" className="font-semibold underline">
        Read more
      </Link>
      .
    </p>
  );
}
