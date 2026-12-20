import {
  STTProvider,
  STTRequest,
  STTResponse,
  TTSProvider,
  TTSRequest,
  TTSResponse,
} from "../types";
import { bufferToDataUri, calculateWordErrorRate, estimateAudioDuration } from "../utils";
import { createMockAudioWave } from "./azure-voice";

export class MockSTTProvider implements STTProvider {
  id = "mock_stt";
  name = "Mock Tamil STT (Offline Evaluator)";

  isAvailable(): boolean {
    return true;
  }

  async transcribe(request: STTRequest): Promise<STTResponse> {
    const startTime = Date.now();
    const durationSec = estimateAudioDuration(request.audioBuffer, request.mimeType);

    // Minor simulated latency (50-100ms)
    await new Promise((r) => setTimeout(r, 60));
    const latencyMs = Date.now() - startTime;

    const transcript =
      request.expectedText ||
      "வணக்கம்! எனக்கு 10 அடிக்கு 12 அடி மாடுலர் கிச்சன் விலை தெரிந்து கொள்ள வேண்டும்.";

    return {
      providerId: this.id,
      providerName: this.name,
      transcript,
      confidence: 0.98,
      latencyMs,
      audioDurationSec: durationSec,
      estimatedCostInr: 0,
      wordErrorRate: request.expectedText
        ? calculateWordErrorRate(request.expectedText, transcript)
        : 0,
      isMock: true,
    };
  }
}

export class MockTTSProvider implements TTSProvider {
  id = "mock_tts";
  name = "Mock Tamil TTS (Offline Tone Synthesizer)";

  isAvailable(): boolean {
    return true;
  }

  async synthesize(request: TTSRequest): Promise<TTSResponse> {
    const startTime = Date.now();
    await new Promise((r) => setTimeout(r, 80));
    const latencyMs = Date.now() - startTime;

    const mockWav = createMockAudioWave(request.text.length);

    return {
      providerId: this.id,
      providerName: this.name,
      audioBuffer: mockWav,
      audioDataUri: bufferToDataUri(mockWav, "audio/wav"),
      mimeType: "audio/wav",
      latencyMs,
      characterCount: request.text.length,
      estimatedCostInr: 0,
      voiceName: request.voiceName || "mock-ta-voice",
      isMock: true,
    };
  }
}
