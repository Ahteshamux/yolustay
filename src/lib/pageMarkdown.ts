import { site } from "@/data/site";
import { idRuleFor } from "@/data/policies";
import {
  apartmentsFaqs,
  buildingFaqs,
  contactFaqs,
  dailyRentalFaqs,
  dhaApartmentsFaqs,
  faqPageGroups,
  gulbergApartmentsFaqs,
  joharTownApartmentsFaqs,
  oneBedroomApartmentsFaqs,
  studioApartmentsFaqs,
  twoAndThreeBedroomApartmentsFaqs,
  type Faq,
} from "@/data/faqs";
import { landingPageList, priceFrom } from "@/data/landingPages";
import { getCachedApartments, getCachedBuildingsWithInventory, getCachedPosts } from "@/db/cached";
import type { ApartmentRow, BuildingRow } from "@/db/schema";
import { bookingTerms, buildSiteMarkdown } from "@/lib/agentContent";
import { AREAS, inArea, type AreaKey } from "@/lib/areas";
import { bedroomLabel } from "@/lib/format";
import { htmlToMarkdown } from "@/lib/htmlToMarkdown";
import { fillPostFigures } from "@/lib/postFigures";

/**
 * Markdown versions of the site's pages, for AI agents. Reached two ways:
 * the page's URL with ".md" added (/apartments/gold-crest-studio-suite.md),
 * or the page's own URL asked for with Accept: text/markdown. Both land on
 * src/app/md/[[...path]]/route.ts, which calls pageMarkdown().
 *
 * Built from the same cached rows and FAQ data as the HTML pages. A path with
 * no Markdown version returns null and the agent gets the HTML page instead.
 */

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;
const page = (path: string) => `${site.url}${path}`;

function faqSection(faqs: Faq[] | undefined, heading = "Questions and answers") {
  if (!faqs?.length) return "";
  return `\n## ${heading}\n\n${faqs.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}\n`;
}

function unitLine(a: ApartmentRow, b: BuildingRow | undefined) {
  return `- [${a.name}](${page(`/apartments/${a.slug}`)})${b ? `, ${b.name}, ${b.area}` : ""}: ${bedroomLabel(a.bedrooms)}, ${a.bathrooms} ${
    a.bathrooms === 1 ? "bathroom" : "bathrooms"
  }, up to ${a.guests} guests, ${pkr(a.pricePkr)} a night.`;
}

const footer = `\n---\n\nBook on WhatsApp or by phone: ${site.whatsappDisplay}. Email: ${site.email}. Site summary for AI assistants: ${page("/llms.txt")}\n`;

/** A list page: heading, intro, units cheapest first, FAQs. */
function listing(title: string, intro: string, url: string, units: ApartmentRow[], buildings: BuildingRow[], faqs?: Faq[]) {
  const sorted = [...units].sort((a, b) => a.pricePkr - b.pricePkr);
  const lines = sorted.map((a) => unitLine(a, buildings.find((b) => b.slug === a.buildingSlug)));
  const range = sorted.length ? ` From ${pkr(sorted[0].pricePkr)} a night.` : "";
  return `# ${title}\n\n> ${intro} ${sorted.length} ${sorted.length === 1 ? "apartment" : "apartments"} listed.${range}\n\nPage: ${url}\n\n## Apartments\n\n${lines.join("\n")}\n${faqSection(faqs)}${footer}`;
}

export function apartmentMarkdown(a: ApartmentRow, b: BuildingRow | undefined) {
  const photos = a.images.filter((src) => src.startsWith("http")).slice(0, 10);
  return [
    `# ${a.name}`,
    `> ${bedroomLabel(a.bedrooms)} apartment${b ? ` in ${b.name}, ${b.area}, ${b.city}` : " in Lahore"}. Up to ${a.guests} guests, ${a.bathrooms} ${
      a.bathrooms === 1 ? "bathroom" : "bathrooms"
    }${a.area > 0 ? `, ${a.area} sq ft` : ""}. ${pkr(a.pricePkr)} a night${a.priceUsd > 0 ? ` (about USD ${a.priceUsd})` : ""}, booked by the night.`,
    `Page: ${page(`/apartments/${a.slug}`)}`,
    a.description || a.summary,
    a.amenities.length ? `## Amenities\n\n${a.amenities.map((x) => `- ${x}`).join("\n")}` : "",
    b
      ? `## The building\n\n[${b.name}](${page(`/buildings/${b.slug}`)}), ${b.area}, ${b.city}.${b.blurb ? ` ${b.blurb}` : ""}${
          b.nearby.length ? `\n\nNearby: ${b.nearby.join("; ")}.` : ""
        }`
      : "",
    `## Booking\n\n- ID: ${idRuleFor(a.buildingSlug)}\n${bookingTerms()
      .filter((t) => !t.startsWith("Check-in needs"))
      .map((t) => `- ${t}`)
      .join("\n")}`,
    photos.length ? `## Photos\n\n${photos.map((src, i) => `![${a.imageAlts[i] || a.name}](${src})`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n", footer);
}

export function buildingMarkdown(b: BuildingRow, units: ApartmentRow[]) {
  const sorted = [...units].sort((x, y) => x.pricePkr - y.pricePkr);
  return [
    `# ${b.name}, ${b.area}, ${b.city}`,
    `> ${site.name} rents ${sorted.length} furnished ${sorted.length === 1 ? "apartment" : "apartments"} inside ${b.name}, by the night${
      sorted.length ? `, from ${pkr(sorted[0].pricePkr)}` : ""
    }. ${site.name} is independent of the building's developer.`,
    `Page: ${page(`/buildings/${b.slug}`)}`,
    b.about ? htmlToMarkdown(b.about, site.url) : b.blurb,
    b.nearby.length ? `## What's nearby\n\n${b.nearby.map((n) => `- ${n}`).join("\n")}` : "",
    `## Apartments\n\n${sorted.map((a) => unitLine(a, undefined)).join("\n")}`,
    `## ID at check-in\n\n${idRuleFor(b.slug)}`,
    faqSection(buildingFaqs[b.slug]).trim(),
  ]
    .filter(Boolean)
    .join("\n\n")
    .concat("\n", footer);
}

const AREA_PAGES: Record<string, { key: AreaKey; faqs: Faq[] }> = {
  "apartments-in-dha-lahore": { key: "dha", faqs: dhaApartmentsFaqs },
  "apartments-in-gulberg-lahore": { key: "gulberg", faqs: gulbergApartmentsFaqs },
  "apartments-in-johar-town-lahore": { key: "johar-town", faqs: joharTownApartmentsFaqs },
};

const TYPE_PAGES: Record<string, { title: string; intro: string; match: (a: ApartmentRow) => boolean; faqs: Faq[] }> = {
  "studio-apartments-lahore": {
    title: "Studio apartments in Lahore",
    intro: "Furnished studio apartments, one open room with bed, seating and kitchenette, booked by the night.",
    match: (a) => a.bedrooms === 0,
    faqs: studioApartmentsFaqs,
  },
  "1-bedroom-apartments-lahore": {
    title: "1-bedroom apartments in Lahore",
    intro: "Furnished one-bedroom apartments with a separate lounge, booked by the night.",
    match: (a) => a.bedrooms === 1,
    faqs: oneBedroomApartmentsFaqs,
  },
  "2-bedroom-apartments-lahore": {
    title: "2 and 3-bedroom apartments in Lahore",
    intro: "Furnished two and three-bedroom apartments for families and groups, booked by the night.",
    match: (a) => a.bedrooms >= 2,
    faqs: twoAndThreeBedroomApartmentsFaqs,
  },
  "daily-rental-apartments-lahore": {
    title: "Daily rental apartments in Lahore",
    intro: "Furnished apartments rented by the night across DHA, Gulberg and Johar Town, one night minimum, no lease.",
    match: () => true,
    faqs: dailyRentalFaqs,
  },
};

/** Paths with a Markdown version, for the sitemap of agents (llms.txt). */
export const MARKDOWN_STATIC_PATHS = [
  "/",
  "/apartments",
  ...Object.keys(TYPE_PAGES).map((p) => `/${p}`),
  ...Object.keys(AREA_PAGES).map((p) => `/${p}`),
  ...landingPageList.map((p) => p.path),
  "/how-booking-works",
  "/faq",
  "/contact",
  "/blog",
];

/** Markdown for a site path such as "/apartments/x", or null if there is none. */
export async function pageMarkdown(path: string): Promise<string | null> {
  const clean = path.replace(/\/+$/, "") || "/";
  const [apartments, buildings, posts] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
    getCachedPosts(),
  ]);
  const buildingOf = (a: ApartmentRow) => buildings.find((b) => b.slug === a.buildingSlug);
  const [first, second, ...rest] = clean.split("/").filter(Boolean);
  if (rest.length) return null;

  if (clean === "/") return buildSiteMarkdown({ withApartments: true });

  if (first === "apartments" && !second) {
    return listing(
      "Furnished apartments in Lahore",
      `Every apartment ${site.name} rents in Lahore, by the night.`,
      page("/apartments"),
      apartments,
      buildings,
      apartmentsFaqs,
    );
  }
  if (first === "apartments" && second) {
    const a = apartments.find((x) => x.slug === second);
    return a ? apartmentMarkdown(a, buildingOf(a)) : null;
  }
  if (first === "buildings" && second) {
    const b = buildings.find((x) => x.slug === second);
    return b ? buildingMarkdown(b, apartments.filter((a) => a.buildingSlug === b.slug)) : null;
  }

  const landing = landingPageList.find((p) => p.path === clean);
  if (landing) {
    const units = landing.units({ apartments, buildings });
    const sections = landing
      .sections(priceFrom(apartments))
      .map((s) =>
        [`## ${s.title}`, ...s.paragraphs, ...(s.links ?? []).map((l) => `- [${l.label}](${page(l.href)})`)].join("\n\n"),
      );
    return [
      listing(landing.title, landing.subtitle, page(landing.path), landing.pick?.(units) ?? units, buildings, landing.faqs).trim(),
      ...landing.intro,
      ...sections,
    ].join("\n\n");
  }

  if (first in TYPE_PAGES && !second) {
    const t = TYPE_PAGES[first];
    return listing(t.title, t.intro, page(`/${first}`), apartments.filter(t.match), buildings, t.faqs);
  }
  if (first in AREA_PAGES && !second) {
    const { key, faqs } = AREA_PAGES[first];
    const { buildings: inAreaBuildings, units } = inArea(key, buildings, apartments);
    const name = AREAS[key].name;
    return listing(
      `Apartments in ${name}, Lahore`,
      `Furnished apartments in ${name}, Lahore, booked by the night, in ${inAreaBuildings.map((b) => b.name).join(", ")}.`,
      page(`/${first}`),
      units,
      buildings,
      faqs,
    );
  }

  if (first === "how-booking-works" && !second) {
    return `# How booking works\n\nPage: ${page("/how-booking-works")}\n\n${bookingTerms().map((t) => `- ${t}`).join("\n")}\n${footer}`;
  }
  if (first === "faq" && !second) {
    const groups = faqPageGroups.map((g) => faqSection(g.faqs, g.title)).join("");
    return `# Questions and answers\n\nPage: ${page("/faq")}\n${groups}${footer}`;
  }
  if (first === "contact" && !second) {
    return `# Contact ${site.name}\n\nPage: ${page("/contact")}\n\n- WhatsApp and phone: ${site.whatsappDisplay}\n- Email: ${site.email}\n- Areas served: ${site.serviceArea}\n- There is no walk-in office; bookings are arranged by message or call.\n${faqSection(contactFaqs)}${footer}`;
  }

  if (first === "blog" && !second) {
    const lines = posts.map((p) => `- [${p.title}](${page(`/blog/${p.slug}`)})${p.excerpt ? `: ${p.excerpt}` : ""}`);
    return `# Guides\n\nPage: ${page("/blog")}\n\n${lines.join("\n")}\n${footer}`;
  }
  if (first === "blog" && second) {
    const p = posts.find((x) => x.slug === second);
    if (!p) return null;
    const body = htmlToMarkdown(fillPostFigures(p.body ?? "", apartments, buildings.length), site.url);
    const date = p.publishedAt ? `Published ${new Date(p.publishedAt).toISOString().slice(0, 10)}. ` : "";
    return `# ${p.title}\n\n${date}Page: ${page(`/blog/${p.slug}`)}\n\n${p.excerpt ? `> ${p.excerpt}\n\n` : ""}${body}\n${footer}`;
  }

  return null;
}

/** Everything in one file: /llms-full.txt. */
export async function fullSiteMarkdown() {
  const [apartments, buildings, posts] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
    getCachedPosts(),
  ]);
  const parts = [
    await buildSiteMarkdown({ withApartments: true }),
    "# Buildings",
    ...buildings.map((b) => buildingMarkdown(b, apartments.filter((a) => a.buildingSlug === b.slug)).replace(/^# /, "## ").replace(footer, "")),
    "# Apartments",
    ...apartments.map((a) =>
      apartmentMarkdown(a, buildings.find((b) => b.slug === a.buildingSlug))
        .replace(footer, "")
        .replace(/^## /gm, "#### ")
        .replace(/^# /, "### "),
    ),
    (await pageMarkdown("/faq"))!.replace(footer, ""),
    "# Guides",
    ...(await Promise.all(posts.map((p) => pageMarkdown(`/blog/${p.slug}`)))).map((m) =>
      (m ?? "").replace(footer, "").replace(/^(#+) /gm, "#$1 "),
    ),
  ];
  return parts.join("\n\n") + footer;
}
