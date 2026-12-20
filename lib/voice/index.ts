import {
  STTBakeoffComparison,
  STTProvider,
  STTRequest,
  STTResponse,
  TTSBakeoffComparison,
  TTSProvider,
  TTSRequest,
  TTSResponse,
} from "./types";
import { SarvamSTTProvider } from "./adapters/sarvam-stt";
import { AzureSTTProvider, AzureTTSProvider } from "./adapters/azure-voice";
import { GoogleSTTProvider, GoogleTTSProvider } from "./adapters/google-voice";
import { estimateAudioDuration } from "./utils";

export * from "./types";
export * from "./utils";
export { MockSTTProvider, MockTTSProvider } from "./adapters/mock-voice";

/**
 * Returns all candidate Speech-to-Text providers for the bake-off
 */
export function getCandidateSTTProviders(): STTProvider[] {
  return [new SarvamSTTProvider(), new AzureSTTProvider(), new GoogleSTTProvider()];
}

/**
 * Returns all candidate Text-to-Speech providers for the bake-off
 */
export function getCandidateTTSProviders(): TTSProvider[] {
  return [
    new AzureTTSProvider("ta-IN-PallaviNeural"),
    new AzureTTSProvider("ta-IN-ValluvarNeural"),
    new GoogleTTSProvider(true), // Chirp 3 HD
    new GoogleTTSProvider(false), // Standard
  ];
}

/**
 * Runs a side-by-side STT bake-off across all candidate providers
 */
export async function runSTTBakeoff(
  audioBuffer: Buffer,
  mimeType: string,
  expectedText?: string
): Promise<STTBakeoffComparison> {
  const durationSec = estimateAudioDuration(audioBuffer, mimeType);
  const providers = getCandidateSTTProviders();

  const req: STTRequest = {
    audioBuffer,
    mimeType,
    languageCode: "ta-IN",
    expectedText,
  };

  const results = await Promise.all(
    providers.map(async (p): Promise<STTResponse> => {
      try {
        return await p.transcribe(req);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          providerId: p.id,
          providerName: p.name,
          transcript: "",
          latencyMs: 0,
          audioDurationSec: durationSec,
          estimatedCostInr: 0,
          error: message,
        };
      }
    })
  );

  return {
    audioDurationSec: durationSec,
    expectedText,
    results,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Runs a side-by-side TTS bake-off across all candidate providers
 */
export async function runTTSBakeoff(text: string): Promise<TTSBakeoffComparison> {
  const cleanText = text.trim();
  const providers = getCandidateTTSProviders();

  const req: TTSRequest = {
    text: cleanText,
    languageCode: "ta-IN",
  };

  const results = await Promise.all(
    providers.map(async (p): Promise<TTSResponse> => {
      try {
        return await p.synthesize(req);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          providerId: p.id,
          providerName: p.name,
          audioBuffer: Buffer.alloc(0),
          audioDataUri: "",
          mimeType: "audio/mp3",
          latencyMs: 0,
          characterCount: cleanText.length,
          estimatedCostInr: 0,
          voiceName: p.id,
          error: message,
        };
      }
    })
  );

  return {
    inputText: cleanText,
    characterCount: cleanText.length,
    results,
    timestamp: new Date().toISOString(),
  };
}
