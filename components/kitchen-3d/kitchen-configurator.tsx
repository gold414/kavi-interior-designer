"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "@/i18n/navigation";
import {
  CABINET_FINISHES,
  COUNTERTOP_COLOURS,
  KITCHEN_3D_CONCEPT_NOTICE,
  KITCHEN_3D_CONCEPT_NOTICE_TA,
  KITCHEN_LAYOUTS,
  KitchenLayoutId,
  KitchenSizePreset,
  MODE_BUDGETS,
  RenderMode,
  SIZE_PRESET_DIMS,
} from "@/lib/kitchen-3d/config";
import {
  evaluateRuntimeDowngrade,
  gatherCapabilitySignals,
  loadPersistedSessionMode,
  persistSessionMode,
  refineModeFromFpsProbe,
  runFrameRateProbe,
  selectModeFromCapabilities,
} from "@/lib/kitchen-3d/capabilities";
import { classifyFpsBand } from "@/lib/kitchen-3d/telemetry";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Kitchen2DView } from "./kitchen-2d-view";

// Dynamically load WebGL scene ONLY when resolved mode is A or B (never loaded in Mode C!)
const Kitchen3DCanvasDynamic = dynamic(
  () => import("./kitchen-3d-canvas").then((mod) => mod.Kitchen3DCanvas),
  { ssr: false }
);

interface KitchenConfiguratorProps {
  locale?: "en" | "ta";
  onClose?: () => void;
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getVisibilitySnapshot() {
  return typeof document === "undefined" ? true : document.visibilityState === "visible";
}

function postTelemetry(payload: Record<string, unknown>) {
  fetch("/api/kitchen-3d/telemetry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export function KitchenConfigurator({ locale = "en", onClose }: KitchenConfiguratorProps) {
  const isTa = locale === "ta";
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);

  const [isInViewport, setIsInViewport] = useState(true);
  const isTabVisible = useSyncExternalStore(subscribeVisibility, getVisibilitySnapshot, () => true);

  // Adaptive Initialization State
  const [phase, setPhase] = useState<"probing" | "ready">("probing");
  const [loadProgress, setLoadProgress] = useState<number>(20);
  const [mode, setMode] = useState<RenderMode>("C");
  const [modeReason, setModeReason] = useState<string>("initializing");
  const [measuredFps, setMeasuredFps] = useState<number | undefined>(undefined);
  const [isLiteForced, setIsLiteForced] = useState<boolean>(false);

  // Selected Kitchen Options
  const [layout, setLayout] = useState<KitchenLayoutId>("l-shape");
  const [cabinetFinishId, setCabinetFinishId] = useState<string>(CABINET_FINISHES[0].id);
  const [countertopId, setCountertopId] = useState<string>(COUNTERTOP_COLOURS[0].id);
  const [sizePreset, setSizePreset] = useState<KitchenSizePreset>("medium");
  const [interactionsCount, setInteractionsCount] = useState<number>(0);

  const selectedFinish =
    CABINET_FINISHES.find((f) => f.id === cabinetFinishId) || CABINET_FINISHES[0];
  const selectedCountertop =
    COUNTERTOP_COLOURS.find((c) => c.id === countertopId) || COUNTERTOP_COLOURS[0];
  const selectedLayoutObj = KITCHEN_LAYOUTS.find((l) => l.id === layout) || KITCHEN_LAYOUTS[0];

  // Viewport IntersectionObserver for runtime off-screen pausing
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Run capability detection + optional 1.1s FPS probe on mount
  useEffect(() => {
    let cancelled = false;
    const t0 = performance.now();

    async function initAdaptiveMode() {
      const persisted = loadPersistedSessionMode();
      const signals = gatherCapabilitySignals();
      const decision = selectModeFromCapabilities(signals);

      if (cancelled) return;

      // Respect hardware/accessibility hard Mode C signals even if session had cached mode
      if (decision.mode === "C") {
        setMode("C");
        setModeReason(decision.reason);
        setLoadProgress(100);
        setPhase("ready");
        const loadTimeMs = Math.round(performance.now() - t0);
        postTelemetry({
          eventType: "mode_selected",
          mode: "C",
          fpsBand: "2d_fallback",
          loadTimeMs,
          reason: decision.reason,
        });
        return;
      }

      if (persisted) {
        setMode(persisted);
        setModeReason(`session_cached_${persisted}`);
        setIsLiteForced(persisted === "C");
        setLoadProgress(100);
        setPhase("ready");
        postTelemetry({
          eventType: "mode_selected",
          mode: persisted,
          fpsBand: persisted === "C" ? "2d_fallback" : "30_49",
          loadTimeMs: Math.round(performance.now() - t0),
          reason: "session_cached",
        });
        return;
      }

      // Safe start + 1.1s FPS benchmark probe
      setLoadProgress(50);
      const fps = await runFrameRateProbe(1100);
      if (cancelled) return;

      const refined = refineModeFromFpsProbe(decision.mode, fps);
      setMeasuredFps(fps);
      setMode(refined.mode);
      setModeReason(refined.reason);
      persistSessionMode(refined.mode);
      setLoadProgress(100);
      setPhase("ready");

      const loadTimeMs = Math.round(performance.now() - t0);
      track("kitchen_3d_initialized", { mode: refined.mode, fps, loadTimeMs });
      postTelemetry({
        eventType: "mode_selected",
        mode: refined.mode,
        fpsBand: classifyFpsBand(refined.mode, fps),
        loadTimeMs,
        reason: refined.reason,
      });
    }

    initAdaptiveMode();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRuntimeFpsSample = (rollingFps: number) => {
    setMeasuredFps(rollingFps);
    const check = evaluateRuntimeDowngrade(mode, rollingFps);
    if (check.downgraded) {
      setMode(check.nextMode);
      setModeReason(`runtime_auto_downgrade (${rollingFps} fps)`);
      persistSessionMode(check.nextMode);
      postTelemetry({
        eventType: "mode_downgraded",
        mode: check.nextMode,
        fpsBand: classifyFpsBand(check.nextMode, rollingFps),
        reason: `downgraded_from_${mode}_at_${rollingFps}fps`,
      });
    }
  };

  const handleWebglContextLost = () => {
    setMode("C");
    setModeReason("webgl_context_lost");
    persistSessionMode("C");
    postTelemetry({
      eventType: "context_lost",
      mode: "C",
      fpsBand: "2d_fallback",
      reason: "webgl_context_lost",
    });
  };

  const handleToggleLiteMode = () => {
    if (mode === "C" && !isLiteForced) {
      // Allow re-probing balanced 3D if hardware supports WebGL
      const signals = gatherCapabilitySignals();
      if (!signals.webglAvailable) return;
      setMode("B");
      setIsLiteForced(false);
      setModeReason("manual_3d_retry");
      persistSessionMode("B");
      postTelemetry({
        eventType: "lite_mode_toggled",
        mode: "B",
        fpsBand: "30_49",
      });
    } else if (mode === "C") {
      setMode("B");
      setIsLiteForced(false);
      setModeReason("manual_lite_off");
      persistSessionMode("B");
    } else {
      setMode("C");
      setIsLiteForced(true);
      setModeReason("manual_lite_mode");
      persistSessionMode("C");
      postTelemetry({
        eventType: "lite_mode_toggled",
        mode: "C",
        fpsBand: "2d_fallback",
      });
    }
  };

  const recordInteraction = (type: string, value: string) => {
    setInteractionsCount((c) => c + 1);
    track("kitchen_3d_option_change", { type, value, mode });
  };

  const handleSaveAndEstimate = () => {
    const dims = SIZE_PRESET_DIMS[sizePreset];
    const extraIslandNote = layout === "island" ? " (Includes Center Breakfast Island Add-on)" : "";

    const conceptSummary = `3D Kitchen Configurator Selection — Layout: ${selectedLayoutObj.name}${extraIslandNote}, Cabinet: ${selectedFinish.name}, Countertop: ${selectedCountertop.name}, Size: ${dims.label}. [${KITCHEN_3D_CONCEPT_NOTICE}]`;

    // Persist directly into Estimator Wizard state so user continues seamlessly
    try {
      const existingRaw = localStorage.getItem("kavi_estimator_progress_v2");
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      const nextDraft = {
        ...existing,
        selectedServices: ["modular-kitchen"],
        selectedTier: selectedFinish.recommendedTier,
        unit: "ft",
        dimensions: {
          ...(existing.dimensions || {}),
          "modular-kitchen": {
            kitchenPreset: sizePreset,
            kitchenLayout: selectedLayoutObj.estimatorLayout,
            wallA: dims.wallA,
            wallB: dims.wallB,
            wallC: dims.wallC,
          },
        },
        kitchen3dConceptNote: conceptSummary,
      };
      localStorage.setItem("kavi_estimator_progress_v2", JSON.stringify(nextDraft));
    } catch {
      // Ignore storage errors
    }

    track("kitchen_3d_save_estimate", {
      layout,
      cabinetFinishId,
      countertopId,
      sizePreset,
      mode,
    });
    postTelemetry({
      eventType: "saved_to_estimator",
      mode,
      fpsBand: classifyFpsBand(mode, measuredFps),
      interactionsCount,
      layout,
      cabinetFinish: selectedFinish.name,
      countertop: selectedCountertop.name,
    });

    router.push("/estimator?from=kitchen-3d");
  };

  const spec = MODE_BUDGETS[mode];
  const paused = !isInViewport || !isTabVisible;

  return (
    <div className="bg-white border border-[#e7e0d8] rounded-2xl shadow-lg overflow-hidden">
      {/* Top Toolbar */}
      <div className="bg-stone-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-xs px-2 py-0.5 rounded font-mono font-bold bg-[#b8860b]/25 text-amber-300 border border-[#b8860b]/40">
            {isTa ? spec.labelTa : spec.label}
          </span>
          {measuredFps !== undefined && mode !== "C" && (
            <span className="text-[11px] font-mono text-stone-400">
              {measuredFps} FPS &bull; &le;{spec.maxTriangles.toLocaleString()} tris
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLiteMode}
            className={cn(
              "text-xs px-3 py-1.5 rounded-lg font-semibold border transition",
              mode === "C"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                : "bg-stone-800 text-stone-200 border-stone-700 hover:bg-stone-700"
            )}
          >
            {mode === "C"
              ? isTa
                ? "3D-க்கு மாறு"
                : "Try 3D View"
              : isTa
                ? "எளிய 2D முறை"
                : "Lite mode (2D)"}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close configurator"
              className="text-xs px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Viewport Stage (3D or Adaptive 2D) */}
        <div
          ref={stageRef}
          className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] bg-[#f5f0ea] border-b lg:border-b-0 lg:border-r border-[#e7e0d8]"
        >
          {phase === "probing" ? (
            <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-6 space-y-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#e7e0d8] animate-pulse" />
              <div className="space-y-1.5 max-w-xs w-full">
                <p className="text-sm font-bold text-[#5c3d2e]">
                  {isTa
                    ? "உங்கள் சாதனத்திற்கு ஏற்ப தயாராகிறது..."
                    : "Optimizing Kitchen Preview for Your Device..."}
                </p>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5c3d2e] transition-all duration-300"
                    style={{ width: `${loadProgress}%` }}
                  />
                </div>
                <p className="text-[11px] font-mono text-stone-500">
                  Checking WebGL &amp; FPS ({loadProgress}%)
                </p>
              </div>
            </div>
          ) : mode === "C" ? (
            <Kitchen2DView
              layout={layout}
              finish={selectedFinish}
              countertop={selectedCountertop}
              locale={locale}
              fallbackReason={modeReason}
            />
          ) : (
            <div className="w-full h-[360px] sm:h-[440px] relative">
              <Kitchen3DCanvasDynamic
                mode={mode}
                layout={layout}
                finish={selectedFinish}
                countertop={selectedCountertop}
                sizePreset={sizePreset}
                paused={paused}
                onRuntimeFpsSample={handleRuntimeFpsSample}
                onContextLost={handleWebglContextLost}
              />
              {/* Bottom Floating Controls Hint + Concept Watermark */}
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-md bg-white/90 text-stone-700 border border-stone-200 shadow-xs">
                  {isTa
                    ? "சுழற்ற விரலால் நகர்த்தவும் • Placeholder 3D Primitives"
                    : "Drag to rotate • Pinch to zoom • Placeholder 3D Primitives"}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-amber-50/95 text-amber-950 border border-amber-300 font-semibold shadow-xs">
                  {isTa ? KITCHEN_3D_CONCEPT_NOTICE_TA : KITCHEN_3D_CONCEPT_NOTICE}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Controls & Business CTA */}
        <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            {/* 1. Layout Style */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                {isTa ? "1. சமையலறை அமைப்பு (Layout)" : "1. Kitchen Layout"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {KITCHEN_LAYOUTS.map((item) => {
                  const active = layout === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setLayout(item.id);
                        recordInteraction("layout", item.id);
                      }}
                      className={cn(
                        "p-2.5 rounded-xl border text-left transition",
                        active
                          ? "bg-[#5c3d2e] text-white border-[#5c3d2e] shadow-xs"
                          : "bg-[#fdfaf6] text-stone-900 border-[#e7e0d8] hover:border-[#5c3d2e]"
                      )}
                    >
                      <div className="text-xs font-bold">{isTa ? item.nameTa : item.name}</div>
                      <div
                        className={cn(
                          "text-[10px] truncate",
                          active ? "text-amber-200" : "text-stone-500"
                        )}
                      >
                        {item.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Cabinet Finish */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-stone-500">
                  {isTa ? "2. கேபினெட் ஃபினிஷ்" : "2. Cabinet Finish"}
                </span>
                <span className="font-semibold text-[#5c3d2e]">
                  {isTa ? selectedFinish.nameTa : selectedFinish.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {CABINET_FINISHES.map((fin) => {
                  const active = fin.id === cabinetFinishId;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => {
                        setCabinetFinishId(fin.id);
                        recordInteraction("cabinetFinish", fin.id);
                      }}
                      title={fin.name}
                      className={cn(
                        "flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition",
                        active
                          ? "border-[#5c3d2e] bg-amber-50/70 font-bold ring-2 ring-[#5c3d2e]/20"
                          : "border-[#e7e0d8] bg-white hover:border-[#b8860b]"
                      )}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: fin.hex }}
                      />
                      <span className="text-[11px]">{isTa ? fin.nameTa : fin.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-stone-500">
                Tier Match: <strong className="text-stone-700">{selectedFinish.tierLabel}</strong>
              </p>
            </div>

            {/* 3. Countertop Colour */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-stone-500">
                  {isTa ? "3. கிரானைட் / கவுண்டர்டாப் நிறம்" : "3. Countertop Colour"}
                </span>
                <span className="font-semibold text-[#5c3d2e]">
                  {isTa ? selectedCountertop.nameTa : selectedCountertop.name}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COUNTERTOP_COLOURS.map((top) => {
                  const active = top.id === countertopId;
                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => {
                        setCountertopId(top.id);
                        recordInteraction("countertop", top.id);
                      }}
                      className={cn(
                        "flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs transition",
                        active
                          ? "border-[#5c3d2e] bg-amber-50/70 font-bold ring-2 ring-[#5c3d2e]/20"
                          : "border-[#e7e0d8] bg-white hover:border-[#b8860b]"
                      )}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: top.hex }}
                      />
                      <span className="text-[11px] truncate">{isTa ? top.nameTa : top.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Approximate Size Preset */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                {isTa ? "4. தோராய அளவு (Estimate-க்காக)" : "4. Approximate Kitchen Footprint"}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["compact", "medium", "large"] as KitchenSizePreset[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setSizePreset(sz);
                      recordInteraction("sizePreset", sz);
                    }}
                    className={cn(
                      "px-2 py-2 rounded-lg border text-[11px] font-semibold transition text-center",
                      sizePreset === sz
                        ? "bg-[#5c3d2e] text-white border-[#5c3d2e]"
                        : "bg-[#fdfaf6] text-stone-700 border-[#e7e0d8] hover:border-[#5c3d2e]"
                    )}
                  >
                    {SIZE_PRESET_DIMS[sz].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Handover CTA */}
          <div className="pt-4 border-t border-stone-100 space-y-2.5">
            <button
              type="button"
              onClick={handleSaveAndEstimate}
              className="w-full min-h-12 py-3 px-4 rounded-xl bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <span>📐</span>
              <span>
                {isTa
                  ? "இந்த வடிவமைப்பைச் சேமித்து மதிப்பீடு பெறுக"
                  : "Save this design and get an estimate"}
              </span>
            </button>
            <p className="text-[11px] text-center text-stone-500">
              {isTa ? KITCHEN_3D_CONCEPT_NOTICE_TA : KITCHEN_3D_CONCEPT_NOTICE}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
