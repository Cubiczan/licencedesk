/**
 * Treasury rules. Amounts are tinybars. The order matches specs/economic-model.md:
 * observe, shut, cap, float, daily room, approval, then convert.
 */

export const DEFAULT_LIMITS = {
  maxSwap: 500_000_000n,
  dailyCap: 2_000_000_000n,
  approvalThreshold: 1_000_000_000n,
  minFloat: 1_000_000_000n,
  shutdown: 200_000_000n,
  minTrade: 10_000_000n,
} as const;

export type Limits = { [K in keyof typeof DEFAULT_LIMITS]: bigint };

export type DecisionKind = "observe" | "shutdown" | "hold" | "needs_approval" | "convert";

export type TreasuryInput = {
  /** Null when the treasury account is not configured. */
  balanceTinybars: bigint | null;
  spentTodayTinybars: bigint;
  limits: Limits;
  /** Presented approval secret. Empty when the caller has not approved. */
  approval?: string;
  /** Expected secret. Empty when approval is not configured. */
  expectedApproval?: string;
};

export type TreasuryDecision = {
  kind: DecisionKind;
  sizeTinybars: string;
  reasons: string[];
};

function hold(reasons: string[]): TreasuryDecision {
  return { kind: "hold", sizeTinybars: "0", reasons };
}

export function decideTreasury(input: TreasuryInput): TreasuryDecision {
  const { limits } = input;
  if (input.balanceTinybars === null) {
    return {
      kind: "observe",
      sizeTinybars: "0",
      reasons: ["No treasury account is configured, so the desk records the view and signs nothing."],
    };
  }

  const balance = input.balanceTinybars;
  if (balance <= limits.shutdown) {
    return {
      kind: "shutdown",
      sizeTinybars: "0",
      reasons: [
        `Balance ${balance} tinybars is at or under the shutdown floor of ${limits.shutdown}. No swap, and quotes should refuse.`,
      ],
    };
  }

  const reasons: string[] = [];
  let size = balance / 10n;
  reasons.push("Starting size is 10% of the HBAR balance.");

  if (size < limits.minTrade && balance - limits.minFloat >= limits.minTrade) {
    size = limits.minTrade;
    reasons.push("10% was under the minimum trade, and the float allows the minimum, so the size is the minimum trade.");
  }

  if (size > limits.maxSwap) {
    size = limits.maxSwap;
    reasons.push("Size cut to the single-swap cap.");
  }

  if (balance - size < limits.minFloat) {
    const room = balance - limits.minFloat;
    if (room < limits.minTrade) {
      return hold([
        ...reasons,
        "A swap of even the minimum trade would leave less than the minimum float. Holding.",
      ]);
    }
    size = room;
    reasons.push("Size reduced so the minimum float stays in the account.");
  }

  const spent = input.spentTodayTinybars < 0n ? 0n : input.spentTodayTinybars;
  if (spent + size > limits.dailyCap) {
    const room = limits.dailyCap - spent;
    if (room < limits.minTrade || balance - room < limits.minFloat) {
      return hold([...reasons, "The daily cap has no room for another minimum trade. Holding."]);
    }
    size = room;
    reasons.push("Size reduced to the room left in today's cap.");
  }

  if (size >= limits.approvalThreshold) {
    const expected = input.expectedApproval ?? "";
    const given = input.approval ?? "";
    if (!expected || given !== expected) {
      return {
        kind: "needs_approval",
        sizeTinybars: size.toString(),
        reasons: [
          ...reasons,
          `Size is at or above the approval threshold of ${limits.approvalThreshold} tinybars. Waiting for a human approval.`,
        ],
      };
    }
    reasons.push("A matching approval was presented, so the threshold does not block the swap.");
  }

  reasons.push("Guardrails pass. Converting this size of HBAR on SaucerSwap.");
  return { kind: "convert", sizeTinybars: size.toString(), reasons };
}
