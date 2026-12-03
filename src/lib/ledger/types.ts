export type LedgerKind = "revenue" | "cost" | "decision";

export type LedgerEntry = {
  kind: LedgerKind;
  at: string;
  agent: string;
  memo: string;
  tinybars: string;
  counterparty: "outside" | "self-test" | "desk" | "none";
  topic?: string;
  transactionId?: string;
  hashscan?: string;
  source: "hcs" | "local";
};
