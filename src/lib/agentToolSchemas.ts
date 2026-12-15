import { AREAS } from "@/lib/areas";

/**
 * The agent tools' names and input shapes, kept apart from their
 * implementation (src/lib/agentContent.ts) so the browser can import them
 * for WebMCP without pulling in the database.
 */
export const AGENT_TOOLS = [
  {
    name: "search_apartments",
    title: "Search apartments",
    description:
      "Search Yolu Stay's furnished apartments in Lahore, Pakistan, rented by the night. Filter by area, building, bedrooms, guests and nightly price in PKR. Returns each apartment's name, building, size, guest limit, nightly price and page URL.",
    inputSchema: {
      type: "object",
      properties: {
        area: {
          type: "string",
          enum: Object.values(AREAS).map((a) => a.name),
          description: "Area of Lahore.",
        },
        building: { type: "string", description: "Building name or slug, e.g. \"Gold Crest\"." },
        bedrooms: {
          type: "integer",
          minimum: 0,
          description: "Exact number of bedrooms. 0 means a studio.",
        },
        guests: { type: "integer", minimum: 1, description: "Number of guests the apartment must sleep." },
        maxPricePkr: { type: "integer", minimum: 0, description: "Highest nightly price in PKR." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_apartment",
    title: "Get apartment details",
    description:
      "Full details of one Yolu Stay apartment: description, amenities, size, guest limit, nightly price, photos and booking contact. Takes the slug from search_apartments.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "The apartment's slug, e.g. \"gold-crest-studio-suite\"." } },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "get_booking_info",
    title: "Booking terms and contact",
    description:
      "How to book a Yolu Stay apartment: ID needed at check-in, check-in and check-out times, payment, cancellation, house rules, airport pickup and the WhatsApp number.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
] as const;
