import { comparables, RATE_CARD, type Comparable } from "../pricing";

export type CompsResult = {
  agent: string;
  rateCard: string;
  dataset: string;
  records: number;
  comparables: Comparable[];
  settlement: "in-process" | "x402";
};

export function buildComps(dataset: string, records: number, agentName: string): CompsResult {
  return {
    agent: agentName,
    rateCard: RATE_CARD.version,
    dataset,
    records,
    comparables: comparables(dataset, records),
    settlement: "in-process",
  };
}
