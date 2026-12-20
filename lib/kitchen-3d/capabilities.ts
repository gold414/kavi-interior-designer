import { RenderMode } from "./config";

export interface DeviceCapabilitySignals {
  webglAvailable: boolean;
  prefersReducedMotion: boolean;
  saveData: boolean;
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
}

export interface ModeDecision {
  mode: RenderMode;
  reason: string;
  shouldRunFpsProbe: boolean;
}

export const SESSION_MODE_STORAGE_KEY = "kavi_kitchen_3d_mode_v1";

/**
 * Inspects browser hardware & accessibility signals without user-agent sniffing.
 */
export function gatherCapabilitySignals(): DeviceCapabilitySignals {
  if (typeof window === "undefined") {
    return {
      webglAvailable: false,
      prefersReducedMotion: false,
      saveData: false,
    };
  }

  let webglAvailable = false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    webglAvailable = !!gl;
  } catch {
    webglAvailable = false;
  }

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };

  const saveData = nav.connection?.saveData === true;
  const deviceMemoryGb = typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined;
  const hardwareConcurrency =
    typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : undefined;

  return {
    webglAvailable,
    prefersReducedMotion,
    saveData,
    deviceMemoryGb,
    hardwareConcurrency,
  };
}

/**
 * Pure policy selector picking safe starting rendering mode from capability signals.
 */
export function selectModeFromCapabilities(signals: DeviceCapabilitySignals): ModeDecision {
  if (!signals.webglAvailable) {
    return { mode: "C", reason: "webgl_unavailable", shouldRunFpsProbe: false };
  }
  if (signals.prefersReducedMotion) {
    return { mode: "C", reason: "reduced_motion", shouldRunFpsProbe: false };
  }
  if (signals.saveData) {
    return { mode: "C", reason: "save_data", shouldRunFpsProbe: false };
  }
  if (
    (signals.deviceMemoryGb !== undefined && signals.deviceMemoryGb <= 2) ||
    (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 2)
  ) {
    return { mode: "C", reason: "low_hardware_specs", shouldRunFpsProbe: false };
  }
  if (
    (signals.deviceMemoryGb !== undefined && signals.deviceMemoryGb <= 4) ||
    (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 4)
  ) {
    return { mode: "B", reason: "mid_hardware_balanced", shouldRunFpsProbe: true };
  }

  // Capable hardware: start safe in Mode B and let 1.2s FPS probe confirm promotion to Mode A
  return { mode: "B", reason: "capable_hardware_probing", shouldRunFpsProbe: true };
}

/**
 * Determines final mode after measuring actual device FPS during startup probe.
 */
export function refineModeFromFpsProbe(
  initialMode: RenderMode,
  measuredFps: number
): { mode: RenderMode; downgraded: boolean; reason: string } {
  if (initialMode === "C") {
    return { mode: "C", downgraded: false, reason: "stay_mode_c" };
  }
  if (measuredFps < 24) {
    return {
      mode: "C",
      downgraded: true,
      reason: `fps_probe_low (${Math.round(measuredFps)} fps)`,
    };
  }
  if (measuredFps >= 48) {
    return {
      mode: "A",
      downgraded: false,
      reason: `fps_probe_high (${Math.round(measuredFps)} fps)`,
    };
  }
  return {
    mode: "B",
    downgraded: false,
    reason: `fps_probe_balanced (${Math.round(measuredFps)} fps)`,
  };
}

/**
 * Runtime downgrade evaluator during active 3D usage.
 */
export function evaluateRuntimeDowngrade(
  currentMode: RenderMode,
  rollingFps: number
): { nextMode: RenderMode; downgraded: boolean } {
  if (currentMode === "A" && rollingFps < 26) {
    return { nextMode: "B", downgraded: true };
  }
  if (currentMode === "B" && rollingFps < 18) {
    return { nextMode: "C", downgraded: true };
  }
  return { nextMode: currentMode, downgraded: false };
}

/**
 * Runs a lightweight 1.2s rAF frame-rate probe inside browser before finalizing mode.
 */
export function runFrameRateProbe(durationMs: number = 1100): Promise<number> {
  if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") {
    return Promise.resolve(0);
  }

  return new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();

    function tick(now: number) {
      frames++;
      const elapsed = now - start;
      if (elapsed >= durationMs) {
        const fps = elapsed > 0 ? (frames / elapsed) * 1000 : 30;
        resolve(Math.round(fps));
      } else {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  });
}

export function loadPersistedSessionMode(): RenderMode | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.sessionStorage.getItem(SESSION_MODE_STORAGE_KEY);
    if (val === "A" || val === "B" || val === "C") return val;
    return null;
  } catch {
    return null;
  }
}

export function persistSessionMode(mode: RenderMode): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage restriction
  }
}
