import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { hederaTestnet } from "viem/chains";
import { deskConfig } from "../config";
import { associateToken } from "../hedera/hcs";
import { tokenAssociated } from "../hedera/mirror";
import { encodeSaucerSwap } from "./quote";
import { SAUCERSWAP_TESTNET } from "./path";

export async function swapHbarForSauce(params: {
  accountId: string;
  privateKey: string;
  amountInTinybars: bigint;
  amountOutMinimum: bigint;
}): Promise<{ hash: `0x${string}`; associated?: string }> {
  const hex = params.privateKey.startsWith("0x") ? params.privateKey : `0x${params.privateKey}`;
  if (!/^0x[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error("The treasury key must be a 32-byte ECDSA key to sign the SaucerSwap router.");
  }
  let associated: string | undefined;
  const already = await tokenAssociated(params.accountId, SAUCERSWAP_TESTNET.sauceId).catch(() => false);
  if (!already) {
    associated = await associateToken({
      accountId: params.accountId,
      privateKey: params.privateKey,
      tokenId: SAUCERSWAP_TESTNET.sauceId,
    });
  }
  const account = privateKeyToAccount(hex as `0x${string}`);
  const wallet = createWalletClient({
    account,
    chain: hederaTestnet,
    transport: http(deskConfig().hederaRpc),
  });
  const call = encodeSaucerSwap({
    recipient: account.address,
    amountInTinybars: params.amountInTinybars,
    amountOutMinimum: params.amountOutMinimum,
    deadline: BigInt(Math.floor(Date.now() / 1000) + 20 * 60),
  });
  const hash = await wallet.sendTransaction({
    to: call.to,
    data: call.data,
    value: call.valueWei,
    chain: hederaTestnet,
  });
  return { hash, associated };
}
