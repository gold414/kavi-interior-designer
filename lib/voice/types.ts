/**
 * Voice provider interfaces and types for Tamil Speech-to-Text (STT) and Text-to-Speech (TTS).
 */

export interface STTRequest {
  /** Raw binary audio buffer (WAV, WebM, MP3, OGG) */
  audioBuffer: Buffer;
  /** MIME type of the recorded audio (e.g. 'audio/webm;codecs=opus', 'audio/wav') */
  mimeType: string;
  /** Language locale, default: 'ta-IN' */
  languageCode?: string;
  /** Optional reference ground-truth text for computing Word Error Rate in the lab */
  expectedText?: string;
}

export interface STTResponse {
  providerId: string;
  providerName: string;
  transcript: string;
  confidence?: number;
  latencyMs: number;
  audioDurationSec: number;
  estimatedCostInr: number;
  wordErrorRate?: number;
  isMock?: boolean;
  error?: string;
}

export interface STTProvider {
  id: string;
  name: string;
  isAvailable(): boolean;
  transcribe(request: STTRequest): Promise<STTResponse>;
}

export interface TTSRequest {
  text: string;
  languageCode?: string;
  voiceGender?: "male" | "female";
  voiceName?: string;
  speed?: number;
}

export interface TTSResponse {
  providerId: string;
  providerName: string;
  audioBuffer: Buffer;
  /** Base64 Data URI suitable for direct browser `<audio src="...">` playback */
  audioDataUri: string;
  mimeType: string;
  latencyMs: number;
  characterCount: number;
  estimatedCostInr: number;
  voiceName: string;
  isMock?: boolean;
  error?: string;
}

export interface TTSProvider {
  id: string;
  name: string;
  isAvailable(): boolean;
  synthesize(request: TTSRequest): Promise<TTSResponse>;
}

export interface STTBakeoffComparison {
  audioDurationSec: number;
  expectedText?: string;
  results: STTResponse[];
  timestamp: string;
}

export interface TTSBakeoffComparison {
  inputText: string;
  characterCount: number;
  results: TTSResponse[];
  timestamp: string;
}

export interface TestSentenceItem {
  id: number;
  category:
    | "pure_tamil"
    | "tanglish"
    | "english_terms"
    | "numbers_dimensions"
    | "cities"
    | "noisy_background";
  categoryLabelEn: string;
  categoryLabelTa: string;
  textEn: string;
  textTa: string;
  notes: string;
}
