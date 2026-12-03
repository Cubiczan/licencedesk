/** 1 HBAR = 10^8 tinybars. Hedera JSON-RPC values are 10^18 per HBAR. */
export const TINYBARS_PER_HBAR = 100_000_000n;
export const WEI_PER_TINYBAR = 10_000_000_000n;

export function hbarToTinybars(hbar: string): bigint {
  const trimmed = hbar.trim();
  if (!/^\d+(\.\d{1,8})?$/.test(trimmed)) {
    throw new Error(`Not an HBAR amount: ${hbar}`);
  }
  const [whole, frac = ""] = trimmed.split(".");
  const padded = (frac + "00000000").slice(0, 8);
  return BigInt(whole) * TINYBARS_PER_HBAR + BigInt(padded);
}

export function tinybarsToHbar(tinybars: bigint): string {
  const sign = tinybars < 0n ? "-" : "";
  const abs = tinybars < 0n ? -tinybars : tinybars;
  const whole = abs / TINYBARS_PER_HBAR;
  const frac = (abs % TINYBARS_PER_HBAR).toString().padStart(8, "0").replace(/0+$/, "");
  return frac ? `${sign}${whole}.${frac}` : `${sign}${whole}`;
}

export function tinybarsToEvmWei(tinybars: bigint): bigint {
  return tinybars * WEI_PER_TINYBAR;
}

/** Half-up division for positive integers. */
export function divRound(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) throw new Error("Denominator must be positive.");
  return (numerator + denominator / 2n) / denominator;
}
