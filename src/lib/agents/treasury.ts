import { deskConfig } from "../config";
import { decideTreasury, type TreasuryDecision } from "../guardrails";
import { readAccount } from "../hedera/mirror";
import { loadLedger, recordEntry, spentToday } from "../ledger/record";
import { quoteHbarToSauce, type SauceQuote } from "../saucerswap/quote";
import { quoteTradingApi, quoteWethToUsdc, type ApiQuote, type OnchainQuote } from "../uniswap/quote";
import { UNISWAP_SEPOLIA } from "../uniswap/sepolia";

export type TreasuryView = {
  agent: string;
  balanceTinybars: string | null;
  balanceError?: string;
  spentTodayTinybars: string;
  decision: TreasuryDecision;
  saucer: SauceQuote | { error: string } | null;
  uniswap: OnchainQuote | { error: string };
  uniswapApi: ApiQuote | { skipped: string } | { error: string };
};

export async function viewTreasury(approval?: string): Promise<TreasuryView> {
  const config = deskConfig();
  let balance: bigint | null = null;
  let balanceError: string | undefined;
  if (config.treasuryAccount) {
    try {
      balance = (await readAccount(config.treasuryAccount)).balanceTinybars;
    } catch (error) {
      balanceError = error instanceof Error ? error.message : "Balance read failed.";
    }
  }

  const ledger = await loadLedger();
  const spent = spentToday(ledger.entries);
  const decision = decideTreasury({
    balanceTinybars: balance,
    spentTodayTinybars: spent,
    limits: config.limits,
    approval,
    expectedApproval: config.approvalToken,
  });

  let saucer: TreasuryView["saucer"] = null;
  if (decision.kind === "convert" || decision.kind === "needs_approval") {
    try {
      saucer = await quoteHbarToSauce(BigInt(decision.sizeTinybars));
    } catch (error) {
      saucer = { error: error instanceof Error ? error.message : "SaucerSwap quote failed." };
    }
  }

  let uniswap: TreasuryView["uniswap"];
  try {
    uniswap = await quoteWethToUsdc(100_000_000_000_000n);
  } catch (error) {
    uniswap = { error: error instanceof Error ? error.message : "Uniswap quote failed." };
  }

  let uniswapApi: TreasuryView["uniswapApi"];
  const swapper = process.env.AGENT_ETH_ADDRESS?.trim();
  if (!config.uniswapApiKey) {
    uniswapApi = { skipped: "UNISWAP_API_KEY is not set. The on-chain QuoterV2 read above does not need it." };
  } else if (!swapper) {
    uniswapApi = { skipped: "Set AGENT_ETH_ADDRESS to the swapper the Trading API should quote for." };
  } else {
    try {
      uniswapApi = await quoteTradingApi({
        swapper: swapper as `0x${string}`,
        tokenIn: UNISWAP_SEPOLIA.weth,
        tokenOut: "source" in uniswap ? uniswap.tokenOut : UNISWAP_SEPOLIA.usdc[0],
        amount: "100000000000000",
      });
    } catch (error) {
      uniswapApi = { error: error instanceof Error ? error.message : "Trading API quote failed." };
    }
  }

  return {
    agent: config.names.treasury,
    balanceTinybars: balance === null ? null : balance.toString(),
    balanceError,
    spentTodayTinybars: spent.toString(),
    decision,
    saucer,
    uniswap,
    uniswapApi,
  };
}

export async function logDecision(view: TreasuryView): Promise<void> {
  await recordEntry({
    topic: "audit",
    kind: "decision",
    agent: view.agent,
    memo: `${view.decision.kind}: ${view.decision.reasons.join(" ")}`,
    tinybars: view.decision.sizeTinybars,
    counterparty: "desk",
  });
}
