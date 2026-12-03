import { deskConfig } from "../config";

export type MirrorAccount = {
  account: string;
  balanceTinybars: bigint;
  evmAddress: string | null;
};

export type MirrorMessage = {
  sequence: number;
  consensusTimestamp: string;
  message: string;
  hashscan: string;
};

type AccountBody = {
  account: string;
  balance: { balance: number };
  evm_address?: string;
};

type MessagesBody = {
  messages?: Array<{
    sequence_number: number;
    consensus_timestamp: string;
    message: string;
  }>;
};

export function hashscanAccount(accountId: string): string {
  return `https://hashscan.io/testnet/account/${accountId}`;
}

export function hashscanTopic(topicId: string): string {
  return `https://hashscan.io/testnet/topic/${topicId}`;
}

export function hashscanTransaction(transactionId: string): string {
  return `https://hashscan.io/testnet/transaction/${transactionId}`;
}

async function mirrorGet<T>(path: string): Promise<T> {
  const { hederaMirror } = deskConfig();
  const response = await fetch(`${hederaMirror}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Mirror node ${path} returned ${response.status}.`);
  }
  return (await response.json()) as T;
}

export async function readAccount(accountId: string): Promise<MirrorAccount> {
  const body = await mirrorGet<AccountBody>(`/api/v1/accounts/${accountId}`);
  return {
    account: body.account,
    balanceTinybars: BigInt(body.balance.balance),
    evmAddress: body.evm_address ?? null,
  };
}

export async function readTopicMessages(topicId: string, limit = 25): Promise<MirrorMessage[]> {
  const body = await mirrorGet<MessagesBody>(
    `/api/v1/topics/${topicId}/messages?order=desc&limit=${limit}`,
  );
  return (body.messages ?? []).map((message) => ({
    sequence: message.sequence_number,
    consensusTimestamp: message.consensus_timestamp,
    message: Buffer.from(message.message, "base64").toString("utf8"),
    hashscan: hashscanTopic(topicId),
  }));
}

export async function tokenAssociated(accountId: string, tokenId: string): Promise<boolean> {
  const body = await mirrorGet<{ tokens?: unknown[] }>(
    `/api/v1/accounts/${accountId}/tokens?token.id=${tokenId}&limit=1`,
  );
  return (body.tokens?.length ?? 0) > 0;
}
