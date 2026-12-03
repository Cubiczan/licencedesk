/**
 * Creates three ECDSA testnet accounts and two HCS topics.
 * Prints env lines. The new private keys appear once on stdout: copy them
 * into .env and do not commit them.
 *
 * Requires HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY, with testnet HBAR.
 */
import { createEcdsaAccount, createTopic } from "../src/lib/hedera/hcs";

const operatorId = process.env.HEDERA_OPERATOR_ID?.trim();
const operatorKey = process.env.HEDERA_OPERATOR_KEY?.trim();
if (!operatorId || !operatorKey) {
  console.error("Set HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY. Nothing was created.");
  process.exit(1);
}

const initial = Number(process.env.HEDERA_INITIAL_HBAR || "20");
if (!Number.isFinite(initial) || initial <= 0 || initial > 100) {
  console.error("HEDERA_INITIAL_HBAR must be between 0 and 100.");
  process.exit(1);
}

async function main() {
console.log(`Creating quote, treasury and comps accounts with ${initial} HBAR each.`);
const quote = await createEcdsaAccount(operatorId!, operatorKey!, initial);
const treasury = await createEcdsaAccount(operatorId!, operatorKey!, initial);
const comps = await createEcdsaAccount(operatorId!, operatorKey!, initial);
const ledger = await createTopic(operatorId!, operatorKey!, "LicenceDesk revenue and cost");
const audit = await createTopic(operatorId!, operatorKey!, "LicenceDesk treasury decisions");

console.log(`
Paste into .env. These keys are shown once.

HEDERA_QUOTE_ACCOUNT_ID=${quote.accountId}
HEDERA_QUOTE_KEY=${quote.privateKey}
HEDERA_TREASURY_ACCOUNT_ID=${treasury.accountId}
HEDERA_TREASURY_KEY=${treasury.privateKey}
HEDERA_COMPS_ACCOUNT_ID=${comps.accountId}
HEDERA_COMPS_KEY=${comps.privateKey}
HCS_LEDGER_TOPIC_ID=${ledger.topicId}
HCS_AUDIT_TOPIC_ID=${audit.topicId}

HashScan
  quote     https://hashscan.io/testnet/account/${quote.accountId}
  treasury  https://hashscan.io/testnet/account/${treasury.accountId}
  comps     https://hashscan.io/testnet/account/${comps.accountId}
  ledger    https://hashscan.io/testnet/topic/${ledger.topicId}
  audit     https://hashscan.io/testnet/topic/${audit.topicId}

Then set X402_ENABLED=true and restart the server.
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
