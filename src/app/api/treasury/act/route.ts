import type { NextRequest } from "next/server";
import { logDecision, viewTreasury } from "@/lib/agents/treasury";
import { deskConfig } from "@/lib/config";
import { hashscanTransaction } from "@/lib/hedera/mirror";
import { json } from "@/lib/http";
import { recordEntry } from "@/lib/ledger/record";
import { swapHbarForSauce } from "@/lib/saucerswap/execute";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { approval?: string; execute?: boolean };
  const config = deskConfig();
  const view = await viewTreasury(body.approval);
  await logDecision(view);

  if (!body.execute || view.decision.kind !== "convert") {
    return json({
      view,
      executed: false,
      next: "When the decision is convert, POST {\"execute\":true} with HEDERA_TREASURY_ACCOUNT_ID and HEDERA_TREASURY_KEY set, or run npm run treasury:act.",
    });
  }
  if (!config.treasuryAccount || !process.env.HEDERA_TREASURY_KEY?.trim()) {
    return json({
      view,
      executed: false,
      error: "Refusing to sign. Set HEDERA_TREASURY_ACCOUNT_ID and HEDERA_TREASURY_KEY, then run npm run treasury:act.",
    }, 409);
  }
  if (!view.saucer || "error" in view.saucer) {
    return json({ view, executed: false, error: "No SaucerSwap quote, so nothing was signed." }, 409);
  }

  try {
    const result = await swapHbarForSauce({
      accountId: config.treasuryAccount,
      privateKey: process.env.HEDERA_TREASURY_KEY.trim(),
      amountInTinybars: BigInt(view.decision.sizeTinybars),
      amountOutMinimum: BigInt(view.saucer.amountOutMinimum),
    });
    const cost = await recordEntry({
      topic: "ledger",
      kind: "cost",
      agent: config.names.treasury,
      memo: `SaucerSwap WHBAR to SAUCE, minimum out ${view.saucer.amountOutMinimum}`,
      tinybars: view.decision.sizeTinybars,
      counterparty: "desk",
    });
    return json({
      view,
      executed: true,
      swap: result,
      hashscan: hashscanTransaction(result.hash),
      cost,
    });
  } catch (error) {
    return json({ view, executed: false, error: error instanceof Error ? error.message : "Swap failed." }, 502);
  }
}
