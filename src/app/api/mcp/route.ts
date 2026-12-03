import type { NextRequest } from "next/server";
import { deskConfig } from "@/lib/config";
import { json, preflight } from "@/lib/http";

export const dynamic = "force-dynamic";

const tools = [
  {
    name: "licence_quote",
    description: "Price a data licence. The quote itself is sold at GET /api/quote over x402 on Hedera testnet.",
    inputSchema: {
      type: "object",
      properties: {
        dataset: { type: "string" },
        records: { type: "integer" },
        exclusivity: { enum: ["non-exclusive", "sole", "exclusive"] },
        use: { enum: ["internal", "commercial", "sublicensable"] },
        territory: { enum: ["uk", "eu", "worldwide"] },
        freshness: { enum: ["static", "monthly", "live"] },
        termMonths: { type: "integer" },
      },
      required: ["dataset", "records"],
    },
  },
  {
    name: "licence_comps",
    description: "Comparables from the desk rate card. Sold at GET /api/comps over x402.",
  },
];

export function OPTIONS() {
  return preflight();
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { jsonrpc?: string; id?: unknown; method?: string } | null;
  const config = deskConfig();
  if (!body || body.jsonrpc !== "2.0" || !body.method) {
    return json({ jsonrpc: "2.0", id: body?.id ?? null, error: { code: -32600, message: "Expected a JSON-RPC 2.0 body." } }, 400);
  }
  if (body.method === "initialize" || body.method === "tools/list") {
    return json({
      jsonrpc: "2.0",
      id: body.id ?? null,
      result: body.method === "initialize"
        ? {
            protocolVersion: "2025-06-18",
            serverInfo: { name: config.names.quote, version: "1.0.0" },
            capabilities: { tools: {} },
          }
        : { tools },
    });
  }
  if (body.method === "tools/call") {
    return json({
      jsonrpc: "2.0",
      id: body.id ?? null,
      error: {
        code: -32002,
        message: `This tool is paid. GET ${config.publicBaseUrl}/api/quote with an x402 payment on Hedera testnet.`,
      },
    });
  }
  return json({ jsonrpc: "2.0", id: body.id ?? null, error: { code: -32601, message: "Method not found." } }, 404);
}
