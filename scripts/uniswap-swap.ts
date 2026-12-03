/**
 * Quotes 0.0001 WETH to USDC on Sepolia QuoterV2.
 * Sends the SwapRouter02 swap only with --execute and AGENT_ETH_PRIVATE_KEY.
 * If UNISWAP_API_KEY and AGENT_ETH_ADDRESS are set, also requests a Trading API quote.
 */
import { deskConfig } from "../src/lib/config";
import { quoteTradingApi, quoteWethToUsdc } from "../src/lib/uniswap/quote";
import { swapWethForUsdc } from "../src/lib/uniswap/execute";
import { UNISWAP_SEPOLIA } from "../src/lib/uniswap/sepolia";

async function main() {
const amount = 100_000_000_000_000n;
const quote = await quoteWethToUsdc(amount);
console.log(JSON.stringify(quote, null, 2));

const config = deskConfig();
if (config.uniswapApiKey && process.env.AGENT_ETH_ADDRESS) {
  const api = await quoteTradingApi({
    swapper: process.env.AGENT_ETH_ADDRESS as `0x${string}`,
    tokenIn: UNISWAP_SEPOLIA.weth,
    tokenOut: quote.tokenOut,
    amount: amount.toString(),
  });
  console.log(JSON.stringify(api, null, 2));
}

if (!process.argv.includes("--execute")) {
  console.log("\nNo transaction sent. Re-run with --execute to swap 0.0001 ETH.");
  process.exit(0);
}
const key = process.env.AGENT_ETH_PRIVATE_KEY?.trim();
if (!key) {
  console.error("Set AGENT_ETH_PRIVATE_KEY. Nothing was sent.");
  process.exit(1);
}
const hex = (key.startsWith("0x") ? key : `0x${key}`) as `0x${string}`;
const swap = await swapWethForUsdc({ privateKey: hex, amountInWei: amount });
console.log(JSON.stringify(swap, null, 2));
console.log(`Sepolia tx https://sepolia.etherscan.io/tx/${swap.hash}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
