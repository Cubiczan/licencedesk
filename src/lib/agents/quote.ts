import { deskConfig } from "../config";
import { readAccount } from "../hedera/mirror";
import { loadLedger } from "../ledger/record";
import { tinybarsToHbar } from "../money";
import {
  adjustMid,
  bandFromMid,
  midTinybars,
  termsFor,
  type DeskAdjustment,
  type LicenceRequest,
  type PriceBand,
} from "../pricing";
import { buildComps, type CompsResult } from "./comps";

export type Quote = {
  agent: string;
  analyst: "rules" | "model";
  dataset: string;
  band: PriceBand;
  bandHbar: { low: string; mid: string; high: string };
  reasons: string[];
  suggestedTerms: string[];
  comps: CompsResult;
  adjustment: DeskAdjustment;
  tollTinybars: string;
  paid: boolean;
};

async function deskAdjustment(): Promise<DeskAdjustment> {
  const config = deskConfig();
  const adjustment: DeskAdjustment = {
    marginBelowTarget: false,
    floatBelowMinimum: false,
    shut: false,
  };
  if (!config.treasuryAccount) return adjustment;
  try {
    const account = await readAccount(config.treasuryAccount);
    adjustment.floatBelowMinimum = account.balanceTinybars < config.limits.minFloat;
    adjustment.shut = account.balanceTinybars <= config.limits.shutdown;
  } catch {
    return adjustment;
  }
  try {
    const ledger = await loadLedger();
    let revenue = 0n;
    let cost = 0n;
    for (const entry of ledger.entries) {
      const amount = BigInt(entry.tinybars);
      if (entry.kind === "revenue") revenue += amount;
      if (entry.kind === "cost") cost += amount < 0n ? -amount : amount;
    }
    if (revenue > 0n && revenue - cost < (revenue * 40n) / 100n) {
      adjustment.marginBelowTarget = true;
    }
  } catch {
    // The rate card still stands when the books cannot be read.
  }
  return adjustment;
}

async function modelReasons(reasons: string[], request: LicenceRequest): Promise<string[] | null> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  const base = process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const response = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are the LicenceDesk quote analyst. Rewrite the given reasons in plain British English, three short sentences. Do not change any number. Do not add a price that is not in the reasons.",
        },
        {
          role: "user",
          content: JSON.stringify({ request, reasons }),
        },
      ],
    }),
  });
  if (!response.ok) return null;
  const body = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = body.choices?.[0]?.message?.content?.trim();
  return text ? [text] : null;
}

export async function buildQuote(request: LicenceRequest, paid: boolean): Promise<Quote> {
  const config = deskConfig();
  const comps = buildComps(request.dataset, request.records, config.names.comps);
  const adjustment = await deskAdjustment();
  if (adjustment.shut) {
    throw new Error("The desk is shut. The treasury float is at or under the shutdown floor.");
  }
  const priced = adjustMid(midTinybars(request), adjustment);
  const prose = await modelReasons(priced.reasons, request);
  const band = bandFromMid(priced.mid);
  return {
    agent: config.names.quote,
    analyst: prose ? "model" : "rules",
    dataset: request.dataset,
    band,
    bandHbar: {
      low: tinybarsToHbar(BigInt(band.lowTinybars)),
      mid: tinybarsToHbar(BigInt(band.midTinybars)),
      high: tinybarsToHbar(BigInt(band.highTinybars)),
    },
    reasons: [
      ...(prose ?? priced.reasons),
      `Anchored to comps rate card ${comps.rateCard}. The base anchor mid is ${comps.comparables[0].band.midTinybars} tinybars.`,
    ],
    suggestedTerms: termsFor(request),
    comps,
    adjustment,
    tollTinybars: config.quoteToll,
    paid,
  };
}
