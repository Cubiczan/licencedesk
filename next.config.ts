import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@hashgraph/sdk",
    "@x402/hedera",
    "@x402/core",
    "@hiero-ledger/sdk",
  ],
  async rewrites() {
    return [{ source: "/.well-known/agent.json", destination: "/api/agent-card" }];
  },
};

export default nextConfig;
