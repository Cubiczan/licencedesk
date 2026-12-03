import { createPublicClient, decodeFunctionResult, encodeFunctionData, http } from "viem";
import { sepolia } from "viem/chains";
import { deskConfig } from "../config";
import { UNISWAP_SEPOLIA, quoterV2Abi } from "./sepolia";

export type OnchainQuote = {
  source: "uniswap-v3-quoter-sepolia";
  tokenIn: `0x${string}`;
  tokenOut: `0x${string}`;
  fee: number;
  amountIn: string;
  amountOut: string;
  amountOutMinimum: string;
};

export type ApiQuote = {
  source: "uniswap-trading-api";
  routing: string | null;
  amountOut: string | null;
  requestId: string | null;
  rawStatus: number;
};

async function tryPool(tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  const { sepoliaRpc } = deskConfig();
  const publicClient = createPublicClient({ chain: sepolia, transport: http(sepoliaRpc) });
  const data = encodeFunctionData({
    abi: quoterV2Abi,
    functionName: "quoteExactInputSingle",
    args: [
      {
        tokenIn: UNISWAP_SEPOLIA.weth,
        tokenOut,
        amountIn,
        fee,
        sqrtPriceLimitX96: 0n,
      },
    ],
  });
  try {
    const result = await publicClient.call({ to: UNISWAP_SEPOLIA.quoterV2, data });
    if (!result.data || result.data === "0x") return null;
    const decoded = decodeFunctionResult({
      abi: quoterV2Abi,
      functionName: "quoteExactInputSingle",
      data: result.data,
    });
    return decoded[0] > 0n ? decoded[0] : null;
  } catch {
    return null;
  }
}

/** Live QuoterV2 read. Tries the known Sepolia USDC pools and fee tiers. */
export async function quoteWethToUsdc(amountInWei: bigint): Promise<OnchainQuote> {
  if (amountInWei <= 0n) throw new Error("Uniswap quote amount must be greater than zero.");
  for (const tokenOut of UNISWAP_SEPOLIA.usdc) {
    for (const fee of UNISWAP_SEPOLIA.fees) {
      const amountOut = await tryPool(tokenOut, amountInWei, fee);
      if (amountOut) {
        return {
          source: "uniswap-v3-quoter-sepolia",
          tokenIn: UNISWAP_SEPOLIA.weth,
          tokenOut,
          fee,
          amountIn: amountInWei.toString(),
          amountOut: amountOut.toString(),
          amountOutMinimum: ((amountOut * 99n) / 100n).toString(),
        };
      }
    }
  }
  throw new Error("No Sepolia WETH/USDC QuoterV2 pool returned a price.");
}

/**
 * Uniswap Trading API quote. Requires UNISWAP_API_KEY.
 * The API builds routing; this function does not invent a price if the call fails.
 */
export async function quoteTradingApi(params: {
  swapper: `0x${string}`;
  tokenIn: `0x${string}`;
  tokenOut: `0x${string}`;
  amount: string;
}): Promise<ApiQuote> {
  const { uniswapApiKey, uniswapApiUrl } = deskConfig();
  if (!uniswapApiKey) {
    throw new Error("UNISWAP_API_KEY is not set.");
  }
  const response = await fetch(`${uniswapApiUrl}/quote`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      "x-api-key": uniswapApiKey,
    },
    body: JSON.stringify({
      type: "EXACT_INPUT",
      tokenInChainId: 11_155_111,
      tokenOutChainId: 11_155_111,
      tokenIn: params.tokenIn,
      tokenOut: params.tokenOut,
      amount: params.amount,
      swapper: params.swapper,
      slippageTolerance: 0.5,
      routingPreference: "BEST_PRICE",
    }),
  });
  const body = (await response.json().catch(() => null)) as {
    requestId?: string;
    routing?: string;
    quote?: { output?: { amount?: string } };
  } | null;
  if (!response.ok) {
    throw new Error(`Uniswap Trading API returned ${response.status}.`);
  }
  return {
    source: "uniswap-trading-api",
    routing: body?.routing ?? null,
    amountOut: body?.quote?.output?.amount ?? null,
    requestId: body?.requestId ?? null,
    rawStatus: response.status,
  };
}
