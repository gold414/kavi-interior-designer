import {
  STTProvider,
  STTRequest,
  STTResponse,
  TTSProvider,
  TTSRequest,
  TTSResponse,
} from "../types";
import { bufferToDataUri, calculateWordErrorRate, estimateAudioDuration } from "../utils";

export class AzureSTTProvider implements STTProvider {
  id = "azure_stt";
  name = "Azure AI Speech (ta-IN)";

  // Official rate: $1.00 / hour = $0.000277 / sec * 86.5 INR/USD = ~₹0.024 per sec
  private COST_PER_SEC_INR = (1.0 / 3600.0) * 86.5;

  isAvailable(): boolean {
    const key = process.env.AZURE_SPEECH_KEY;
    return !!key && key.trim() !== "" && !key.includes("dummy");
  }

  async transcribe(request: STTRequest): Promise<STTResponse> {
    const startTime = Date.now();
    const durationSec = estimateAudioDuration(request.audioBuffer, request.mimeType);
    const estimatedCostInr = Math.round(durationSec * this.COST_PER_SEC_INR * 100) / 100;

    if (!this.isAvailable()) {
      const latencyMs = Math.max(60, Date.now() - startTime);
      const simulatedTranscript =
        request.expectedText || "வணக்கம்! கவி இன்டீரியர் டிசைனரின் திட்டங்களை பார்க்க விரும்புகிறேன்.";

      return {
        providerId: this.id,
        providerName: this.name,
        transcript: simulatedTranscript,
        confidence: 0.92,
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
      const region = process.env.AZURE_SPEECH_REGION || "centralindia";
      const apiKey = process.env.AZURE_SPEECH_KEY!;
      const language = request.languageCode || "ta-IN";
      const mime = (request.mimeType || "").toLowerCase();

      let contentType = "audio/wav; codecs=audio/pcm; samplerate=16000";
      if (mime.includes("ogg")) {
        contentType = "audio/ogg; codecs=opus";
      } else if (mime.includes("webm")) {
        return {
          providerId: this.id,
          providerName: this.name,
          transcript: "",
          latencyMs: Date.now() - startTime,
          audioDurationSec: durationSec,
          estimatedCostInr,
          error:
            "Azure Short Audio REST API supports WAV (PCM 16kHz) or OGG (Opus) only, not audio/webm. Please use the Voice Lab recorder (auto-converts to WAV) or upload a .wav/.ogg file.",
        };
      }

      const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${language}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": apiKey,
          "Content-Type": contentType,
          Accept: "application/json",
        },
        body: new Uint8Array(request.audioBuffer),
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
          error: `Azure STT error (${res.status}): ${errorText}`,
        };
      }

      const data = await res.json();
      const transcript = data.DisplayText || data.RecognitionStatus || "";

      return {
        providerId: this.id,
        providerName: this.name,
        transcript,
        confidence: 0.95,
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

export class AzureTTSProvider implements TTSProvider {
  id: string;
  name: string;
  private defaultVoice: string;

  // Official rate: $15.00 / 1M chars * 86.5 INR/USD = ₹0.0013 per char
  private COST_PER_CHAR_INR = (15.0 / 1000000.0) * 86.5;

  constructor(voiceName: "ta-IN-PallaviNeural" | "ta-IN-ValluvarNeural" = "ta-IN-PallaviNeural") {
    this.defaultVoice = voiceName;
    this.id = `azure_tts_${voiceName.replace(/[^a-zA-Z0-9]/g, "_")}`;
    this.name = voiceName.includes("Pallavi")
      ? "Azure Neural (Pallavi - Female)"
      : "Azure Neural (Valluvar - Male)";
  }

  isAvailable(): boolean {
    const key = process.env.AZURE_SPEECH_KEY;
    return !!key && key.trim() !== "" && !key.includes("dummy");
  }

  async synthesize(request: TTSRequest): Promise<TTSResponse> {
    const startTime = Date.now();
    const charCount = request.text.length;
    const estimatedCostInr = Math.round(charCount * this.COST_PER_CHAR_INR * 100) / 100;
    const voice = request.voiceName || this.defaultVoice;

    if (!this.isAvailable()) {
      // Offline mock audio generator for testing and lab visualization
      const latencyMs = Math.max(80, Date.now() - startTime);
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
      const region = process.env.AZURE_SPEECH_REGION || "centralindia";
      const apiKey = process.env.AZURE_SPEECH_KEY!;
      const ssml = `<speak version='1.0' xml:lang='ta-IN'><voice xml:lang='ta-IN' name='${voice}'>${escapeXml(request.text)}</voice></speak>`;

      const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": apiKey,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3",
        },
        body: ssml,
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
          error: `Azure TTS error (${res.status}): ${errorText}`,
        };
      }

      const arrayBuffer = await res.arrayBuffer();
      const audioBuffer = Buffer.from(arrayBuffer);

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

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}

/**
 * Creates a valid playable WAV audio buffer for offline mock testing (44 bytes RIFF header + short PCM tone)
 */
export function createMockAudioWave(textLen: number = 20): Buffer {
  const sampleRate = 8000;
  // duration proportional to text length (~0.05s per character, min 0.8s, max 4s)
  const durationSec = Math.min(4.0, Math.max(0.8, textLen * 0.05));
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2; // 16-bit mono

  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);

  // fmt subchunk
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // subchunk1 size
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample

  // data subchunk
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Generate a gentle sine tone (440Hz A4) with fast decay
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const amplitude = 3000 * Math.exp(-t * 1.5);
    const sample = Math.floor(amplitude * Math.sin(2 * Math.PI * 440 * t));
    buffer.writeInt16LE(sample, 44 + i * 2);
  }

  return buffer;
}
