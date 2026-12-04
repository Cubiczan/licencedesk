/**
 * Pays the quote toll from the comps account (a self-test) or from
 * HEDERA_PAYER_ID / HEDERA_PAYER_KEY for an outside payer.
 *
 * Self-tests are tagged counterparty=self-test and do not count as
 * qualifying revenue. An outside key should omit that tag.
 */
import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { createClientHederaSigner, PrivateKey } from "@x402/hedera";
import { ExactHederaScheme } from "@x402/hedera/exact/client";

const base = (process.env.PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const outside = Boolean(process.env.HEDERA_PAYER_ID && process.env.HEDERA_PAYER_KEY);
const accountId = outside ? process.env.HEDERA_PAYER_ID!.trim() : process.env.HEDERA_COMPS_ACCOUNT_ID?.trim();
const privateKey = outside ? process.env.HEDERA_PAYER_KEY!.trim() : process.env.HEDERA_COMPS_KEY?.trim();
if (!accountId || !privateKey) {
  console.error("Set HEDERA_COMPS_ACCOUNT_ID and HEDERA_COMPS_KEY, or HEDERA_PAYER_ID and HEDERA_PAYER_KEY.");
  process.exit(1);
}

async function main() {
const cap = process.env.X402_MAX_TINYBARS || "5000000";
const signer = createClientHederaSigner(accountId!, PrivateKey.fromStringECDSA(privateKey!.replace(/^0x/, "")), {
  network: "hedera:testnet",
});
const client = new x402Client()
  .register("hedera:testnet", new ExactHederaScheme(signer))
  .setSpendControls({
    maxAmountPerPayment: false,
    allowedAssets: [{ network: "hedera:testnet", asset: "0.0.0", maxAmountPerPayment: cap }],
  });
const pay = wrapFetchWithPayment(fetch, client);
const params = new URLSearchParams({
  dataset: process.env.QUOTE_DATASET || "trade-tape",
  records: process.env.QUOTE_RECORDS || "1000",
  termMonths: "12",
  exclusivity: "non-exclusive",
  use: "internal",
  territory: "uk",
  freshness: "static",
});
// X402_SELF_TEST=true keeps the self-test tag even with a separate payer key we control.
if (!outside || process.env.X402_SELF_TEST === "true") params.set("counterparty", "self-test");

const response = await pay(`${base}/api/quote?${params.toString()}`);
const body = await response.text();
console.log(response.status);
console.log(body);
if (!response.ok) process.exit(1);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
