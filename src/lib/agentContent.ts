import { landingPageList } from "@/data/landingPages";
import { site } from "@/data/site";
import {
  ADVANCE_SUMMARY,
  AIRPORT_PICKUP_SUMMARY,
  CANCELLATION_SUMMARY,
  HOUSE_RULES,
  ID_SUMMARY,
  SHORT_STAY_SUMMARY,
  STAY_TIMES_SUMMARY,
} from "@/data/policies";
import { getCachedApartments, getCachedBuildingsWithInventory, getCachedPosts } from "@/db/cached";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { AREAS, type AreaKey } from "@/lib/areas";
import { bedroomLabel } from "@/lib/format";
import { AGENT_TOOLS } from "@/lib/agentToolSchemas";

export { AGENT_TOOLS };

/**
 * Everything the site tells AI agents, in one place: /llms.txt, the Markdown
 * home page (/index.md, see src/lib/pageMarkdown.ts for every page), the
 * MCP server at /mcp and the in-browser WebMCP tools that call it.
 *
 * All of it is built from the same cached rows as the pages, so an agent
 * quoting a price or a building quotes the one on the page it links to.
 */

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

function priceRange(units: ApartmentRow[]) {
  const from = Math.min(...units.map((a) => a.pricePkr));
  const to = Math.max(...units.map((a) => a.pricePkr));
  return from === to ? pkr(from) : `${pkr(from)} to ${pkr(to)}`;
}

export function bookingTerms() {
  return [
    "Stays: booked by the night, one night minimum, at the same nightly rate however long the stay. No lease.",
    `Short stays: ${SHORT_STAY_SUMMARY}`,
    `Check-in needs a CNIC or passport and nothing else. ${ID_SUMMARY} Guests are registered through Hotel Eye, the Punjab Police guest-registration system, as Punjab law requires.`,
    `Times: ${STAY_TIMES_SUMMARY}`,
    "No deposit on standard stays.",
    `House rules: ${HOUSE_RULES.visitors} ${HOUSE_RULES.parties} ${HOUSE_RULES.smoking} ${HOUSE_RULES.pets}`,
    `Payment: ${ADVANCE_SUMMARY}`,
    `Cancellation: ${CANCELLATION_SUMMARY}`,
    `Airport pickup: ${AIRPORT_PICKUP_SUMMARY}`,
    `WhatsApp / phone: ${site.whatsappDisplay}`,
    `Email: ${site.email}`,
    "There is no walk-in office; bookings are arranged by message or call.",
  ];
}

/**
 * The site as Markdown. `withApartments` adds every published apartment,
 * which the home page version carries and llms.txt leaves to the pages.
 */
export async function buildSiteMarkdown({ withApartments = false } = {}) {
  const [apartments, buildings, posts] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
    getCachedPosts(),
  ]);

  const prices = apartments.map((a) => a.pricePkr);
  const lowest = prices.length ? Math.min(...prices) : 0;

  const buildingSections = buildings.map((b) => {
    const units = apartments.filter((a) => a.buildingSlug === b.slug);
    const line = `- [${b.name}](${site.url}/buildings/${b.slug}): ${b.area}, ${b.city}. ${units.length} ${
      units.length === 1 ? "apartment" : "apartments"
    }, ${priceRange(units)} a night.`;
    if (!withApartments) return line;
    const unitLines = units.map((a) => `  - ${apartmentLine(a)}`);
    return [line, ...unitLines].join("\n");
  });

  const postLines = posts.map((p) => `- [${p.title}](${site.url}/blog/${p.slug})`);

  return `# ${site.name}

> ${site.name} manages furnished, serviced apartments inside residential towers in Lahore, Pakistan (DHA, Gulberg and Johar Town), and rents them by the night. ${apartments.length} apartments are listed, from ${pkr(lowest)} a night. Booking is direct over WhatsApp or phone.

## Booking

${bookingTerms().map((t) => `- ${t}`).join("\n")}

## Buildings with apartments available

${buildingSections.join("\n")}

${site.name} is independent. It is not affiliated with Zameen.com or with any building's developer, including Zameen Opal and Zameen Aurum. It only rents apartments and does not offer car rental or private security.

## Pages

- [All apartments](${site.url}/apartments)
- [Daily rental apartments](${site.url}/daily-rental-apartments-lahore)
${landingPageList.map((p) => `- [${p.title}](${site.url}${p.path})`).join("\n")}
- [Apartments in DHA](${site.url}/apartments-in-dha-lahore)
- [Apartments in Gulberg](${site.url}/apartments-in-gulberg-lahore)
- [Apartments in Johar Town](${site.url}/apartments-in-johar-town-lahore)
- [Studio apartments](${site.url}/studio-apartments-lahore)
- [1-bedroom apartments](${site.url}/1-bedroom-apartments-lahore)
- [2 and 3-bedroom apartments](${site.url}/2-bedroom-apartments-lahore)
- [How booking works](${site.url}/how-booking-works)
- [Questions and answers](${site.url}/faq)
- [About](${site.url}/about)
- [Contact](${site.url}/contact)

## For AI agents

- Every apartment, building, guide and listing page above has a Markdown version: add ".md" to its URL (the home page is ${site.url}/index.md), or ask for the page with Accept: text/markdown.
- The whole site in one file: ${site.url}/llms-full.txt
- MCP server (read-only, no sign-in): ${site.url}/mcp
- MCP server card: ${site.url}/.well-known/mcp/server-card.json

## Guides
${postLines.length ? `\n${postLines.join("\n")}\n` : ""}`;
}

function apartmentLine(a: ApartmentRow) {
  return `[${a.name}](${site.url}/apartments/${a.slug}): ${bedroomLabel(a.bedrooms)}, ${a.bathrooms} ${
    a.bathrooms === 1 ? "bathroom" : "bathrooms"
  }, up to ${a.guests} guests, ${pkr(a.pricePkr)} a night.`;
}

/* ── Tools ────────────────────────────────────────────────────────── */


export type ToolResult = {
  content: { type: "text"; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

const text = (t: string, structured?: Record<string, unknown>, isError = false): ToolResult => ({
  content: [{ type: "text", text: t }],
  ...(structured && { structuredContent: structured }),
  ...(isError && { isError }),
});

function summarise(a: ApartmentRow, b: BuildingRow | undefined) {
  return {
    slug: a.slug,
    name: a.name,
    building: b?.name ?? a.buildingSlug,
    area: b?.area ?? "",
    bedrooms: a.bedrooms,
    bathrooms: a.bathrooms,
    guests: a.guests,
    pricePkrPerNight: a.pricePkr,
    ...(a.priceUsd > 0 && { priceUsdPerNight: a.priceUsd }),
    url: `${site.url}/apartments/${a.slug}`,
  };
}

const asInt = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : typeof v === "string" && v.trim() && !Number.isNaN(Number(v)) ? Math.floor(Number(v)) : undefined;

export async function callAgentTool(name: string, args: Record<string, unknown> = {}): Promise<ToolResult> {
  const [apartments, buildings] = await Promise.all([getCachedApartments(), getCachedBuildingsWithInventory()]);
  const buildingOf = (a: ApartmentRow) => buildings.find((b) => b.slug === a.buildingSlug);

  if (name === "search_apartments") {
    const area = typeof args.area === "string" ? args.area.trim().toLowerCase() : "";
    const areaKey = (Object.keys(AREAS) as AreaKey[]).find((k) => AREAS[k].name.toLowerCase() === area);
    const building = typeof args.building === "string" ? args.building.trim().toLowerCase() : "";
    const bedrooms = asInt(args.bedrooms);
    const guests = asInt(args.guests);
    const maxPrice = asInt(args.maxPricePkr);

    const matches = apartments
      .filter((a) => {
        const b = buildingOf(a);
        if (area && !(areaKey && b && AREAS[areaKey].match(b.area))) return false;
        if (building && !(a.buildingSlug.includes(building) || b?.name.toLowerCase().includes(building))) return false;
        if (bedrooms !== undefined && a.bedrooms !== bedrooms) return false;
        if (guests !== undefined && a.guests < guests) return false;
        if (maxPrice !== undefined && a.pricePkr > maxPrice) return false;
        return true;
      })
      .sort((x, y) => x.pricePkr - y.pricePkr)
      .map((a) => summarise(a, buildingOf(a)));

    const body = matches.length
      ? matches
          .map((m) => `- ${m.name} (${m.building}, ${m.area}): ${bedroomLabel(m.bedrooms)}, up to ${m.guests} guests, ${pkr(m.pricePkrPerNight)} a night. ${m.url}`)
          .join("\n")
      : "No apartments match. Try fewer filters, or see all apartments at " + `${site.url}/apartments`;
    return text(`${matches.length} ${matches.length === 1 ? "apartment" : "apartments"} found.\n${body}`, {
      count: matches.length,
      apartments: matches,
    });
  }

  if (name === "get_apartment") {
    const slug = typeof args.slug === "string" ? args.slug.trim() : "";
    const a = apartments.find((x) => x.slug === slug);
    if (!a) return text(`No apartment with the slug "${slug}". Use search_apartments to find one.`, undefined, true);
    const details = {
      ...summarise(a, buildingOf(a)),
      areaSqFt: a.area > 0 ? a.area : undefined,
      summary: a.summary,
      description: a.description,
      amenities: a.amenities,
      photos: a.images.filter((src) => src.startsWith("http")).slice(0, 10),
      book: { whatsapp: site.whatsappDisplay, phone: site.phoneDisplay, email: site.email },
    };
    const t = [
      `# ${a.name}`,
      `${details.building}, ${details.area}. ${bedroomLabel(a.bedrooms)}, ${a.bathrooms} ${a.bathrooms === 1 ? "bathroom" : "bathrooms"}, up to ${a.guests} guests${a.area > 0 ? `, ${a.area} sq ft` : ""}.`,
      `${pkr(a.pricePkr)} a night.`,
      a.description || a.summary,
      a.amenities.length ? `Amenities: ${a.amenities.join(", ")}.` : "",
      `Book on WhatsApp or by phone: ${site.whatsappDisplay}. Page: ${details.url}`,
    ]
      .filter(Boolean)
      .join("\n\n");
    return text(t, details);
  }

  if (name === "get_booking_info") {
    const terms = bookingTerms();
    return text(terms.map((t) => `- ${t}`).join("\n"), {
      terms,
      whatsapp: site.whatsappDisplay,
      phone: site.phoneDisplay,
      email: site.email,
    });
  }

  return text(`Unknown tool "${name}".`, undefined, true);
}
