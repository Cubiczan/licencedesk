import { deskConfig } from "../config";
import { submitMessage } from "../hedera/hcs";
import { hashscanTopic } from "../hedera/mirror";
import { appendLocal, readLocal } from "./store";
import type { LedgerEntry } from "./types";

export async function recordEntry(
  entry: Omit<LedgerEntry, "at" | "source" | "hashscan" | "transactionId" | "topic"> & {
    topic: "ledger" | "audit";
  },
): Promise<LedgerEntry> {
  const config = deskConfig();
  const topicId = entry.topic === "ledger" ? config.ledgerTopic : config.auditTopic;
  const stored: LedgerEntry = {
    ...entry,
    at: new Date().toISOString(),
    source: "local",
    topic: topicId || undefined,
    hashscan: topicId ? hashscanTopic(topicId) : undefined,
  };

  const operatorId = process.env.HEDERA_OPERATOR_ID?.trim() || config.treasuryAccount;
  const operatorKey = process.env.HEDERA_OPERATOR_KEY?.trim() || process.env.HEDERA_TREASURY_KEY?.trim() || "";
  if (topicId && operatorId && operatorKey) {
    try {
      const submitted = await submitMessage({
        operatorId,
        operatorKey,
        topicId,
        message: JSON.stringify({ ...stored, source: "hcs" }),
      });
      stored.source = "hcs";
      stored.transactionId = submitted.transactionId;
      stored.hashscan = submitted.hashscan;
    } catch (error) {
      stored.memo = `${stored.memo} (HCS submit failed: ${error instanceof Error ? error.message : "unknown"})`;
    }
  }

  await appendLocal(stored);
  return stored;
}

export async function loadLedger(): Promise<{ entries: LedgerEntry[]; note: string }> {
  const config = deskConfig();
  const local = await readLocal();
  if (!config.ledgerTopic && !config.auditTopic) {
    return {
      entries: local.slice(-50).reverse(),
      note: "No HCS topic is configured. These lines are local only. Run npm run hedera:setup.",
    };
  }
  const { readTopicMessages } = await import("../hedera/mirror");
  const onchain: LedgerEntry[] = [];
  for (const topicId of [config.ledgerTopic, config.auditTopic].filter(Boolean)) {
    try {
      const messages = await readTopicMessages(topicId);
      for (const message of messages) {
        try {
          const parsed = JSON.parse(message.message) as LedgerEntry;
          onchain.push({ ...parsed, source: "hcs", hashscan: message.hashscan, topic: topicId });
        } catch {
          onchain.push({
            kind: "decision",
            at: message.consensusTimestamp,
            agent: "unknown",
            memo: message.message,
            tinybars: "0",
            counterparty: "none",
            source: "hcs",
            topic: topicId,
            hashscan: message.hashscan,
          });
        }
      }
    } catch (error) {
      return {
        entries: local.slice(-50).reverse(),
        note: `Mirror read failed (${error instanceof Error ? error.message : "unknown"}). Showing the local buffer.`,
      };
    }
  }
  const seen = new Set(onchain.map((entry) => `${entry.at}|${entry.memo}`));
  const pending = local.filter((entry) => !seen.has(`${entry.at}|${entry.memo}`));
  return {
    entries: [...onchain, ...pending].slice(0, 50),
    note: "Lines marked hcs were read from the mirror node.",
  };
}

export function spentToday(entries: LedgerEntry[]): bigint {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return entries.reduce((sum, entry) => {
    if (entry.kind !== "cost" || !entry.memo.toLowerCase().includes("saucerswap")) return sum;
    if (new Date(entry.at).getTime() < start.getTime()) return sum;
    const amount = BigInt(entry.tinybars);
    return sum + (amount < 0n ? -amount : amount);
  }, 0n);
}
