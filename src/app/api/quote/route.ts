import { withX402 } from "@x402/next";
import type { NextRequest } from "next/server";
import { buildQuote } from "@/lib/agents/quote";
import { licenceRequestFrom } from "@/lib/agents/request";
import { deskConfig } from "@/lib/config";
import { json, preflight } from "@/lib/http";
import { recordEntry } from "@/lib/ledger/record";
import { hederaToll, resourceServer } from "@/lib/x402/server";

export const dynamic = "force-dynamic";

async function quoteResponse(request: NextRequest, paid: boolean) {
  const config = deskConfig();
  try {
    const licence = licenceRequestFrom(request.nextUrl.searchParams);
    const quote = await buildQuote(licence, paid);
    if (paid) {
      const selfTest = request.nextUrl.searchParams.get("counterparty") === "self-test";
      await recordEntry({
        topic: "ledger",
        kind: "revenue",
        agent: config.names.quote,
        memo: `Quote toll for ${licence.dataset}`,
        tinybars: config.quoteToll,
        counterparty: selfTest ? "self-test" : "outside",
      });
    }
    return json(quote);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Quote failed.";
    const status = message.startsWith("The desk is shut") ? 503 : 400;
    return json({ error: message }, status);
  }
}

export function OPTIONS() {
  return preflight();
}

export async function GET(request: NextRequest) {
  const config = deskConfig();
  if (!config.x402Enabled) return quoteResponse(request, false);
  if (!config.quoteAccount) {
    return json(
      { error: "X402_ENABLED is set but HEDERA_QUOTE_ACCOUNT_ID is empty. Run npm run hedera:setup." },
      503,
    );
  }
  const protectedHandler = withX402(
    (incoming) => quoteResponse(incoming, true),
    hederaToll(config.quoteAccount, config.quoteToll, "Priced data-licence quote from the LicenceDesk quote agent."),
    resourceServer(),
  );
  return protectedHandler(request);
}
