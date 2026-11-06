import { site } from "@/data/site";
import { ADVANCE_SUMMARY, AIRPORT_PICKUP_SUMMARY, CANCELLATION_SUMMARY, HOUSE_RULES, STAY_TIMES_SUMMARY } from "@/data/policies";
import { getCachedApartments, getCachedBuildingsWithInventory, getCachedPosts } from "@/db/cached";

export const revalidate = 60;

/**
 * /llms.txt — a plain-text summary for AI assistants (llmstxt.org).
 *
 * Built from the same rows as the site, so the buildings, prices and counts it
 * states are the ones on the pages it links to. An assistant asked for an
 * apartment in Lahore repeats what it finds here; a hand-written file would
 * keep naming Opus long after the last unit there came off the site.
 */
export async function GET() {
  const [apartments, buildings, posts] = await Promise.all([
    getCachedApartments(),
    getCachedBuildingsWithInventory(),
    getCachedPosts(),
  ]);

  const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;
  const prices = apartments.map((a) => a.pricePkr);
  const lowest = prices.length ? Math.min(...prices) : 0;

  const buildingLines = buildings.map((b) => {
    const units = apartments.filter((a) => a.buildingSlug === b.slug);
    const from = Math.min(...units.map((a) => a.pricePkr));
    const to = Math.max(...units.map((a) => a.pricePkr));
    const range = from === to ? pkr(from) : `${pkr(from)} to ${pkr(to)}`;
    return `- [${b.name}](${site.url}/buildings/${b.slug}): ${b.area}, ${b.city}. ${units.length} ${
      units.length === 1 ? "apartment" : "apartments"
    }, ${range} a night.`;
  });

  const postLines = posts.map((p) => `- [${p.title}](${site.url}/blog/${p.slug})`);

  const body = `# ${site.name}

> ${site.name} manages furnished, serviced apartments inside residential towers in Lahore, Pakistan (DHA, Gulberg and Johar Town), and rents them by the night, week or month. ${apartments.length} apartments are listed, from ${pkr(lowest)} a night. Booking is direct over WhatsApp or phone.

## Booking

- Stays: nightly, weekly or monthly, one night minimum. Monthly bookings get 10 to 15% off the nightly rate. No lease.
- Check-in needs a CNIC or passport (original or a clear copy) and nothing else. Guests are registered through Hotel Eye, the Punjab Police guest-registration system, as Punjab law requires.
- Times: ${STAY_TIMES_SUMMARY}
- No deposit on standard bookings.
- House rules: ${HOUSE_RULES.visitors} ${HOUSE_RULES.parties} ${HOUSE_RULES.smoking}
- Payment: ${ADVANCE_SUMMARY}
- Cancellation: ${CANCELLATION_SUMMARY}
- Airport pickup: ${AIRPORT_PICKUP_SUMMARY}
- WhatsApp / phone: ${site.whatsappDisplay}
- Email: ${site.email}
- There is no walk-in office; bookings are arranged by message or call.

## Buildings with apartments available

${buildingLines.join("\n")}

${site.name} is independent. It is not affiliated with Zameen.com or with any building's developer, including Zameen Opal and Zameen Aurum. It only rents apartments and does not offer car rental or private security.

## Pages

- [All apartments](${site.url}/apartments)
- [Daily rental apartments](${site.url}/daily-rental-apartments-lahore)
- [Monthly rental apartments](${site.url}/monthly-rental-apartments-lahore)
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

## Guides
${postLines.length ? `\n${postLines.join("\n")}\n` : ""}`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
