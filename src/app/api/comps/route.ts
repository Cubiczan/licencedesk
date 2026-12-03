import { withX402 } from "@x402/next";
import type { NextRequest } from "next/server";
import { buildComps } from "@/lib/agents/comps";
import { deskConfig } from "@/lib/config";
import { json, preflight } from "@/lib/http";
import { recordEntry } from "@/lib/ledger/record";
import { hederaToll, resourceServer } from "@/lib/x402/server";

export const dynamic = "force-dynamic";

function recordsOf(request: NextRequest): { dataset: string; records: number } {
  const dataset = request.nextUrl.searchParams.get("dataset")?.trim() || "";
  const records = Number(request.nextUrl.searchParams.get("records") || "");
  if (!dataset) throw new Error("Name the dataset.");
  if (!Number.isInteger(records) || records < 1) throw new Error("Record count must be a positive whole number.");
  return { dataset, records };
}

async function compsResponse(request: NextRequest, paid: boolean) {
  const config = deskConfig();
  try {
    const { dataset, records } = recordsOf(request);
    const comps = buildComps(dataset, records, config.names.comps);
    comps.settlement = paid ? "x402" : "in-process";
    if (paid) {
      const selfTest = request.nextUrl.searchParams.get("counterparty") === "self-test";
      await recordEntry({
        topic: "ledger",
        kind: "revenue",
        agent: config.names.comps,
        memo: `Comps toll for ${dataset}`,
        tinybars: config.compsToll,
        counterparty: selfTest ? "self-test" : "outside",
      });
    }
    return json(comps);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Comps failed." }, 400);
  }
}

export function OPTIONS() {
  return preflight();
}

export async function GET(request: NextRequest) {
  const config = deskConfig();
  if (!config.x402Enabled) return compsResponse(request, false);
  if (!config.compsAccount) {
    return json({ error: "X402_ENABLED is set but HEDERA_COMPS_ACCOUNT_ID is empty." }, 503);
  }
  const protectedHandler = withX402(
    (incoming) => compsResponse(incoming, true),
    hederaToll(config.compsAccount, config.compsToll, "Comparables for a data licence, from the LicenceDesk comps agent."),
    resourceServer(),
  );
  return protectedHandler(request);
}
