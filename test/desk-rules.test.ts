import assert from "node:assert/strict";
import { test } from "node:test";
import { decideTreasury, DEFAULT_LIMITS } from "../src/lib/guardrails";
import { base58Encode, canonicalAgentJson, createUaid } from "../src/lib/identity/hcs14";
import { hbarToTinybars, tinybarsToEvmWei, tinybarsToHbar } from "../src/lib/money";
import { erc7930Entry } from "../src/lib/ens/payment-preference";
import { bandFromMid, comparables, midTinybars } from "../src/lib/pricing";
import { hederaIdToEvmAddress, whbarSaucePath } from "../src/lib/saucerswap/path";

test("tinybar conversion round-trips", () => {
  assert.equal(hbarToTinybars("0.001"), 100_000n);
  assert.equal(hbarToTinybars("1"), 100_000_000n);
  assert.equal(tinybarsToHbar(100_000n), "0.001");
  assert.equal(tinybarsToEvmWei(1n), 10_000_000_000n);
});

test("base licence band for 1,000 records", () => {
  const mid = midTinybars({
    dataset: "sample",
    records: 1000,
    exclusivity: "non-exclusive",
    use: "internal",
    territory: "uk",
    freshness: "static",
    termMonths: 12,
  });
  assert.equal(mid, 50_200_000n);
  assert.deepEqual(bandFromMid(mid), {
    lowTinybars: "42670000",
    midTinybars: "50200000",
    highTinybars: "60240000",
  });
});

test("exclusive worldwide commercial for 24 months compounds the card", () => {
  const mid = midTinybars({
    dataset: "sample",
    records: 1000,
    exclusivity: "exclusive",
    use: "commercial",
    territory: "worldwide",
    freshness: "static",
    termMonths: 24,
  });
  // 50,200,000 × 3 × 1.6 × 1.5 = 361,440,000; × 24/12 × 0.85 = 614,448,000
  assert.equal(mid, 614_448_000n);
});

test("comparables are three anchors from the same card", () => {
  const rows = comparables("sample", 1000);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].band.midTinybars, "50200000");
  assert.notEqual(rows[1].band.midTinybars, rows[0].band.midTinybars);
});

test("shutdown beats a swap", () => {
  const decision = decideTreasury({
    balanceTinybars: 200_000_000n,
    spentTodayTinybars: 0n,
    limits: DEFAULT_LIMITS,
  });
  assert.equal(decision.kind, "shutdown");
});

test("a healthy balance converts 10 percent under the caps", () => {
  const decision = decideTreasury({
    balanceTinybars: 2_000_000_000n,
    spentTodayTinybars: 0n,
    limits: DEFAULT_LIMITS,
  });
  assert.equal(decision.kind, "convert");
  assert.equal(decision.sizeTinybars, "200000000");
});

test("a size at the approval threshold waits, and a matching secret lets it through", () => {
  const limits = { ...DEFAULT_LIMITS, maxSwap: 2_000_000_000n, approvalThreshold: 1_000_000_000n };
  const decision = decideTreasury({
    balanceTinybars: 20_000_000_000n,
    spentTodayTinybars: 0n,
    limits,
    expectedApproval: "desk-yes",
  });
  assert.equal(decision.kind, "needs_approval");
  assert.equal(decision.sizeTinybars, "2000000000");

  const approved = decideTreasury({
    balanceTinybars: 20_000_000_000n,
    spentTodayTinybars: 0n,
    limits,
    expectedApproval: "desk-yes",
    approval: "desk-yes",
  });
  assert.equal(approved.kind, "convert");
});

test("float protection holds when the account is thin", () => {
  const decision = decideTreasury({
    balanceTinybars: 1_005_000_000n,
    spentTodayTinybars: 0n,
    limits: DEFAULT_LIMITS,
  });
  assert.equal(decision.kind, "hold");
});

test("missing account observes and does not spend", () => {
  const decision = decideTreasury({
    balanceTinybars: null,
    spentTodayTinybars: 0n,
    limits: DEFAULT_LIMITS,
  });
  assert.equal(decision.kind, "observe");
});

test("ENSIP-31 example entry for USDC on Ethereum matches the spec", () => {
  const entry = erc7930Entry(1, "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48");
  assert.equal(entry, "0x00010000010114a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48");
  assert.equal(erc7930Entry(11_155_111), "0x0001000003aa36a700");
});

test("HCS-14 canonical JSON is stable and the UAID carries routing outside the hash", () => {
  const first = canonicalAgentJson({
    registry: "LicenceDesk",
    name: "quote.licencedesk.eth",
    version: "1.0.0",
    protocol: "A2A",
    nativeId: "quote.licencedesk.eth",
    skills: [0],
  });
  assert.equal(
    first,
    '{"name":"quote.licencedesk.eth","nativeId":"quote.licencedesk.eth","protocol":"a2a","registry":"licencedesk","skills":[0],"version":"1.0.0"}',
  );
  const { uaid } = createUaid({
    registry: "licencedesk",
    name: "quote.licencedesk.eth",
    version: "1.0.0",
    protocol: "a2a",
    nativeId: "quote.licencedesk.eth",
    skills: [0],
    uid: "quote",
  });
  assert.match(uaid, /^uaid:aid:[1-9A-HJ-NP-Za-km-z]+;uid=quote;registry=licencedesk;nativeId=quote\.licencedesk\.eth$/);
  assert.equal(base58Encode(Uint8Array.of(0, 0)), "11");
});

test("SaucerSwap path is WHBAR, fee 3000, SAUCE", () => {
  assert.equal(hederaIdToEvmAddress("0.0.15058"), "0x0000000000000000000000000000000000003ad2");
  const path = whbarSaucePath();
  assert.equal(path.length, 2 + (20 + 3 + 20) * 2);
  assert.ok(path.includes("000bb8"));
});
