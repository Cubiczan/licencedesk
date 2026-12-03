import { parentAvailability, readFleet } from "../src/lib/ens/resolve";

async function main() {
  const price = await parentAvailability();
  const fleet = await readFleet();
  const rent = price.basePriceUnits ? Number(price.basePriceUnits) / 1_000_000 : null;
  console.log(JSON.stringify({
    ...price,
    rentMockUsdc: rent === null ? null : rent.toFixed(6),
    premiumMockUsdc: price.premiumUnits ? (Number(price.premiumUnits) / 1_000_000).toFixed(6) : null,
    fleet: {
      parent: fleet.parent.registered,
      quote: fleet.quote.registered,
      treasury: fleet.treasury.registered,
      comps: fleet.comps.registered,
    },
  }, null, 2));
  console.log("\nRegister only after this still says available. Then: npm run ens:records");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
