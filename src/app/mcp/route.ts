import { site } from "@/data/site";
import { AGENT_TOOLS, callAgentTool } from "@/lib/agentContent";

/**
 * A read-only MCP server (Model Context Protocol, Streamable HTTP transport),
 * so an AI assistant can search the apartments and read the booking terms
 * without scraping pages. Described by /.well-known/mcp/server-card.json and
 * called by the in-browser WebMCP tools (src/components/AgentTools.tsx).
 *
 * Stateless: every POST is one JSON-RPC message answered with plain JSON, no
 * sessions and no server-sent stream. Nothing here writes, books or charges;
 * the tools read the same cached rows the pages render.
 */

const SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_VERSION = "1.0.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

type JsonRpcId = string | number | null;

const reply = (id: JsonRpcId, result: unknown) =>
  Response.json({ jsonrpc: "2.0", id, result }, { headers: { ...CORS, "Cache-Control": "no-store" } });

const fail = (id: JsonRpcId, code: number, message: string, status = 200) =>
  Response.json(
    { jsonrpc: "2.0", id, error: { code, message } },
    { status, headers: { ...CORS, "Cache-Control": "no-store" } },
  );

export async function POST(request: Request) {
  let message: unknown;
  try {
    message = await request.json();
  } catch {
    return fail(null, -32700, "Parse error", 400);
  }

  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return fail(null, -32600, "Send one JSON-RPC request per POST.", 400);
  }

  const { id, method, params } = message as { id?: JsonRpcId; method?: unknown; params?: Record<string, unknown> };

  // Notifications (no id) need no answer.
  if (id === undefined) return new Response(null, { status: 202, headers: CORS });
  if (typeof method !== "string") return fail(id, -32600, "Invalid request");

  switch (method) {
    case "initialize": {
      const asked = typeof params?.protocolVersion === "string" ? params.protocolVersion : "";
      return reply(id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "yolustay", title: site.name, version: SERVER_VERSION },
        instructions: `${site.name} rents furnished apartments in Lahore, Pakistan, by the night. Use search_apartments to find one, get_apartment for its details and get_booking_info for terms. Booking itself happens over WhatsApp or phone (${site.whatsappDisplay}); these tools only read.`,
      });
    }

    case "ping":
      return reply(id, {});

    case "tools/list":
      return reply(id, {
        tools: AGENT_TOOLS.map((t) => ({
          ...t,
          annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
        })),
      });

    case "tools/call": {
      const name = typeof params?.name === "string" ? params.name : "";
      if (!AGENT_TOOLS.some((t) => t.name === name)) return fail(id, -32602, `Unknown tool: ${name}`);
      const args =
        params?.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments)
          ? (params.arguments as Record<string, unknown>)
          : {};
      return reply(id, await callAgentTool(name, args));
    }

    default:
      return fail(id, -32601, `Method not found: ${method}`);
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

/** No server-to-client stream is offered; the spec's answer to GET is 405. */
export function GET() {
  return new Response("This MCP server takes JSON-RPC over POST.", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS" },
  });
}
