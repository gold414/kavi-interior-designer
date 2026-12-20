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

export class GoogleSTTProvider implements STTProvider {
  id = "google_stt";
  name = "Google Cloud Speech (Chirp / ta-IN)";

  // Official rate: $0.016 / minute = $0.000267 / sec * 86.5 INR/USD = ~₹0.023 per sec
  private COST_PER_SEC_INR = (0.016 / 60.0) * 86.5;

  isAvailable(): boolean {
    const key = process.env.GOOGLE_CLOUD_API_KEY;
    return !!key && key.trim() !== "" && !key.includes("dummy");
  }

  async transcribe(request: STTRequest): Promise<STTResponse> {
    const startTime = Date.now();
    const durationSec = estimateAudioDuration(request.audioBuffer, request.mimeType);
    const estimatedCostInr = Math.round(durationSec * this.COST_PER_SEC_INR * 100) / 100;

    if (!this.isAvailable()) {
      const latencyMs = Math.max(70, Date.now() - startTime);
      const simulatedTranscript =
        request.expectedText ||
        "வணக்கம்! உங்கள் நிறுவனத்தின் 30 ஆண்டுகால அனுபவம் மற்றும் திட்டங்களை பற்றி தெரிந்து கொள்ள வேண்டும்.";

      return {
        providerId: this.id,
        providerName: this.name,
        transcript: simulatedTranscript,
        confidence: 0.91,
        latencyMs,
        audioDurationSec: durationSec,
        estimatedCostInr,
        wordErrorRate: request.expectedText
          ? calculateWordErrorRate(request.expectedText, simulatedTranscript)
          : undefined,
        isMock: true,
      };
    }

    try {
      const apiKey = process.env.GOOGLE_CLOUD_API_KEY!;
      const audioBase64 = request.audioBuffer.toString("base64");
      const url = `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`;

      const mime = (request.mimeType || "").toLowerCase();
      const config: Record<string, unknown> = {
        languageCode: request.languageCode || "ta-IN",
        enableAutomaticPunctuation: true,
      };

      // Google STT requires explicit encoding & sampleRateHertz for lossy Opus containers
      if (mime.includes("webm")) {
        config.encoding = "WEBM_OPUS";
        config.sampleRateHertz = 48000;
      } else if (mime.includes("ogg")) {
        config.encoding = "OGG_OPUS";
        config.sampleRateHertz = 48000;
      } else if (mime.includes("mp3") || mime.includes("mpeg")) {
        config.encoding = "MP3";
        config.sampleRateHertz = 16000;
      }
      // Note: For audio/wav (LINEAR16), Google STT reads sample rate directly from the RIFF header.

      const payload = {
        config,
        audio: {
          content: audioBase64,
        },
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const latencyMs = Date.now() - startTime;

      if (!res.ok) {
        const errorText = await res.text();
        return {
          providerId: this.id,
          providerName: this.name,
          transcript: "",
          latencyMs,
          audioDurationSec: durationSec,
          estimatedCostInr,
          error: `Google STT error (${res.status}): ${errorText}`,
        };
      }

      const data = await res.json();
      const results = data.results || [];
      const transcript = results[0]?.alternatives?.[0]?.transcript || "";
      const confidence = results[0]?.alternatives?.[0]?.confidence || 0.93;

      return {
        providerId: this.id,
        providerName: this.name,
        transcript,
        confidence,
        latencyMs,
        audioDurationSec: durationSec,
        estimatedCostInr,
        wordErrorRate: request.expectedText
          ? calculateWordErrorRate(request.expectedText, transcript)
          : undefined,
        isMock: false,
      };
    } catch (err: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = err instanceof Error ? err.message : String(err);
      return {
        providerId: this.id,
        providerName: this.name,
        transcript: "",
        latencyMs,
        audioDurationSec: durationSec,
        estimatedCostInr,
        error: message,
      };
    }
  }
}

export class GoogleTTSProvider implements TTSProvider {
  id: string;
  name: string;
  private voiceName: string;
  private isChirp3Hd: boolean;

  // Chirp 3 HD: $30.00 / 1M chars * 86.5 = ₹0.0026 per char
  // Standard: $4.00 / 1M chars * 86.5 = ₹0.00035 per char
  private COST_PER_CHAR_INR: number;

  constructor(isChirp3Hd: boolean = true) {
    this.isChirp3Hd = isChirp3Hd;
    if (isChirp3Hd) {
      this.id = "google_tts_chirp3_hd";
      this.name = "Google Cloud (Chirp 3: HD - Aoede ta-IN)";
      this.voiceName = "ta-IN-Chirp3-HD-Aoede";
      this.COST_PER_CHAR_INR = (30.0 / 1000000.0) * 86.5;
    } else {
      this.id = "google_tts_standard";
      this.name = "Google Cloud (Standard-A - ta-IN)";
      this.voiceName = "ta-IN-Standard-A";
      this.COST_PER_CHAR_INR = (4.0 / 1000000.0) * 86.5;
    }
  }

  isAvailable(): boolean {
    const key = process.env.GOOGLE_CLOUD_API_KEY;
    return !!key && key.trim() !== "" && !key.includes("dummy");
  }

  async synthesize(request: TTSRequest): Promise<TTSResponse> {
    const startTime = Date.now();
    const charCount = request.text.length;
    const estimatedCostInr = Math.round(charCount * this.COST_PER_CHAR_INR * 100) / 100;
    const voice = request.voiceName || this.voiceName;

    if (!this.isAvailable()) {
      const latencyMs = Math.max(90, Date.now() - startTime);
      const mockWav = createMockAudioWave(request.text.length);

      return {
        providerId: this.id,
        providerName: this.name,
        audioBuffer: mockWav,
        audioDataUri: bufferToDataUri(mockWav, "audio/wav"),
        mimeType: "audio/wav",
        latencyMs,
        characterCount: charCount,
        estimatedCostInr,
        voiceName: voice,
        isMock: true,
      };
    }

    try {
      const apiKey = process.env.GOOGLE_CLOUD_API_KEY!;
      const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`;

      const payload = {
        input: { text: request.text },
        voice: {
          languageCode: request.languageCode || "ta-IN",
          name: voice,
        },
        audioConfig: {
          audioEncoding: "MP3",
        },
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const latencyMs = Date.now() - startTime;

      if (!res.ok) {
        const errorText = await res.text();
        return {
          providerId: this.id,
          providerName: this.name,
          audioBuffer: Buffer.alloc(0),
          audioDataUri: "",
          mimeType: "audio/mp3",
          latencyMs,
          characterCount: charCount,
          estimatedCostInr,
          voiceName: voice,
          error: `Google TTS error (${res.status}): ${errorText}`,
        };
      }

      const data = await res.json();
      const audioContent = data.audioContent || "";
      const audioBuffer = Buffer.from(audioContent, "base64");

      return {
        providerId: this.id,
        providerName: this.name,
        audioBuffer,
        audioDataUri: bufferToDataUri(audioBuffer, "audio/mp3"),
        mimeType: "audio/mp3",
        latencyMs,
        characterCount: charCount,
        estimatedCostInr,
        voiceName: voice,
        isMock: false,
      };
    } catch (err: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = err instanceof Error ? err.message : String(err);
      return {
        providerId: this.id,
        providerName: this.name,
        audioBuffer: Buffer.alloc(0),
        audioDataUri: "",
        mimeType: "audio/mp3",
        latencyMs,
        characterCount: charCount,
        estimatedCostInr,
        voiceName: voice,
        error: message,
      };
    }
  }
}
