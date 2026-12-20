import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  QUANTA_DRAFT_GREETINGS,
  QUANTA_STATES_META,
  QuantaState,
  getQuantaWelcomeMessage,
  getQuantaStateAnnouncement,
} from "../lib/ai/greetings";

console.log("Running Quanta Character Rig & Accessibility Tests...\n");

// 1. All 9 states defined cleanly
const requiredStates: QuantaState[] = [
  "idle",
  "greeting",
  "listening",
  "thinking",
  "speaking",
  "happy",
  "explaining",
  "error",
  "goodbye",
];

assert.equal(Object.keys(QUANTA_STATES_META).length, 9);
for (const st of requiredStates) {
  const meta = QUANTA_STATES_META[st];
  assert.ok(meta, `Missing metadata for state ${st}`);
  assert.ok(meta.labelEn.length > 0);
  assert.ok(meta.labelTa.length > 0);
  assert.ok(meta.motionDescription.length > 0);
  assert.ok(meta.reducedMotionPose.length > 0);
  assert.ok(getQuantaStateAnnouncement(st, "en").length > 0);
  assert.ok(getQuantaStateAnnouncement(st, "ta").length > 0);
}
console.log("✓ Test 1: All 9 required character states and live announcements verified");

// 2. Draft greetings flagged for native review in Tamil, Tanglish & English
assert.equal(QUANTA_DRAFT_GREETINGS.ta.needsNativeReview, true);
assert.equal(QUANTA_DRAFT_GREETINGS.tanglish.needsNativeReview, true);
assert.equal(QUANTA_DRAFT_GREETINGS.en.needsNativeReview, true);
assert.ok(QUANTA_DRAFT_GREETINGS.ta.text.includes("வணக்கம்"));
assert.ok(QUANTA_DRAFT_GREETINGS.tanglish.text.includes("Vanakkam"));
assert.ok(getQuantaWelcomeMessage("ta").includes("குவாண்டா"));
assert.ok(getQuantaWelcomeMessage("en").includes("Quanta is an AI assistant"));
console.log(
  "✓ Test 2: Tamil, Tanglish & English draft welcome greetings verified with AI disclosure"
);

// 3. Asset size budget & SVG layer IDs check
const componentPath = path.resolve("components/ai/quanta-character.tsx");
const cssPath = path.resolve("app/globals.css");
const componentCode = fs.readFileSync(componentPath, "utf8");
const cssCode = fs.readFileSync(cssPath, "utf8");

const totalBytes = Buffer.byteLength(componentCode, "utf8");
assert.ok(
  totalBytes < 100 * 1024,
  `Character component exceeds 100KB budget (${totalBytes} bytes)`
);

const requiredLayers = [
  'id="quanta-mic-ring-layer"',
  'id="quanta-body-rig"',
  'id="quanta-tail"',
  'id="quanta-torso"',
  'id="quanta-wings-group"',
  'id="quanta-wing-left"',
  'id="quanta-wing-right"',
  'id="quanta-head-rig"',
  'id="quanta-crest"',
  'id="quanta-head"',
  'id="quanta-eyelids"',
  'id="quanta-beak-lower"',
  'id="quanta-beak-upper"',
  'aria-hidden="true"',
];
for (const attr of requiredLayers) {
  assert.ok(componentCode.includes(attr), `Missing required SVG layer/attribute: ${attr}`);
}
console.log(
  `✓ Test 3: SVG rig (${(totalBytes / 1024).toFixed(1)} KB < 100 KB budget), aria-hidden & illustrator layers verified`
);

// 4. Performance hooks & reduced-motion CSS guards
assert.ok(componentCode.includes("IntersectionObserver"));
assert.ok(componentCode.includes("visibilitychange"));
assert.ok(componentCode.includes("prefers-reduced-motion: reduce"));
assert.ok(cssCode.includes('.quanta-root[data-quanta-animate="false"]'));
assert.ok(cssCode.includes("@media (prefers-reduced-motion: reduce)"));
console.log(
  "✓ Test 4: Auto-pause lifecycle hooks (off-screen, hidden tab, reduced-motion) verified"
);

console.log("\n🎉 All Quanta character rig tests passed!\n");
