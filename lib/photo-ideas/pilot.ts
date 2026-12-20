/**
 * Optional Pilot Guard for AI Concept Image Generation.
 * Strictly OFF by default (ENABLE_PHOTO_CONCEPT_PILOT=true required to enable).
 */

export const CONCEPT_PILOT_WATERMARK = "AI concept only, not a design approval";
export const DAILY_CONCEPT_IMAGE_CAP = 25;

declare global {
  var __kaviConceptPilotState:
    | {
        dateKey: string;
        generatedCount: number;
        cohortAViews: number;
        cohortAEnquiries: number;
        cohortBViews: number;
        cohortBEnquiries: number;
      }
    | undefined;
}

function getPilotState() {
  const today = new Date().toISOString().slice(0, 10);
  if (!globalThis.__kaviConceptPilotState || globalThis.__kaviConceptPilotState.dateKey !== today) {
    globalThis.__kaviConceptPilotState = {
      dateKey: today,
      generatedCount: 0,
      cohortAViews: 0,
      cohortAEnquiries: 0,
      cohortBViews: 0,
      cohortBEnquiries: 0,
    };
  }
  return globalThis.__kaviConceptPilotState;
}

export function isConceptPilotEnabled(): boolean {
  return process.env.ENABLE_PHOTO_CONCEPT_PILOT === "true";
}

export function canRenderPilotConcept(): { allowed: boolean; remaining: number; reason?: string } {
  if (!isConceptPilotEnabled()) {
    return { allowed: false, remaining: 0, reason: "Pilot flag is disabled (off by default)." };
  }
  const state = getPilotState();
  if (state.generatedCount >= DAILY_CONCEPT_IMAGE_CAP) {
    return { allowed: false, remaining: 0, reason: "Daily concept cap reached." };
  }
  return { allowed: true, remaining: DAILY_CONCEPT_IMAGE_CAP - state.generatedCount };
}

export function recordPilotAbMetric(cohort: "A" | "B", event: "view" | "enquiry"): void {
  const state = getPilotState();
  if (cohort === "A") {
    if (event === "view") state.cohortAViews++;
    else state.cohortAEnquiries++;
  } else {
    if (event === "view") state.cohortBViews++;
    else state.cohortBEnquiries++;
  }
}

export function getPilotAbStats() {
  return { ...getPilotState(), enabled: isConceptPilotEnabled() };
}
