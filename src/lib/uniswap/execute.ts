import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { deskConfig } from "../config";
import { quoteWethToUsdc } from "./quote";
import { swapRouter02Abi, UNISWAP_SEPOLIA } from "./sepolia";

export async function swapWethForUsdc(params: {
  privateKey: `0x${string}`;
  amountInWei: bigint;
}): Promise<{ hash: `0x${string}`; amountOutMinimum: string; tokenOut: string; fee: number }> {
  const quote = await quoteWethToUsdc(params.amountInWei);
  const account = privateKeyToAccount(params.privateKey);
  const wallet = createWalletClient({
    account,
    chain: sepolia,
    transport: http(deskConfig().sepoliaRpc),
  });
  const hash = await wallet.writeContract({
    address: UNISWAP_SEPOLIA.swapRouter02,
    abi: swapRouter02Abi,
    functionName: "exactInputSingle",
    args: [
      {
        tokenIn: UNISWAP_SEPOLIA.weth,
        tokenOut: quote.tokenOut,
        fee: quote.fee,
        recipient: account.address,
        amountIn: params.amountInWei,
        amountOutMinimum: BigInt(quote.amountOutMinimum),
        sqrtPriceLimitX96: 0n,
      },
    ],
    value: params.amountInWei,
    chain: sepolia,
  });
  return { hash, amountOutMinimum: quote.amountOutMinimum, tokenOut: quote.tokenOut, fee: quote.fee };
}
