import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactHederaScheme } from "@x402/hedera/exact/server";
import { x402ResourceServer } from "@x402/next";
import { deskConfig } from "../config";

let server: x402ResourceServer | undefined;

export function resourceServer(): x402ResourceServer {
  if (!server) {
    const { facilitatorUrl } = deskConfig();
    const facilitator = new HTTPFacilitatorClient({ url: facilitatorUrl });
    server = new x402ResourceServer(facilitator).register(
      "hedera:testnet",
      new ExactHederaScheme({
        defaultAssets: {
          "hedera:testnet": { asset: "0.0.0", decimals: 8 },
        },
      }),
    );
  }
  return server;
}

export function hederaToll(payTo: string, tinybars: string, description: string) {
  return {
    accepts: {
      scheme: "exact" as const,
      network: "hedera:testnet" as const,
      payTo,
      price: { amount: tinybars, asset: "0.0.0" },
      maxTimeoutSeconds: 300,
    },
    description,
    mimeType: "application/json",
    unpaidResponseBody: () => ({
      contentType: "application/json",
      body: {
        desk: "LicenceDesk",
        message: description,
        tollTinybars: tinybars,
        asset: "0.0.0",
        network: "hedera:testnet",
        payTo,
      },
    }),
  };
}
