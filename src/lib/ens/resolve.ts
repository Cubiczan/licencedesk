import { createPublicClient, http, isAddress, type Address } from "viem";
import { sepolia } from "viem/chains";
import { AGENT_TEXT_KEYS, deskConfig, type AgentTextKey } from "../config";

const registrarAbi = [
  {
    name: "isAvailable",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "label", type: "string" }],
    outputs: [{ type: "bool" }],
  },
  {
    name: "getRegisterPrice",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "label", type: "string" },
      { name: "duration", type: "uint64" },
      { name: "paymentToken", type: "address" },
    ],
    outputs: [
      { name: "base", type: "uint256" },
      { name: "premium", type: "uint256" },
    ],
  },
] as const;

export type EnsNameRead = {
  name: string;
  registered: boolean;
  resolver: Address | null;
  address: Address | null;
  texts: Partial<Record<AgentTextKey, string>>;
  blockNumber: string;
  error?: string;
};

const ZERO = "0x0000000000000000000000000000000000000000";

function present(value: Address | null | undefined): value is Address {
  return Boolean(value) && value?.toLowerCase() !== ZERO;
}

function client() {
  const config = deskConfig();
  return createPublicClient({
    chain: sepolia,
    transport: http(config.sepoliaRpc),
  });
}

/**
 * Read one name from the live Sepolia universal resolver.
 * Empty records stay empty. Nothing here is filled from a constant.
 */
export async function readEnsName(name: string): Promise<EnsNameRead> {
  const config = deskConfig();
  const publicClient = client();
  const blockNumber = await publicClient.getBlockNumber();
  const shared = { universalResolverAddress: config.universalResolver };
  const texts: EnsNameRead["texts"] = {};
  try {
    const [resolver, address] = await Promise.all([
      publicClient.getEnsResolver({ name, ...shared }).catch(() => null),
      publicClient.getEnsAddress({ name, ...shared }).catch(() => null),
    ]);
    await Promise.all(
      AGENT_TEXT_KEYS.map(async (key) => {
        const value = await publicClient.getEnsText({ name, key, ...shared }).catch(() => null);
        if (value) texts[key] = value;
      }),
    );
    const registered = present(resolver) || present(address) || Object.keys(texts).length > 0;
    return {
      name,
      registered,
      resolver: present(resolver) ? resolver : null,
      address: present(address) ? address : null,
      texts,
      blockNumber: blockNumber.toString(),
    };
  } catch (error) {
    return {
      name,
      registered: false,
      resolver: null,
      address: null,
      texts,
      blockNumber: blockNumber.toString(),
      error: error instanceof Error ? error.message : "ENS read failed.",
    };
  }
}

export async function readFleet() {
  const { names } = deskConfig();
  const [parent, quote, treasury, comps] = await Promise.all([
    readEnsName(names.parent),
    readEnsName(names.quote),
    readEnsName(names.treasury),
    readEnsName(names.comps),
  ]);
  return { parent, quote, treasury, comps, readAt: new Date().toISOString() };
}

export async function parentAvailability() {
  const config = deskConfig();
  const label = config.parent.replace(/\.eth$/, "");
  const publicClient = client();
  const year = 31_536_000n;
  const available = await publicClient.readContract({
    address: config.registrar,
    abi: registrarAbi,
    functionName: "isAvailable",
    args: [label],
  });
  let basePriceUnits: string | null = null;
  let premiumUnits: string | null = null;
  let priceError: string | undefined;
  if (available) {
    try {
      const price = await publicClient.readContract({
        address: config.registrar,
        abi: registrarAbi,
        functionName: "getRegisterPrice",
        args: [label, year, config.mockUsdc],
      });
      basePriceUnits = price[0].toString();
      premiumUnits = price[1].toString();
    } catch (error) {
      priceError = error instanceof Error ? error.message : "Price read failed.";
    }
  }
  return {
    label,
    name: config.parent,
    available,
    basePriceUnits,
    premiumUnits,
    priceError,
    rentToken: config.mockUsdc,
    registrar: config.registrar,
  };
}

export function requireAddress(value: string, label: string): Address {
  if (!isAddress(value)) throw new Error(`${label} is not an Ethereum address.`);
  return value;
}
