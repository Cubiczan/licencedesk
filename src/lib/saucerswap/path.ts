export function hederaIdToEvmAddress(accountId: string): `0x${string}` {
  const parts = accountId.split(".");
  if (parts.length !== 3 || parts[0] !== "0" || parts[1] !== "0" || !/^\d+$/.test(parts[2])) {
    throw new Error(`Expected a Hedera id 0.0.N, received ${accountId}.`);
  }
  return `0x${BigInt(parts[2]).toString(16).padStart(40, "0")}`;
}

/** Uniswap v3 path: token (20) + fee (3) + token (20). Used by SaucerSwap V2. */
export function encodeExactInputPath(tokenIn: `0x${string}`, fee: number, tokenOut: `0x${string}`): `0x${string}` {
  if (!Number.isInteger(fee) || fee < 0 || fee > 0xffffff) throw new Error("Fee must fit in three bytes.");
  const feeHex = fee.toString(16).padStart(6, "0");
  return `${tokenIn.toLowerCase()}${feeHex}${tokenOut.slice(2).toLowerCase()}` as `0x${string}`;
}

/** Official SaucerSwap V2 testnet deployments. Ids, not copied bytecode. */
export const SAUCERSWAP_TESTNET = {
  quoterId: "0.0.1390002",
  routerId: "0.0.1414040",
  whbarId: "0.0.15058",
  sauceId: "0.0.1183558",
  fee: 3000,
} as const;

export function saucerAddresses() {
  return {
    quoter: hederaIdToEvmAddress(SAUCERSWAP_TESTNET.quoterId),
    router: hederaIdToEvmAddress(SAUCERSWAP_TESTNET.routerId),
    whbar: hederaIdToEvmAddress(SAUCERSWAP_TESTNET.whbarId),
    sauce: hederaIdToEvmAddress(SAUCERSWAP_TESTNET.sauceId),
    fee: SAUCERSWAP_TESTNET.fee,
  };
}

export function whbarSaucePath(): `0x${string}` {
  const { whbar, sauce, fee } = saucerAddresses();
  return encodeExactInputPath(whbar, fee, sauce);
}
