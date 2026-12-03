/**
 * Does not broadcast a registration by itself.
 * ENSv2 registration on Sepolia is a commit, a MockUSDC approval, and a register,
 * and the app at sepolia.app.ens.domains is the supported path for the parent name.
 * This script re-checks availability and prints the exact steps.
 */
import { parentAvailability } from "../src/lib/ens/resolve";

async function main() {
  const status = await parentAvailability();
  console.log(JSON.stringify(status, null, 2));
  if (!status.available) {
    console.log(`\n${status.name} is no longer available. Stop and pick the backup label before spending rent.`);
    process.exit(1);
  }
  const rent = status.basePriceUnits ? (Number(status.basePriceUnits) / 1e6).toFixed(6) : "unknown";
  console.log(`
${status.name} is available. Rent for one year is about ${rent} MockUSDC
(token ${status.rentToken}), plus gas in Sepolia ETH. Do not pay the rent in ETH.

1. Fund the agent wallet with Sepolia ETH for gas only.
2. Open https://sepolia.app.ens.domains/ and connect that wallet (AGENT_ETH_PRIVATE_KEY).
3. Mint MockUSDC from the faucet on that site. Do not spend the ETH balance on rent.
4. Register ${status.name} for one year.
5. Create the subnames quote, treasury and comps under it.
6. npm run ens:records   # writes ENSIP-26 text records from PUBLIC_BASE_URL

Re-run npm run ens:status immediately before step 4.
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
