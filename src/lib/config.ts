import { DEFAULT_LIMITS, type Limits } from "./guardrails";

function read(name: string, fallback = ""): string {
  return process.env[name]?.trim() || fallback;
}

export function flag(name: string): boolean {
  const value = read(name).toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

function big(name: string, fallback: bigint): bigint {
  const raw = read(name);
  if (!raw) return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be a whole number of tinybars.`);
  return BigInt(raw);
}

export function limitsFromEnv(): Limits {
  return {
    maxSwap: big("TREASURY_MAX_SWAP_TINYBARS", DEFAULT_LIMITS.maxSwap),
    dailyCap: big("TREASURY_DAILY_CAP_TINYBARS", DEFAULT_LIMITS.dailyCap),
    approvalThreshold: big("TREASURY_APPROVAL_THRESHOLD_TINYBARS", DEFAULT_LIMITS.approvalThreshold),
    minFloat: big("TREASURY_MIN_FLOAT_TINYBARS", DEFAULT_LIMITS.minFloat),
    shutdown: big("TREASURY_SHUTDOWN_TINYBARS", DEFAULT_LIMITS.shutdown),
    minTrade: big("TREASURY_MIN_TRADE_TINYBARS", DEFAULT_LIMITS.minTrade),
  };
}

export function deskConfig() {
  const parent = read("ENS_PARENT_NAME", "cubiczan-licence.eth");
  return {
    parent,
    names: {
      parent,
      quote: `quote.${parent}`,
      treasury: `treasury.${parent}`,
      comps: `comps.${parent}`,
    },
    sepoliaRpc: read("SEPOLIA_RPC_URL", "https://ethereum-sepolia-rpc.publicnode.com"),
    universalResolver: read("ENS_UNIVERSAL_RESOLVER", "0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe") as `0x${string}`,
    ethRegistry: read("ENS_ETH_REGISTRY", "0xD4eBcbBdF463C9c45784603Db0dDD499BC44A8B4") as `0x${string}`,
    registrar: read("ENS_REGISTRAR", "0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3") as `0x${string}`,
    mockUsdc: read("ENS_MOCK_USDC", "0x240b0316df57887dbbe58b586508b19e633a14aa") as `0x${string}`,
    hederaMirror: read("HEDERA_MIRROR_URL", "https://testnet.mirrornode.hedera.com").replace(/\/$/, ""),
    hederaRpc: read("HEDERA_RPC_URL", "https://testnet.hashio.io/api"),
    x402Enabled: flag("X402_ENABLED"),
    facilitatorUrl: read("X402_FACILITATOR_URL", "https://api.testnet.blocky402.com"),
    quoteToll: read("QUOTE_PRICE_TINYBARS", "100000"),
    compsToll: read("COMPS_PRICE_TINYBARS", "50000"),
    publicBaseUrl: read("PUBLIC_BASE_URL", "http://localhost:3000").replace(/\/$/, ""),
    quotePaysComps: flag("QUOTE_PAYS_COMPS"),
    uniswapApiKey: read("UNISWAP_API_KEY"),
    uniswapApiUrl: read("UNISWAP_API_URL", "https://trade-api.gateway.uniswap.org/v1").replace(/\/$/, ""),
    approvalToken: read("TREASURY_APPROVAL_TOKEN"),
    quoteAccount: read("HEDERA_QUOTE_ACCOUNT_ID"),
    treasuryAccount: read("HEDERA_TREASURY_ACCOUNT_ID"),
    compsAccount: read("HEDERA_COMPS_ACCOUNT_ID"),
    ledgerTopic: read("HCS_LEDGER_TOPIC_ID"),
    auditTopic: read("HCS_AUDIT_TOPIC_ID"),
    limits: limitsFromEnv(),
  };
}

export const AGENT_TEXT_KEYS = [
  "agent-context",
  "agent-endpoint[mcp]",
  "agent-endpoint[a2a]",
  "agent-endpoint[web]",
  "description",
  "url",
] as const;

export type AgentTextKey = (typeof AGENT_TEXT_KEYS)[number];
