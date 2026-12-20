import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  selectModeFromCapabilities,
  refineModeFromFpsProbe,
  evaluateRuntimeDowngrade,
} from "../lib/kitchen-3d/capabilities";
import {
  CABINET_FINISHES,
  COUNTERTOP_COLOURS,
  KITCHEN_3D_CONCEPT_NOTICE,
  KITCHEN_LAYOUTS,
  MODE_BUDGETS,
} from "../lib/kitchen-3d/config";
import {
  classifyFpsBand,
  getKitchen3DTelemetrySummary,
  recordKitchen3DTelemetryServer,
} from "../lib/kitchen-3d/telemetry";

console.log("Running Adaptive 3D Kitchen Configurator Tests...\n");

// ==========================================
// Suite 1: Capability Signal Selection (No UA Sniffing)
// ==========================================
console.log("=== Suite 1: Capability Signals & Mode Selection ===");
{
  // 1. No WebGL -> Mode C
  const noGl = selectModeFromCapabilities({
    webglAvailable: false,
    prefersReducedMotion: false,
    saveData: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  });
  assert.equal(noGl.mode, "C");
  assert.equal(noGl.shouldRunFpsProbe, false);
  console.log("✓ Test 1: WebGL disabled forces Mode C cleanly");

  // 2. Reduced motion -> Mode C
  const rm = selectModeFromCapabilities({
    webglAvailable: true,
    prefersReducedMotion: true,
    saveData: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  });
  assert.equal(rm.mode, "C");
  console.log("✓ Test 2: prefers-reduced-motion selects Mode C");

  // 3. Save-Data -> Mode C
  const sd = selectModeFromCapabilities({
    webglAvailable: true,
    prefersReducedMotion: false,
    saveData: true,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  });
  assert.equal(sd.mode, "C");
  console.log("✓ Test 3: Save-Data header/mode selects Mode C");

  // 4. Low device memory / cores -> Mode C
  const lowDev = selectModeFromCapabilities({
    webglAvailable: true,
    prefersReducedMotion: false,
    saveData: false,
    deviceMemoryGb: 2,
    hardwareConcurrency: 4,
  });
  assert.equal(lowDev.mode, "C");
  console.log("✓ Test 4: Low deviceMemory (<=2GB) selects Mode C");

  // 5. Capable device starts safe in Mode B and schedules FPS probe
  const highDev = selectModeFromCapabilities({
    webglAvailable: true,
    prefersReducedMotion: false,
    saveData: false,
    deviceMemoryGb: 8,
    hardwareConcurrency: 8,
  });
  assert.equal(highDev.mode, "B");
  assert.equal(highDev.shouldRunFpsProbe, true);
  console.log("✓ Test 5: Capable device starts safe in Mode B and runs FPS probe");
}

// ==========================================
// Suite 2: Frame-Rate Probe & Continuous Downgrade
// ==========================================
console.log("\n=== Suite 2: FPS Probe & Auto-Downgrade ===");
{
  const high = refineModeFromFpsProbe("B", 58);
  assert.equal(high.mode, "A");

  const bal = refineModeFromFpsProbe("B", 38);
  assert.equal(bal.mode, "B");

  const fail = refineModeFromFpsProbe("B", 16);
  assert.equal(fail.mode, "C");
  assert.equal(fail.downgraded, true);
  console.log("✓ Test 6: FPS probe promotes >=48fps to Mode A and downgrades <24fps to Mode C");

  const rtA = evaluateRuntimeDowngrade("A", 20);
  assert.equal(rtA.nextMode, "B");
  assert.equal(rtA.downgraded, true);

  const rtB = evaluateRuntimeDowngrade("B", 14);
  assert.equal(rtB.nextMode, "C");
  assert.equal(rtB.downgraded, true);
  console.log("✓ Test 7: Continuous runtime FPS monitor auto-downgrades A -> B -> C safely");
}

// ==========================================
// Suite 3: Zero Initial Bundle & Runtime Hygiene Guarantees
// ==========================================
console.log("\n=== Suite 3: Zero-Initial-Load & Runtime Hygiene Guarantees ===");
{
  const launcherSrc = fs.readFileSync(
    path.resolve("components/kitchen-3d/kitchen-launcher.tsx"),
    "utf8"
  );
  const view2dSrc = fs.readFileSync(
    path.resolve("components/kitchen-3d/kitchen-2d-view.tsx"),
    "utf8"
  );
  const canvasSrc = fs.readFileSync(
    path.resolve("components/kitchen-3d/kitchen-3d-canvas.tsx"),
    "utf8"
  );

  // Ensure zero Three.js imports in launcher or 2D Mode C fallback
  assert.equal(launcherSrc.includes("three"), false);
  assert.equal(launcherSrc.includes("@react-three"), false);
  assert.equal(view2dSrc.includes("three"), false);

  // Ensure R3F canvas implements demand frameloop, context loss, and explicit disposal
  assert.ok(canvasSrc.includes('frameloop={paused ? "never" : "demand"}'));
  assert.ok(canvasSrc.includes("webglcontextlost"));
  assert.ok(canvasSrc.includes("geometry?.dispose()"));
  assert.ok(canvasSrc.includes("gl.dispose()"));
  console.log(
    "✓ Test 8: Zero 3D imports in initial launcher & Mode C; disposal & context loss verified"
  );
}

// ==========================================
// Suite 4: Business Integration, Budgets & Telemetry
// ==========================================
console.log("\n=== Suite 4: Business Config, Budgets & Telemetry ===");
{
  assert.equal(KITCHEN_LAYOUTS.length, 4);
  assert.ok(CABINET_FINISHES.length >= 4);
  assert.ok(COUNTERTOP_COLOURS.length >= 4);
  assert.ok(KITCHEN_3D_CONCEPT_NOTICE.includes("Concept only"));
  assert.equal(MODE_BUDGETS.C.maxTriangles, 0);
  assert.ok(MODE_BUDGETS.B.maxTriangles <= 15000);
  assert.ok(MODE_BUDGETS.A.maxTriangles <= 45000);

  recordKitchen3DTelemetryServer({
    eventType: "mode_selected",
    mode: "B",
    fpsBand: classifyFpsBand("B", 42),
    loadTimeMs: 420,
    timestamp: new Date().toISOString(),
  });
  recordKitchen3DTelemetryServer({
    eventType: "saved_to_estimator",
    mode: "B",
    fpsBand: "30_49",
    layout: "l-shape",
    timestamp: new Date().toISOString(),
  });
  const summary = getKitchen3DTelemetrySummary();
  assert.ok(summary.modeCounts.B >= 1);
  assert.ok(summary.savedToEstimatorCount >= 1);
  console.log("✓ Test 9: Budgets, options, concept disclaimer & telemetry verified");
}

console.log("\n🎉 All Adaptive 3D Kitchen Configurator tests passed!\n");
