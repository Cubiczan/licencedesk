import {
  AccountCreateTransaction,
  AccountId,
  Client,
  Hbar,
  PrivateKey,
  TopicCreateTransaction,
  TopicId,
  TopicMessageSubmitTransaction,
  TokenAssociateTransaction,
  TokenId,
} from "@hashgraph/sdk";
import { hashscanTopic, hashscanTransaction } from "./mirror";

export function parsePrivateKey(raw: string): PrivateKey {
  const value = raw.trim();
  const hex = value.startsWith("0x") ? value.slice(2) : value;
  if (/^[0-9a-fA-F]{64}$/.test(hex)) {
    return PrivateKey.fromStringECDSA(hex);
  }
  return PrivateKey.fromString(value);
}

export function isEcdsaKey(raw: string): boolean {
  try {
    const key = parsePrivateKey(raw);
    return key.publicKey.toString().startsWith("302a");
  } catch {
    return false;
  }
}

export function operatorClient(accountId: string, privateKey: string): Client {
  const client = Client.forTestnet();
  client.setOperator(AccountId.fromString(accountId), parsePrivateKey(privateKey));
  return client;
}

export async function createEcdsaAccount(operatorId: string, operatorKey: string, initialHbar: number): Promise<{
  accountId: string;
  privateKey: string;
  transactionId: string;
}> {
  const client = operatorClient(operatorId, operatorKey);
  const key = PrivateKey.generateECDSA();
  const response = await new AccountCreateTransaction()
    .setKey(key.publicKey)
    .setInitialBalance(new Hbar(initialHbar))
    .setMaxAutomaticTokenAssociations(10)
    .execute(client);
  const receipt = await response.getReceipt(client);
  client.close();
  if (!receipt.accountId) throw new Error("Account creation returned no account id.");
  return {
    accountId: receipt.accountId.toString(),
    privateKey: key.toStringRaw(),
    transactionId: response.transactionId.toString(),
  };
}

export async function createTopic(operatorId: string, operatorKey: string, memo: string): Promise<{
  topicId: string;
  transactionId: string;
}> {
  const client = operatorClient(operatorId, operatorKey);
  const response = await new TopicCreateTransaction().setTopicMemo(memo.slice(0, 100)).execute(client);
  const receipt = await response.getReceipt(client);
  client.close();
  if (!receipt.topicId) throw new Error("Topic creation returned no topic id.");
  return { topicId: receipt.topicId.toString(), transactionId: response.transactionId.toString() };
}

export async function submitMessage(params: {
  operatorId: string;
  operatorKey: string;
  topicId: string;
  message: string;
}): Promise<{ transactionId: string; hashscan: string }> {
  const client = operatorClient(params.operatorId, params.operatorKey);
  const response = await new TopicMessageSubmitTransaction()
    .setTopicId(TopicId.fromString(params.topicId))
    .setMessage(params.message)
    .execute(client);
  await response.getReceipt(client);
  client.close();
  const transactionId = response.transactionId.toString();
  return { transactionId, hashscan: hashscanTransaction(transactionId) };
}

export async function associateToken(params: {
  accountId: string;
  privateKey: string;
  tokenId: string;
}): Promise<string> {
  const client = operatorClient(params.accountId, params.privateKey);
  const response = await new TokenAssociateTransaction()
    .setAccountId(AccountId.fromString(params.accountId))
    .setTokenIds([TokenId.fromString(params.tokenId)])
    .execute(client);
  await response.getReceipt(client);
  client.close();
  return response.transactionId.toString();
}

export { hashscanTopic };
