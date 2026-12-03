import { divRound } from "./money";

/**
 * Desk rate card 2026-12-desk-1.
 * Figures are tinybars. Multipliers are tenths (30 = ×3.0) so the band
 * does not depend on floating point. See specs/economic-model.md.
 */
export const RATE_CARD = {
  version: "2026-12-desk-1",
  minimumFee: 50_000_000n,
  perRecord: 200n,
  perRecordCap: 2_000_000_000n,
} as const;

export type Exclusivity = "non-exclusive" | "sole" | "exclusive";
export type Use = "internal" | "commercial" | "sublicensable";
export type Territory = "uk" | "eu" | "worldwide";
export type Freshness = "static" | "monthly" | "live";

export type LicenceRequest = {
  dataset: string;
  records: number;
  exclusivity: Exclusivity;
  use: Use;
  territory: Territory;
  freshness: Freshness;
  termMonths: number;
};

export type PriceBand = {
  lowTinybars: string;
  midTinybars: string;
  highTinybars: string;
};

const EXCLUSIVITY: Record<Exclusivity, bigint> = {
  "non-exclusive": 10n,
  sole: 18n,
  exclusive: 30n,
};

const USE: Record<Use, bigint> = {
  internal: 10n,
  commercial: 16n,
  sublicensable: 22n,
};

const TERRITORY: Record<Territory, bigint> = {
  uk: 10n,
  eu: 12n,
  worldwide: 15n,
};

const FRESHNESS: Record<Freshness, bigint> = {
  static: 10n,
  monthly: 14n,
  live: 20n,
};

export function assertRequest(input: LicenceRequest): void {
  if (!input.dataset.trim()) throw new Error("Name the dataset.");
  if (!Number.isInteger(input.records) || input.records < 1 || input.records > 100_000_000) {
    throw new Error("Record count must be a whole number from 1 to 100,000,000.");
  }
  if (!Number.isInteger(input.termMonths) || input.termMonths < 1 || input.termMonths > 120) {
    throw new Error("Term must be a whole number of months from 1 to 120.");
  }
  if (!(input.exclusivity in EXCLUSIVITY)) throw new Error("Unknown exclusivity.");
  if (!(input.use in USE)) throw new Error("Unknown use.");
  if (!(input.territory in TERRITORY)) throw new Error("Unknown territory.");
  if (!(input.freshness in FRESHNESS)) throw new Error("Unknown freshness.");
}

function discount(extraYears: number): { num: bigint; den: bigint } {
  let num = 1n;
  let den = 1n;
  for (let i = 0; i < extraYears; i += 1) {
    num *= 85n;
    den *= 100n;
  }
  return { num, den };
}

/** Mid price in tinybars, before treasury margin or float adjustments. */
export function midTinybars(input: LicenceRequest): bigint {
  assertRequest(input);
  const variable = BigInt(input.records) * RATE_CARD.perRecord;
  const capped = variable > RATE_CARD.perRecordCap ? RATE_CARD.perRecordCap : variable;
  let amount = RATE_CARD.minimumFee + capped;
  amount = (amount * EXCLUSIVITY[input.exclusivity]) / 10n;
  amount = (amount * USE[input.use]) / 10n;
  amount = (amount * TERRITORY[input.territory]) / 10n;
  amount = (amount * FRESHNESS[input.freshness]) / 10n;

  const months = BigInt(input.termMonths);
  const extraYears = Math.max(0, Math.floor(input.termMonths / 12) - 1);
  const { num, den } = discount(extraYears);
  return divRound(amount * months * num, 12n * den);
}

export function bandFromMid(mid: bigint): PriceBand {
  return {
    lowTinybars: divRound(mid * 85n, 100n).toString(),
    midTinybars: mid.toString(),
    highTinybars: divRound(mid * 120n, 100n).toString(),
  };
}

export type DeskAdjustment = {
  marginBelowTarget: boolean;
  floatBelowMinimum: boolean;
  shut: boolean;
};

/** Apply the treasury's list-price rules. A shut desk does not publish a band. */
export function adjustMid(mid: bigint, adjustment: DeskAdjustment): { mid: bigint; reasons: string[] } {
  const reasons: string[] = [];
  if (adjustment.shut) {
    return { mid, reasons: ["The desk is shut. The float is at or under the shutdown floor."] };
  }
  let next = mid;
  if (adjustment.marginBelowTarget) {
    next = divRound(next * 115n, 100n);
    reasons.push("Operating margin is under 40%, so the mid price is 15% higher.");
  }
  if (adjustment.floatBelowMinimum) {
    next = divRound(next * 125n, 100n);
    reasons.push("The treasury float is under its minimum, so the mid price is 25% higher.");
  }
  if (reasons.length === 0) {
    reasons.push("Float and margin are inside the desk's limits, so the rate card stands.");
  }
  return { mid: next, reasons };
}

export type Comparable = {
  label: string;
  request: LicenceRequest;
  band: PriceBand;
};

/** Three anchors from the same card, for the record count being priced. */
export function comparables(dataset: string, records: number): Comparable[] {
  const anchors: Array<{ label: string; patch: Omit<LicenceRequest, "dataset" | "records"> }> = [
    {
      label: "Base: non-exclusive internal UK static, 12 months",
      patch: {
        exclusivity: "non-exclusive",
        use: "internal",
        territory: "uk",
        freshness: "static",
        termMonths: 12,
      },
    },
    {
      label: "Exclusive worldwide commercial static, 12 months",
      patch: {
        exclusivity: "exclusive",
        use: "commercial",
        territory: "worldwide",
        freshness: "static",
        termMonths: 12,
      },
    },
    {
      label: "Non-exclusive internal UK live feed, 12 months",
      patch: {
        exclusivity: "non-exclusive",
        use: "internal",
        territory: "uk",
        freshness: "live",
        termMonths: 12,
      },
    },
  ];
  return anchors.map((anchor) => {
    const request = { dataset, records, ...anchor.patch };
    return { label: anchor.label, request, band: bandFromMid(midTinybars(request)) };
  });
}

export function termsFor(input: LicenceRequest): string[] {
  const exclusivity =
    input.exclusivity === "exclusive"
      ? "Exclusive to the licensee for the term."
      : input.exclusivity === "sole"
        ? "Sole licence: the owner will not appoint another licensee, and may still use the data."
        : "Non-exclusive. The owner may license the same data to others.";
  const use =
    input.use === "sublicensable"
      ? "The licensee may sublicense, and remains liable for the sublicensee."
      : input.use === "commercial"
        ? "Commercial use is permitted. Sublicensing is not."
        : "Internal use only. No resale and no sublicensing.";
  const territory =
    input.territory === "worldwide"
      ? "Territory: worldwide."
      : input.territory === "eu"
        ? "Territory: the European Union."
        : "Territory: the United Kingdom.";
  const freshness =
    input.freshness === "live"
      ? "The feed is live for the term."
      : input.freshness === "monthly"
        ? "The owner refreshes the file monthly."
        : "One delivery of a static file. No refresh obligation.";
  return [
    exclusivity,
    use,
    territory,
    freshness,
    `Term: ${input.termMonths} month${input.termMonths === 1 ? "" : "s"} from delivery.`,
    "The toll paid for this quote is not the licence fee. The band is a recommendation to the data owner.",
    `Rate card ${RATE_CARD.version}. Figures are testnet HBAR, not a market appraisal.`,
  ];
}
