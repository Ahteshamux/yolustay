"use client";

import { useEffect } from "react";
import { AGENT_TOOLS } from "@/lib/agentToolSchemas";

/**
 * WebMCP: offers the site's tools to an AI agent running in the visitor's
 * browser (navigator.modelContext), so it can search apartments instead of
 * clicking through pages. Each tool calls the same read-only MCP server
 * (/mcp) that outside agents use, so there is one implementation.
 *
 * Does nothing in a browser without WebMCP, which today is most of them.
 */

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

type ModelContext = {
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: object;
    annotations?: Record<string, boolean>;
    execute: (input: Record<string, unknown>) => Promise<ToolResult>;
  }) => unknown;
  unregisterTool?: (name: string) => void;
};

async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
  try {
    const response = await fetch("/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name, arguments: args } }),
    });
    const data = await response.json();
    if (data.error) return { content: [{ type: "text", text: data.error.message }], isError: true };
    return data.result as ToolResult;
  } catch {
    return { content: [{ type: "text", text: "The apartment search is not reachable right now." }], isError: true };
  }
}

export default function AgentTools() {
  useEffect(() => {
    const modelContext = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!modelContext?.registerTool) return;

    const registered: string[] = [];
    for (const tool of AGENT_TOOLS) {
      try {
        modelContext.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: { readOnlyHint: true },
          execute: (input) => callTool(tool.name, input ?? {}),
        });
        registered.push(tool.name);
      } catch {
        // Already registered (a remount in development), or the API changed shape.
      }
    }

    return () => {
      for (const name of registered) {
        try {
          modelContext.unregisterTool?.(name);
        } catch {}
      }
    };
  }, []);

  return null;
}
