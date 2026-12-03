import type { NextRequest } from "next/server";
import { deskConfig } from "@/lib/config";
import { readEnsName } from "@/lib/ens/resolve";
import { json } from "@/lib/http";
import { deskIdentity } from "@/lib/identity/hcs14";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const config = deskConfig();
  const ens = await readEnsName(config.names.quote);
  const identity = deskIdentity("quote", config.parent);
  return json({
    name: config.names.quote,
    description: ens.texts["agent-context"] ?? null,
    version: "1.0.0",
    did: identity.uaid,
    protocol: "a2a",
    endpoints: {
      mcp: ens.texts["agent-endpoint[mcp]"] ?? null,
      a2a: ens.texts["agent-endpoint[a2a]"] ?? null,
      web: ens.texts["agent-endpoint[web]"] ?? null,
    },
    ens,
    thisServer: new URL(request.url).origin,
    note: "endpoints are the ENS text records. thisServer is only the origin of this request, and is not written into the records.",
  });
}
