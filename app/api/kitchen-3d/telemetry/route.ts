import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/permissions";
import {
  getKitchen3DTelemetrySummary,
  recordKitchen3DTelemetryServer,
} from "@/lib/kitchen-3d/telemetry";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = body.mode === "A" || body.mode === "B" || body.mode === "C" ? body.mode : "C";
    const eventType = String(body.eventType || "mode_selected") as
      | "mode_selected"
      | "mode_downgraded"
      | "context_lost"
      | "option_changed"
      | "saved_to_estimator"
      | "lite_mode_toggled";

    recordKitchen3DTelemetryServer({
      eventType,
      mode,
      fpsBand: body.fpsBand || (mode === "C" ? "2d_fallback" : "30_49"),
      loadTimeMs: typeof body.loadTimeMs === "number" ? body.loadTimeMs : undefined,
      interactionsCount:
        typeof body.interactionsCount === "number" ? body.interactionsCount : undefined,
      reason: body.reason ? String(body.reason) : undefined,
      layout: body.layout ? String(body.layout) : undefined,
      cabinetFinish: body.cabinetFinish ? String(body.cabinetFinish) : undefined,
      countertop: body.countertop ? String(body.countertop) : undefined,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid telemetry payload" }, { status: 400 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session?.user || !canAccess(session.user.role, "leads", "view")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    summary: getKitchen3DTelemetrySummary(),
  });
}
