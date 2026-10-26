import Link from "next/link";
import { site } from "@/data/site";

/**
 * Google Ads suspended the account in September 2026 for implying an official
 * connection with the buildings, and the fix was saying plainly, on the page
 * itself, that there is none. It belongs on every page those names lead on,
 * not only the building's own: an ad or a search result is just as likely to
 * land on one of the apartments.
 *
 * Two buildings carry the name of their developer, Zameen.com, so theirs also
 * names the portal. The others name the building in full, with any mall it
 * shares a name with.
 */
const notices: Record<string, { place: string; parties: string }> = {
  "gold-crest": {
    place: "Gold Crest Mall & Residency",
    parties: "Gold Crest Mall & Residency, its developer or its building management",
  },
  "penta-square": {
    place: "Penta Square",
    parties: "Penta Square, Penta Square Mall, its developer or its building management",
  },
  "park-house": {
    place: "Park House",
    parties: "Park House, its developer or its building management",
  },
};

export default function BuildingDisclaimer({
  building,
  short = false,
  className = "",
}: {
  building: { slug: string; name: string };
  /**
   * One line for the top of a phone screen, where the full note would push
   * the listings down. It says what we are rather than what we are not, so it
   * reads as an introduction; the full note further down still carries the
   * non-affiliation wording.
   */
  short?: boolean;
  className?: string;
}) {
  const notice = notices[building.slug];
  const zameen = building.slug.startsWith("zameen-");
  if (!notice && !zameen) return null;

  if (short) {
    return (
      <p className={`text-xs leading-relaxed text-ink/60 ${className}`}>
        {site.name} independently hosts its own apartments in {notice?.place ?? building.name}.{" "}
        <Link href="/about" className="font-semibold underline">
          About us
        </Link>
      </p>
    );
  }

  return (
    <p
      className={`rounded-card border border-line/15 bg-paper-2 p-4 text-xs leading-relaxed text-ink/60 ${className}`}
    >
      {notice ? (
        <>
          {site.name} independently manages and rents apartments inside {notice.place}. We are not
          affiliated with, endorsed by, or acting on behalf of {notice.parties}.
        </>
      ) : (
        <>
          {site.name} independently manages and rents apartments inside {building.name}. We are not
          Zameen.com and are not affiliated with, endorsed by, or acting on behalf of Zameen.com or
          the building&apos;s developer.
        </>
      )}{" "}
      <Link href="/about" className="font-semibold underline">
        Read more
      </Link>
      .
    </p>
  );
}
