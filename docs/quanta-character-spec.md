# Quanta Character Rig, Performance & Illustrator Specification

**Character Name**: **Quanta** (குவாண்டா) _(rebranded from initial draft name "Kili")_  
**Status**: **Proposal (Client & Native Tamil Review Required)**  
**Visual Identity**: Minimalist, architectural geometric parrot silhouette in Kavi Interior Designer's brand tones — distinctly non-human so customers never mistake Quanta for the real human interior designer.

---

## 1. Architecture Choice: SVG + Pure CSS GPU Transforms (vs Rive / Lottie)

We intentionally implemented Quanta using a modular inline **SVG rig + pure CSS `@keyframes`** rather than Rive or Lottie:

| Metric                          | Rive (`.riv`)                    | Lottie (`lottie-web`)         | Quanta SVG + CSS Rig (Implemented)                        |
| :------------------------------ | :------------------------------- | :---------------------------- | :-------------------------------------------------------- |
| **Runtime JS / WASM Weight**    | ~200 KB – 450 KB                 | ~60 KB – 250 KB               | **0 KB external library**                                 |
| **Asset Size**                  | ~30–80 KB binary                 | ~20–60 KB JSON                | **~7.2 KB SVG+CSS (< 3 KB gzipped)**                      |
| **Idle CPU Usage (4G Android)** | Continuous WebGL/Canvas RAF tick | JS RAF SVG attribute mutation | **Near 0.0% (GPU compositor-only `transform`/`opacity`)** |
| **Audio Amplitude Sync**        | State machine input              | Custom JS frame seek          | **Direct CSS `transform: rotate(...)` prop**              |
| **Reduced-Motion Support**      | Manual pause                     | Manual fallback               | **Native CSS `@media` + `matchMedia` static poses**       |

Total asset size budget is strictly **< 100 KB** (current footprint is **~7.2 KB**, less than 8% of budget).

---

## 2. All 9 Required States

1. `idle` — Slow gentle eyelid blink (`scaleY`) every 4.5s.
2. `greeting` — Gentle right-wing wave (`-28deg` arc) + warm slight head tilt (triggered when user opens chat; never auto-speaks).
3. `listening` — Attentive `10deg` head tilt + pulsing brass concentric mic ring (`transform` & `opacity`).
4. `thinking` — Calm vertical bob (`-3px` `translate3d`).
5. `speaking` — Articulated lower beak synced to audio amplitude (`0.0–1.0`) or text streaming cadence.
6. `happy` — Crisp celebratory double hop.
7. `explaining` — Presenting wing gesture for estimates or workflow explanations.
8. `error` — Empathetic slight wing shrug and tilt.
9. `goodbye` — Slow parting wing wave.

---

## 3. Performance & Lifecycle Pausing Guarantees

Animations pause cleanly (`data-quanta-animate="false"` + `animation: none !important`) whenever ANY of these occur:

1. **Off-screen**: Tracked via `IntersectionObserver` (`threshold: 0.05`).
2. **Tab hidden**: Tracked via `document.visibilitychange`.
3. **Chat closed**: `isActive={isOpen}` pauses animations whenever drawer is collapsed.
4. **`prefers-reduced-motion`**: Monitored via `window.matchMedia("(prefers-reduced-motion: reduce)")` AND CSS `@media (prefers-reduced-motion: reduce)` — showing distinct static poses for every state with zero keyframes running.

---

## 4. Accessibility & Permanent Dismissal

- The `<QuantaCharacter />` container has `aria-hidden="true"` so screen readers treat the mascot as purely decorative.
- State transitions are announced cleanly via `<div className="sr-only" aria-live="polite" aria-atomic="true">` inside [`components/ai/chat-widget.tsx`](file:///d:/kavi-interior-designer/components/ai/chat-widget.tsx).
- Users can permanently hide Quanta via the **Hide Mascot / Show Mascot** toggle stored in `localStorage` (`kavi_quanta_avatar_dismissed`). When hidden, the character chunk is not even loaded.

---

## 5. Illustrator Handoff Deliverables

If replacing our clean geometric SVG artwork with bespoke vector illustrations, deliver a single SVG with:

- **`viewBox`**: `0 0 120 120` (scalable vector, sharp at `40x40`, `48x48`, `72x72`, `160x160` displays).
- **Required Layer Group IDs & Pivot Points**:
  - `#quanta-mic-ring-layer` (center: `60, 52`)
  - `#quanta-body-rig` (pivot: `60, 92`)
    - `#quanta-tail`
    - `#quanta-torso`
    - `#quanta-wings-group`
      - `#quanta-wing-left` (pivot: `38, 60`)
      - `#quanta-wing-right` (pivot: `82, 60`)
    - `#quanta-head-rig` (pivot: `60, 52`)
      - `#quanta-crest`
      - `#quanta-head`
      - `#quanta-eyelids` (blink pivot: `60, 38`) containing `#quanta-eye-left` and `#quanta-eye-right`
      - `#quanta-beak` containing `#quanta-beak-upper` and `#quanta-beak-lower` (jaw pivot: `60, 48`)
- **Required Brand Palette**:
  - Primary Woodcraft Sage: `#3D6B4F` (wings shade: `#2F543D`)
  - Primary Teak: `#5C3D2E`
  - Accent Brass: `#B8860B` (jaw shade: `#8C6208`)
  - Facial Ivory: `#FDFAF6`
  - Charcoal Eyes/Contrast: `#1C1917`
- **Deliverable Budget**: Final SVGO-minified vector must stay under **25 KB** to preserve our `< 100 KB` budget.

---

## 6. Welcome Greetings Flagged for Native Tamil Review

- **Tamil**: `"வணக்கம்! உங்கள் வீட்டிற்கு என்ன மாதிரியான இன்டீரியர் டிசைன் வேண்டும்? நான் குவாண்டா — உங்களுக்கு உதவுகிறேன்!"`
- **Tanglish**: `"Vanakkam! Unga veetukku or office-ku enna maadhiri interior design venum? Naan Quanta — ungalukku help panren!"`
- **English**: `"Vanakkam! What kind of interior design are you looking for? I'm Quanta, the AI assistant for Kavi Interior Designer (30 years of woodworking experience across Tamil Nadu). I can help with services, approximate budget ranges, and completed projects."`
