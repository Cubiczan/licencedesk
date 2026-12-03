/**
 * Writes ENSIP-26 text records for the three agents.
 * Requires the names to already resolve, and AGENT_ETH_PRIVATE_KEY to be the
 * account allowed to set records (the name owner, unless a hot key was scoped).
 */
import { createPublicClient, createWalletClient, http, namehash, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { deskConfig } from "../src/lib/config";
import { sepoliaNativeEthPreference } from "../src/lib/ens/payment-preference";
import { readEnsName } from "../src/lib/ens/resolve";

const key = process.env.AGENT_ETH_PRIVATE_KEY?.trim();
if (!key) {
  console.error("Set AGENT_ETH_PRIVATE_KEY. Nothing was sent.");
  process.exit(1);
}

const config = deskConfig();
const account = privateKeyToAccount(key.startsWith("0x") ? (key as Hex) : (`0x${key}` as Hex));
const transport = http(config.sepoliaRpc);
const wallet = createWalletClient({ account, chain: sepolia, transport });
const publicClient = createPublicClient({ chain: sepolia, transport });

async function waitFor(hash: Hex, label: string) {
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") {
    throw new Error(`${label} ${hash} status ${receipt.status}`);
  }
  return receipt;
}

const textAbi = [
  {
    name: "setText",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "node", type: "bytes32" },
      { name: "key", type: "string" },
      { name: "value", type: "string" },
    ],
    outputs: [],
  },
] as const;

const textDnsAbi = [
  {
    name: "setText",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "name", type: "bytes" },
      { name: "key", type: "string" },
      { name: "value", type: "string" },
    ],
    outputs: [],
  },
] as const;

const dataAbi = [
  {
    name: "setData",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "node", type: "bytes32" },
      { name: "key", type: "string" },
      { name: "value", type: "bytes" },
    ],
    outputs: [],
  },
] as const;

function dnsEncode(name: string): Hex {
  const bytes: number[] = [];
  for (const label of name.split(".")) {
    const raw = Buffer.from(label, "utf8");
    bytes.push(raw.length, ...raw);
  }
  bytes.push(0);
  return `0x${Buffer.from(bytes).toString("hex")}`;
}

function recordsFor(role: "quote" | "treasury" | "comps", ensName: string): Record<string, string> {
  const base = config.publicBaseUrl;
  const context = {
    quote: `Sells a priced data-licence quote. Pay the x402 toll in HBAR on hedera:testnet, asset 0.0.0, to the quote account. ENSIP-31 payment-preference lists native ETH on Sepolia because that is this name's chain; the commercial rail is the 402 challenge.`,
    treasury: `Watches the desk float and may convert a capped slice of HBAR to SAUCE on SaucerSwap. Decisions are written to the HCS audit topic.`,
    comps: `Sells comparables from the LicenceDesk rate card. The quote agent pays this toll as a cost.`,
  }[role];
  return {
    "agent-context": context,
    "agent-endpoint[mcp]": `${base}/api/mcp`,
    "agent-endpoint[a2a]": `${base}/.well-known/agent.json`,
    "agent-endpoint[web]": base,
    description: `${ensName} — LicenceDesk ${role} agent`,
    url: base,
  };
}

async function setOne(resolver: Hex, ensName: string, keyName: string, value: string) {
  try {
    const hash = await wallet.writeContract({
      address: resolver,
      abi: textAbi,
      functionName: "setText",
      args: [namehash(ensName), keyName, value],
    });
    await waitFor(hash, `setText node ${ensName} ${keyName}`);
    console.log(`setText node ${ensName} ${keyName} ${hash}`);
    return;
  } catch (error) {
    console.log(`node setText reverted for ${keyName}: ${error instanceof Error ? error.message : error}`);
  }
  const hash = await wallet.writeContract({
    address: resolver,
    abi: textDnsAbi,
    functionName: "setText",
    args: [dnsEncode(ensName), keyName, value],
  });
  await waitFor(hash, `setText dns ${ensName} ${keyName}`);
  console.log(`setText dns ${ensName} ${keyName} ${hash}`);
}

async function main() {
for (const role of ["quote", "treasury", "comps"] as const) {
  const ensName = config.names[role];
  const current = await readEnsName(ensName);
  if (!current.resolver) {
    console.error(`${ensName} has no resolver yet. Register the parent and the subname first. Skipping.`);
    continue;
  }
  for (const [keyName, value] of Object.entries(recordsFor(role, ensName))) {
    await setOne(current.resolver, ensName, keyName, value);
  }
  if (role === "quote") {
    try {
      const hash = await wallet.writeContract({
        address: current.resolver,
        abi: dataAbi,
        functionName: "setData",
        args: [namehash(ensName), "payment-preference", sepoliaNativeEthPreference()],
      });
      await waitFor(hash, "setData payment-preference");
      console.log(`setData payment-preference ${hash}`);
    } catch (error) {
      console.log(`payment-preference data record was not set: ${error instanceof Error ? error.message : error}`);
    }
  }
}

console.log("\nRead them back with npm run ens:status, then open the desk and confirm the fleet shows the records.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
