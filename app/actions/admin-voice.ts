"use server";

import { requireAuth } from "@/lib/auth/permissions";
import {
  runSTTBakeoff,
  runTTSBakeoff,
  getCandidateSTTProviders,
  getCandidateTTSProviders,
} from "@/lib/voice";

/**
 * Returns the availability status of all candidate providers based on env vars
 */
export async function getVoiceProvidersStatusAction() {
  await requireAuth(["owner"]);

  const sttCandidates = getCandidateSTTProviders().map((p) => ({
    id: p.id,
    name: p.name,
    isAvailable: p.isAvailable(),
  }));

  const ttsCandidates = getCandidateTTSProviders().map((p) => ({
    id: p.id,
    name: p.name,
    isAvailable: p.isAvailable(),
  }));

  return {
    success: true,
    sttCandidates,
    ttsCandidates,
  };
}

/**
 * Executes a side-by-side STT bake-off across all candidate providers
 */
export async function runSttBakeoffAction(formData: FormData) {
  await requireAuth(["owner"]);

  const file = formData.get("audio") as File | null;
  const mimeType = (formData.get("mimeType") as string) || "audio/webm";
  const expectedText = (formData.get("expectedText") as string) || undefined;

  if (!file) {
    return { success: false, error: "No audio file provided." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const audioBuffer = Buffer.from(arrayBuffer);

  const comparison = await runSTTBakeoff(audioBuffer, mimeType, expectedText);

  return {
    success: true,
    comparison,
  };
}

/**
 * Executes a side-by-side TTS bake-off across all candidate providers
 */
export async function runTtsBakeoffAction(text: string) {
  await requireAuth(["owner"]);

  const cleanText = (text || "").trim();
  if (!cleanText) {
    return { success: false, error: "Please enter text to synthesize." };
  }

  const comparison = await runTTSBakeoff(cleanText);

  return {
    success: true,
    comparison,
  };
}
