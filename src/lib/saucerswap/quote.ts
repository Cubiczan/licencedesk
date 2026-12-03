import { createPublicClient, decodeFunctionResult, encodeFunctionData, http } from "viem";
import { hederaTestnet } from "viem/chains";
import { deskConfig } from "../config";
import { saucerAddresses, whbarSaucePath } from "./path";

const quoterAbi = [
  {
    name: "quoteExactInput",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "path", type: "bytes" },
      { name: "amountIn", type: "uint256" },
    ],
    outputs: [
      { name: "amountOut", type: "uint256" },
      { name: "sqrtPriceX96AfterList", type: "uint160[]" },
      { name: "initializedTicksCrossedList", type: "uint32[]" },
      { name: "gasEstimate", type: "uint256" },
    ],
  },
] as const;

const routerAbi = [
  {
    name: "exactInput",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "params",
        type: "tuple",
        components: [
          { name: "path", type: "bytes" },
          { name: "recipient", type: "address" },
          { name: "deadline", type: "uint256" },
          { name: "amountIn", type: "uint256" },
          { name: "amountOutMinimum", type: "uint256" },
        ],
      },
    ],
    outputs: [{ name: "amountOut", type: "uint256" }],
  },
  {
    name: "refundETH",
    type: "function",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    name: "multicall",
    type: "function",
    stateMutability: "payable",
    inputs: [{ name: "data", type: "bytes[]" }],
    outputs: [{ name: "results", type: "bytes[]" }],
  },
] as const;

export type SauceQuote = {
  amountInTinybars: string;
  amountOut: string;
  amountOutMinimum: string;
  path: `0x${string}`;
  router: `0x${string}`;
  quoter: `0x${string}`;
};

export async function quoteHbarToSauce(amountInTinybars: bigint): Promise<SauceQuote> {
  if (amountInTinybars <= 0n) throw new Error("Swap size must be greater than zero.");
  const { hederaRpc } = deskConfig();
  const addresses = saucerAddresses();
  const path = whbarSaucePath();
  const data = encodeFunctionData({
    abi: quoterAbi,
    functionName: "quoteExactInput",
    args: [path, amountInTinybars],
  });
  const publicClient = createPublicClient({
    chain: hederaTestnet,
    transport: http(hederaRpc),
  });
  const result = await publicClient.call({ to: addresses.quoter, data });
  if (!result.data || result.data === "0x") {
    throw new Error("SaucerSwap QuoterV2 returned no data for WHBAR/SAUCE.");
  }
  const decoded = decodeFunctionResult({ abi: quoterAbi, functionName: "quoteExactInput", data: result.data });
  const amountOut = decoded[0];
  const amountOutMinimum = (amountOut * 99n) / 100n;
  return {
    amountInTinybars: amountInTinybars.toString(),
    amountOut: amountOut.toString(),
    amountOutMinimum: amountOutMinimum.toString(),
    path,
    router: addresses.router,
    quoter: addresses.quoter,
  };
}

export function encodeSaucerSwap(params: {
  recipient: `0x${string}`;
  amountInTinybars: bigint;
  amountOutMinimum: bigint;
  deadline: bigint;
}): { to: `0x${string}`; data: `0x${string}`; valueWei: bigint } {
  const addresses = saucerAddresses();
  const exactInput = encodeFunctionData({
    abi: routerAbi,
    functionName: "exactInput",
    args: [
      {
        path: whbarSaucePath(),
        recipient: params.recipient,
        deadline: params.deadline,
        amountIn: params.amountInTinybars,
        amountOutMinimum: params.amountOutMinimum,
      },
    ],
  });
  const refund = encodeFunctionData({ abi: routerAbi, functionName: "refundETH" });
  const data = encodeFunctionData({
    abi: routerAbi,
    functionName: "multicall",
    args: [[exactInput, refund]],
  });
  return {
    to: addresses.router,
    data,
    valueWei: params.amountInTinybars * 10_000_000_000n,
  };
}
