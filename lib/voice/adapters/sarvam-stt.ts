import { STTProvider, STTRequest, STTResponse } from "../types";
import { calculateWordErrorRate, estimateAudioDuration } from "../utils";

export class SarvamSTTProvider implements STTProvider {
  id = "sarvam";
  name = "Sarvam AI (saaras:v4)";

  // Official rate: ₹30.00 / hour = ₹0.00833 per second
  private COST_PER_SEC_INR = 30.0 / 3600.0;

  isAvailable(): boolean {
    const key = process.env.SARVAM_API_KEY;
    return !!key && key.trim() !== "" && !key.includes("dummy");
  }

  async transcribe(request: STTRequest): Promise<STTResponse> {
    const startTime = Date.now();
    const durationSec = estimateAudioDuration(request.audioBuffer, request.mimeType);
    const estimatedCostInr = Math.round(durationSec * this.COST_PER_SEC_INR * 100) / 100;

    if (!this.isAvailable()) {
      // Fallback response when key is not configured
      const latencyMs = Math.max(50, Date.now() - startTime);
      const simulatedTranscript =
        request.expectedText || "வணக்கம்! எனக்கு மாடுலர் கிச்சன் உத்தேச பட்ஜெட் தேவைப்படுகிறது.";

      return {
        providerId: this.id,
        providerName: this.name,
        transcript: simulatedTranscript,
        confidence: 0.94,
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
      const apiKey = process.env.SARVAM_API_KEY!;
      const formData = new FormData();
      const mime = (request.mimeType || "audio/wav").toLowerCase();
      const ext = mime.includes("wav")
        ? "wav"
        : mime.includes("ogg")
          ? "ogg"
          : mime.includes("mp3") || mime.includes("mpeg")
            ? "mp3"
            : "webm";

      const blob = new Blob([new Uint8Array(request.audioBuffer)], {
        type: request.mimeType || "audio/wav",
      });
      formData.append("file", blob, `audio.${ext}`);
      formData.append("model", "saaras:v4");
      formData.append("language_code", request.languageCode || "ta-IN");

      const res = await fetch("https://api.sarvam.ai/speech-to-text", {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: formData,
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
          error: `Sarvam API error (${res.status}): ${errorText}`,
        };
      }

      const data = await res.json();
      const transcript = data.transcript || "";

      return {
        providerId: this.id,
        providerName: this.name,
        transcript,
        confidence: data.confidence || 0.95,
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
