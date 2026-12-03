import { json } from "@/lib/http";
import { quoteHbarToSauce } from "@/lib/saucerswap/quote";
import { quoteWethToUsdc } from "@/lib/uniswap/quote";

export const dynamic = "force-dynamic";

export async function GET() {
  const [uniswap, saucer] = await Promise.all([
    quoteWethToUsdc(100_000_000_000_000n).then(
      (quote) => quote,
      (error: unknown) => ({ error: error instanceof Error ? error.message : "Uniswap quote failed." }),
    ),
    quoteHbarToSauce(100_000_000n).then(
      (quote) => quote,
      (error: unknown) => ({ error: error instanceof Error ? error.message : "SaucerSwap quote failed." }),
    ),
  ]);
  return json({
    uniswap,
    saucer,
    note: "Uniswap amount is 0.0001 WETH in wei. SaucerSwap amount is 1 HBAR in tinybars. Both are live reads.",
  });
}
