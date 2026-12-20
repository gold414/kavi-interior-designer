# Optional AI Room Concept Image-Editing Pilot — API Research & Evaluation

**Feature Flag**: `ENABLE_PHOTO_CONCEPT_PILOT` (Default: **`false` / OFF**)  
**Evaluation Date**: November 2026  
**Decision**: **Hold OFF by default.** Deliver visual room observations + colour palette hex swatches + material suggestions first; keep AI concept image-editing behind an off-by-default flag due to API churn, cost per image, and spatial hallucination risks before physical site measurement.

---

## 1. Evidence-Backed Research on Current Image-Editing APIs (Verified Nov 2026)

### A. OpenAI Image Editing (`gpt-image-1` Retired & `GPT-Image-2.5/2.6`)

- **Deprecation Evidence**: OpenAI officially **shut down `gpt-image-1` on October 23, 2026** (and sunsetted 1.5/Mini variants on December 1, 2026), migrating developers to `GPT-Image-2.5/2.6`.
- **Pricing Structure (Token-Based)**:
  - Text Input: $5.00 / 1M tokens
  - Reference/Edit Image Input: $10.00 / 1M tokens
  - Image Output: $40.00 / 1M tokens
  - **Effective Cost per Edit**:
    - 1024&times;1024 Low Quality: **~$0.011** (~₹0.95)
    - 1024&times;1024 Medium Quality: **~$0.042** (~₹3.60)
    - 1024&times;1536 / 1536&times;1024 High Quality: **~$0.25** (~₹21.60) + image input tokens.
- **Limitations for Tamil Nadu Interior Craftsmanship**:
  - Multi-turn edits scale input context cost rapidly.
  - Can alter window placement, ceiling beam height, or electrical point locations, misleading homeowners into assuming cabinetry layouts are structurally feasible prior to physical site visits.

### B. Google Cloud / Gemini Native Image Editing (Phased out Standalone `imagen-3.0`)

- **Platform Status**: Standalone `imagen-3.0` / `imagen-4.0` endpoints on the Gemini API have transitioned to native multimodal Gemini image-generation models.
- **Pricing Structure**:
  - Token-based + resolution-tiered outputs (1K / 2K / 4K), with **50% cost reduction** via Batch API (unsuitable for interactive 15s wait UX).
  - Requires **Paid Tier** billing for customer data privacy (Free Tier allows model training retention).
- **Limitations**:
  - Lighter low-latency Flash models are less faithful to strict architectural perspective preservation; higher Pro tiers increase latency and per-image cost.

---

## 2. Recommendation for Kavi Interior Designer

Because Kavi Interior Designer's **biggest business problem** is converting enquiries into real physical-measurement work orders — and because Tamil Nadu interiors rely heavily on exact carpentry measurements (`sq.ft`, beam clearances, dampness checks) — photorealistic AI image generation carries high risk of:

1. Setting unrealistic price/spatial expectations before measurement.
2. Increasing API bills (~₹4–₹25 per user visit) without guaranteeing qualified leads.

Therefore, **Step 1 (Always On)** uses Vision analysis + **3 grounded style directions with hex colour swatches, materials, lighting suggestions, and clear measurement notices**.

---

## 3. Guardrails Ready If Pilot Flag Is Enabled (`ENABLE_PHOTO_CONCEPT_PILOT=true`)

If Kavi wishes to test whether concept image edits lift conversion rates:

1. **Mandatory Watermark**: Every generated image overlays visible badge & burnt-in text: `"AI concept only, not a design approval"`.
2. **Strict Daily Cap**: Maximum `25` concept renders/day globally and `1` concept render/session (`lib/photo-ideas/pilot.ts`) to bound billing exposure.
3. **50/50 A/B Measurement**: Compare enquiry submission rate (`source = "ai_photo"`) between Cohort A (Observations + Colour Swatches only) vs Cohort B (Observations + Watermarked Concept Render) via `lib/analytics.ts`.
4. **Sunset Rule**: If Cohort B does not lift qualified enquiry conversion by &ge;15% net of API cost over 14 days, keep the pilot permanently disabled (`false`).
