import { readFleet } from "@/lib/ens/resolve";
import { deskIdentity } from "@/lib/identity/hcs14";
import { deskConfig } from "@/lib/config";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = deskConfig();
  try {
    const fleet = await readFleet();
    return json({
      ...fleet,
      identity: {
        quote: deskIdentity("quote", config.parent).uaid,
        treasury: deskIdentity("treasury", config.parent).uaid,
        comps: deskIdentity("comps", config.parent).uaid,
      },
      note: "Text records are whatever the Sepolia resolver returned. Empty means the name has not published that record.",
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Fleet read failed." }, 502);
  }
}
