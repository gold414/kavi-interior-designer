import { RenderMode } from "./config";

export type FpsBand = "50_plus" | "30_49" | "under_30" | "2d_fallback";

export interface Kitchen3DTelemetryEvent {
  eventType:
    | "mode_selected"
    | "mode_downgraded"
    | "context_lost"
    | "option_changed"
    | "saved_to_estimator"
    | "lite_mode_toggled";
  mode: RenderMode;
  fpsBand: FpsBand;
  loadTimeMs?: number;
  interactionsCount?: number;
  reason?: string;
  layout?: string;
  cabinetFinish?: string;
  countertop?: string;
  timestamp: string;
}

export interface Kitchen3DTelemetrySummary {
  totalSessions: number;
  modeCounts: Record<RenderMode, number>;
  downgrades: number;
  contextLosses: number;
  savedToEstimatorCount: number;
  avgLoadTimeMs: number;
  recentEvents: Kitchen3DTelemetryEvent[];
}

declare global {
  var __kaviKitchen3DTelemetryLog: Kitchen3DTelemetryEvent[] | undefined;
}

function getTelemetryStore(): Kitchen3DTelemetryEvent[] {
  if (!globalThis.__kaviKitchen3DTelemetryLog) {
    globalThis.__kaviKitchen3DTelemetryLog = [];
  }
  return globalThis.__kaviKitchen3DTelemetryLog;
}

export function classifyFpsBand(mode: RenderMode, fps?: number): FpsBand {
  if (mode === "C" || fps === undefined) return "2d_fallback";
  if (fps >= 50) return "50_plus";
  if (fps >= 30) return "30_49";
  return "under_30";
}

export function recordKitchen3DTelemetryServer(event: Kitchen3DTelemetryEvent): void {
  const store = getTelemetryStore();
  store.unshift(event);
  if (store.length > 500) {
    store.length = 500;
  }
}

export function getKitchen3DTelemetrySummary(): Kitchen3DTelemetrySummary {
  const events = getTelemetryStore();
  const modeCounts: Record<RenderMode, number> = { A: 0, B: 0, C: 0 };
  let downgrades = 0;
  let contextLosses = 0;
  let savedToEstimatorCount = 0;
  let loadSum = 0;
  let loadCount = 0;

  for (const ev of events) {
    if (ev.eventType === "mode_selected") {
      modeCounts[ev.mode]++;
      if (typeof ev.loadTimeMs === "number" && ev.loadTimeMs > 0) {
        loadSum += ev.loadTimeMs;
        loadCount++;
      }
    } else if (ev.eventType === "mode_downgraded") {
      downgrades++;
    } else if (ev.eventType === "context_lost") {
      contextLosses++;
    } else if (ev.eventType === "saved_to_estimator") {
      savedToEstimatorCount++;
    }
  }

  return {
    totalSessions: modeCounts.A + modeCounts.B + modeCounts.C,
    modeCounts,
    downgrades,
    contextLosses,
    savedToEstimatorCount,
    avgLoadTimeMs: loadCount > 0 ? Math.round(loadSum / loadCount) : 0,
    recentEvents: events.slice(0, 20),
  };
}
