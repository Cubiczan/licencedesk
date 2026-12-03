/**
 * ENSIP-31 payment-preference entries are ERC-7930 interoperable addresses.
 * Chain type 0x0000 is EIP-155, matching the worked example on docs.ens.domains/ensip/31.
 * Hedera has no chain-type byte in that example, so this encoder does not invent one.
 */

export function erc7930Entry(chainId: number, token?: `0x${string}`): `0x${string}` {
  if (!Number.isInteger(chainId) || chainId <= 0) throw new Error("Chain id must be a positive integer.");
  const chainHex = chainId.toString(16);
  const chainBytes = chainHex.length % 2 === 0 ? chainHex : `0${chainHex}`;
  const chainLen = (chainBytes.length / 2).toString(16).padStart(2, "0");
  const address = token ? token.slice(2).toLowerCase() : "";
  if (token && address.length !== 40) throw new Error("Token must be a 20-byte address.");
  const addressLen = (address.length / 2).toString(16).padStart(2, "0");
  return `0x00010000${chainLen}${chainBytes}${addressLen}${address}`;
}

/** Native ETH on Sepolia. The name's chain, not the commercial HBAR rail. */
export function sepoliaNativeEthPreference(): `0x${string}` {
  return erc7930Entry(11_155_111);
}
