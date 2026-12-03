import { json } from "@/lib/http";
import { loadLedger } from "@/lib/ledger/record";
import type { LedgerEntry } from "@/lib/ledger/types";

export const dynamic = "force-dynamic";

function sum(entries: LedgerEntry[], kind: LedgerEntry["kind"], counterparty?: LedgerEntry["counterparty"]): string {
  return entries
    .filter((entry) => entry.kind === kind && (!counterparty || entry.counterparty === counterparty))
    .reduce((total, entry) => total + BigInt(entry.tinybars), 0n)
    .toString();
}

export async function GET() {
  try {
    const ledger = await loadLedger();
    return json({
      ...ledger,
      totals: {
        revenueOutside: sum(ledger.entries, "revenue", "outside"),
        revenueSelfTest: sum(ledger.entries, "revenue", "self-test"),
        cost: sum(ledger.entries, "cost"),
      },
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Ledger read failed." }, 500);
  }
}
