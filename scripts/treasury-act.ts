/**
 * Runs one treasury pass. Signs the SaucerSwap swap only when the decision
 * is convert and --execute is passed. Without --execute it prints the decision.
 */
import { logDecision, viewTreasury } from "../src/lib/agents/treasury";
import { deskConfig } from "../src/lib/config";
import { recordEntry } from "../src/lib/ledger/record";
import { swapHbarForSauce } from "../src/lib/saucerswap/execute";

async function main() {
const execute = process.argv.includes("--execute");
const approval = process.env.TREASURY_APPROVAL_TOKEN && process.argv.includes("--approve")
  ? process.env.TREASURY_APPROVAL_TOKEN
  : undefined;
const view = await viewTreasury(approval);
console.log(JSON.stringify(view, null, 2));
await logDecision(view);

if (!execute) {
  console.log("\nNo transaction sent. Re-run with --execute to sign a convert decision.");
  process.exit(0);
}
if (view.decision.kind !== "convert") {
  console.error(`\nNot signing. Decision is ${view.decision.kind}.`);
  process.exit(2);
}
const config = deskConfig();
const key = process.env.HEDERA_TREASURY_KEY?.trim();
if (!config.treasuryAccount || !key || !view.saucer || "error" in view.saucer) {
  console.error("Need HEDERA_TREASURY_ACCOUNT_ID, HEDERA_TREASURY_KEY and a SaucerSwap quote.");
  process.exit(1);
}
const swap = await swapHbarForSauce({
  accountId: config.treasuryAccount,
  privateKey: key,
  amountInTinybars: BigInt(view.decision.sizeTinybars),
  amountOutMinimum: BigInt(view.saucer.amountOutMinimum),
});
const cost = await recordEntry({
  topic: "ledger",
  kind: "cost",
  agent: config.names.treasury,
  memo: `SaucerSwap WHBAR to SAUCE tx ${swap.hash}`,
  tinybars: view.decision.sizeTinybars,
  counterparty: "desk",
});
console.log(JSON.stringify({ swap, cost }, null, 2));
console.log(`HashScan https://hashscan.io/testnet/transaction/${swap.hash}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
