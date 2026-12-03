/**
 * Creates three ECDSA testnet accounts and two HCS topics.
 * After each create, the new id and key are written to .env (mode 600)
 * before the next account is created, so a mid-run failure does not lose keys.
 * Private keys are not printed. Copy nothing from stdout.
 *
 * Requires HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY, with testnet HBAR.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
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

const envPath = resolve(process.env.DOTENV_PATH || ".env");

function writeEnv(updates: Record<string, string>): void {
  let text = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  if (text && !text.endsWith("\n")) text += "\n";
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}=${value}`;
    const re = new RegExp(`^${key}=.*$`, "m");
    text = re.test(text) ? text.replace(re, line) : `${text}${line}\n`;
  }
  writeFileSync(envPath, text, { mode: 0o600 });
  chmodSync(envPath, 0o600);
}

async function main() {
  console.log(
    `Creating quote, treasury and comps accounts with ${initial} HBAR each. Keys are written to .env after each create and are not printed.`,
  );

  const quote = await createEcdsaAccount(operatorId!, operatorKey!, initial);
  writeEnv({ HEDERA_QUOTE_ACCOUNT_ID: quote.accountId, HEDERA_QUOTE_KEY: quote.privateKey });
  console.log(`quote     https://hashscan.io/testnet/account/${quote.accountId}`);

  const treasury = await createEcdsaAccount(operatorId!, operatorKey!, initial);
  writeEnv({ HEDERA_TREASURY_ACCOUNT_ID: treasury.accountId, HEDERA_TREASURY_KEY: treasury.privateKey });
  console.log(`treasury  https://hashscan.io/testnet/account/${treasury.accountId}`);

  const comps = await createEcdsaAccount(operatorId!, operatorKey!, initial);
  writeEnv({ HEDERA_COMPS_ACCOUNT_ID: comps.accountId, HEDERA_COMPS_KEY: comps.privateKey });
  console.log(`comps     https://hashscan.io/testnet/account/${comps.accountId}`);

  const ledger = await createTopic(operatorId!, operatorKey!, "LicenceDesk revenue and cost");
  writeEnv({ HCS_LEDGER_TOPIC_ID: ledger.topicId });
  console.log(`ledger    https://hashscan.io/testnet/topic/${ledger.topicId}`);

  const audit = await createTopic(operatorId!, operatorKey!, "LicenceDesk treasury decisions");
  writeEnv({ HCS_AUDIT_TOPIC_ID: audit.topicId });
  console.log(`audit     https://hashscan.io/testnet/topic/${audit.topicId}`);

  console.log("\nThe new account ids and keys are in .env. Set X402_ENABLED=true and restart the server.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
