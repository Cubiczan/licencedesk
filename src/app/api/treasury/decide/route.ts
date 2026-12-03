import { logDecision, viewTreasury } from "@/lib/agents/treasury";
import { json } from "@/lib/http";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const view = await viewTreasury(request.nextUrl.searchParams.get("approval") ?? undefined);
    if (request.nextUrl.searchParams.get("log") === "1") await logDecision(view);
    return json(view);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Treasury view failed." }, 500);
  }
}
