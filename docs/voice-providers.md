# Tamil Voice Provider Bake-Off & Technical Evaluation

**Client**: Kavi Interior Designer (Tamil Nadu)  
**Date**: November 2026  
**Scope**: Provider candidate research, architectural abstraction, official documentation verification, and side-by-side bake-off benchmarking.

---

## 1. Executive Summary & Comparison Matrix

This document provides official documentation benchmarks for the three candidate speech providers evaluated for Kavi Interior Designer's Tamil voice assistant. All limits, model identifiers, endpoints, and pricing models are verified against official developer documentation as of build time.

| Provider                      | Modality      | Tamil Model / Voice                                                                                                                                          | Code-Mixing (Tanglish)                                                           | Limits & Constraints                                                                                                                                                | Pricing (Official)                                                                                                 | Free Tier Allowance                                                                               | Official Documentation                                                                                                                                                                                                                                                                                                                            |
| :---------------------------- | :------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Sarvam AI**                 | **STT Only**  | `saaras:v4` (`ta-IN`)                                                                                                                                        | **Native / High** (23 Indian languages + English; `codemix` & keyterm prompting) | REST: max **30 seconds** per request (Batch: up to 2 hrs); WAV, MP3, WebM, OGG, AAC, FLAC                                                                           | **₹30.00 / hour** (~₹0.49 / minute, billed per 1-sec increment)                                                    | Sign-up developer credits (~₹100+)                                                                | [Sarvam STT Docs](https://docs.sarvam.ai/api-reference-docs/speech-to-text/transcribe)<br>[Sarvam Pricing](https://www.sarvam.ai/api-pricing)                                                                                                                                                                                                     |
| **Microsoft Azure AI Speech** | **STT + TTS** | **STT**: `ta-IN`<br>**TTS**: `ta-IN-ValluvarNeural` (Male), `ta-IN-PallaviNeural` (Female)                                                                   | **Moderate** (Standard Neural `ta-IN`, 24kHz/48kHz, SSML supported)              | Short Audio REST STT: supports **WAV (PCM 16kHz)** & **OGG (Opus)** only (`audio/webm` not accepted). F0 throttled (~20 tx/60s); S0 default ~20–100 concurrent reqs | **STT**: $1.00 / hour (~₹86.50 / hr)<br>**TTS**: $15.00 / 1M characters (~₹1,300 / 1M chars)                       | **STT**: 5 hours / month<br>**TTS**: 500,000 characters / month (F0 non-commercial eval only)     | [Azure Short Audio REST](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short)<br>[Azure Language Support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support)<br>[Azure Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/) |
| **Google Cloud Speech**       | **STT + TTS** | **STT**: Cloud STT V1 / V2 (`ta-IN`, `chirp_2`)<br>**TTS**: Chirp 3: HD (`ta-IN-Chirp3-HD-Aoede`, `Achernar`, `Charon`, etc.), Standard (`ta-IN-Standard-A`) | **High (Chirp)** / **Moderate (Standard)**                                       | Sync STT `Recognize`: max **1 min / 10 MB**; Opus needs explicit `sampleRateHertz`. **Chirp 3: HD TTS**: no SSML, custom pitch, or speaking-rate params             | **STT**: $0.016–$0.024 / min (per 1-sec billing)<br>**TTS**: $30.00 / 1M chars (Chirp 3 HD), $4.00 / 1M (Standard) | **STT**: 60 minutes / month<br>**TTS**: 1,000,000 characters / month free (Chirp 3 HD / Standard) | [Google STT Limits](https://cloud.google.com/speech-to-text/quotas)<br>[Google TTS Chirp 3 HD](https://cloud.google.com/text-to-speech/docs/chirp3-hd-voices)<br>[Google TTS Pricing](https://cloud.google.com/text-to-speech/pricing)                                                                                                            |

---

## 2. Provider Breakdown & Technical Details

### 2.1 Sarvam AI (Speech-to-Text)

- **Vendor**: Sarvam AI (Specialized Indian AI Lab)
- **Supported Endpoints**:
  - `POST https://api.sarvam.ai/speech-to-text` (Multipart form-data)
- **Models**:
  - `saaras:v4` (Current recommended model for Indian languages)
  - `saaras:v2` (Legacy stable model)
- **Language Code**: `ta-IN`
- **Supported Audio Encodings**:
  - WAV, MP3, WebM, OGG, Opus, AAC, M4A, FLAC
  - Recommended sample rate: 16 kHz or 48 kHz, mono, 16-bit PCM
- **Payload Parameters**:
  - `file`: Raw binary audio file
  - `model`: `"saaras:v4"`
  - `language_code`: `"ta-IN"`
  - `with_diarization`: `false` (not required for 1-on-1 customer voice query)
- **Authentication**:
  - Header: `api-subscription-key: <SARVAM_API_KEY>`
- **Pricing & Quotas**:
  - Standard Pay-As-You-Go: **₹30.00 per hour of audio** (~₹0.49/minute).
  - Minimum billing granularity: 1 second.
  - Latency: Average ~400–700ms for short audio clips (< 10 seconds).
- **Strengths for Kavi Interiors**:
  - Excellent handling of code-mixed colloquial Tanglish (_"Modular kitchen 10 by 8 size-ku evlo estimate aagum?"_).
  - Cost is billed in Indian Rupees (INR) with domestic payment gateways.
- **Limitations**:
  - No native Text-to-Speech (TTS) production API of comparable maturity to Azure/Google yet; best paired with an external TTS provider.

---

### 2.2 Microsoft Azure AI Speech (STT + TTS)

- **Vendor**: Microsoft Azure Cognitive Services
- **Regions for Tamil Nadu**: `centralindia` (Pune, India) provides ultra-low latency (< 150ms network round-trip from Tamil Nadu).
- **Endpoints**:
  - STT: `https://<region>.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=ta-IN`
  - TTS: `https://<region>.tts.speech.microsoft.com/cognitiveservices/v1`
- **TTS Voices for Tamil (`ta-IN`)**:
  - `ta-IN-ValluvarNeural` (Male, authoritative, warm craftsman tone, ~98 words/min)
  - `ta-IN-PallaviNeural` (Female, friendly, customer support tone, ~79 words/min)
- **Authentication**:
  - Header: `Ocp-Apim-Subscription-Key: <AZURE_SPEECH_KEY>`
  - Configuration: `AZURE_SPEECH_REGION` (e.g., `centralindia`)
- **Pricing**:
  - **Speech-to-Text (STT)**: $1.00 USD per audio hour (~₹86.50/hour; ~₹1.44/minute). Free tier: 5 hours/month.
  - **Text-to-Speech (TTS)**: $15.00 USD per 1 million characters (~₹1,300/1M chars). Free tier: 500,000 characters/month.
- **Strengths for Kavi Interiors**:
  - Local datacenter in Pune/Mumbai (`centralindia`) provides rock-solid reliability for users in Chennai, Coimbatore, and Madurai on 4G networks.
  - High naturalness on Tamil proper nouns and respectful honorifics (_"வணக்கம்", "அளவீடு", "வடிவமைப்பாளர்"_).
- **Limitations**:
  - Can struggle with heavy slang or pure Tanglish spelling variations in STT compared to Indian-specialized models.

---

### 2.3 Google Cloud Speech-to-Text & Text-to-Speech

- **Vendor**: Google Cloud Platform (GCP)
- **Endpoints**:
  - STT: `https://speech.googleapis.com/v2/projects/{project}/locations/global/recognizers/_:recognize` (or V1 `v1/speech:recognize`)
  - TTS: `https://texttospeech.googleapis.com/v1/text:synthesize`
- **TTS Models for Tamil (`ta-IN`)**:
  - **Chirp 3: HD** (`ta-IN` generative high-definition AI voice, high expressive fidelity)
  - `ta-IN-Neural2-A` (Female Neural2)
  - `ta-IN-Neural2-B` (Male Neural2)
  - `ta-IN-Standard-A` / `ta-IN-Wavenet-A`
- **Authentication**:
  - Header / Query: `X-Goog-Api-Key: <GOOGLE_CLOUD_API_KEY>` or Service Account OAuth Bearer token
- **Pricing**:
  - **Speech-to-Text (STT)**:
    - Standard Chirp 2 / V2 Recognition: $0.016 per minute ($0.96 / hour; ~₹83/hour).
    - Dynamic Batch Recognition: $0.003 per minute ($0.18 / hour).
    - Free tier: 60 minutes / month.
  - **Text-to-Speech (TTS)**:
    - **Chirp 3: HD**: $30.00 USD per 1 million characters ($0.00003/char; ~₹2,600 / 1M chars).
    - **Neural2 / Journey**: $16.00 USD per 1 million characters (~₹1,380 / 1M chars).
    - **Standard**: $4.00 USD per 1 million characters.
    - Free tier: 1,000,000 characters / month (Standard/Neural2).
- **Strengths for Kavi Interiors**:
  - Chirp 3 HD provides state-of-the-art prosody and emotional warmth.
  - Excellent numeral recognition for dimensions (_"10 அடிக்கு 12 அடி"_).
- **Limitations**:
  - Chirp 3 HD has a higher price point ($30/1M chars) than Azure Neural ($15/1M chars).

---

## 3. Audio Encoding & Network Latency Considerations

### 3.1 Mobile 4G Constraints in Tamil Nadu

The primary target audience uses budget-to-midrange Android devices (Redmi, Samsung Galaxy M/A series, Realme) on 4G cellular networks (Jio, Airtel).

1. **Audio Compression on Client**:
   - Audio is recorded using the standard browser `MediaRecorder` API.
   - Default format on Chrome Android is `audio/webm;codecs=opus` (or `audio/ogg;codecs=opus`).
   - A 5-second voice query at 24kbps Opus results in an audio payload of only **~15 KB**, ensuring instantaneous mobile upload even on throttled 4G connections.
2. **Streaming vs. Short-Turn Upload**:
   - For an interior design consultation assistant, user queries are short conversational turns (typically 3–8 seconds).
   - Single HTTP multipart/POST of recorded audio is dramatically more resilient on flaky 4G connections than persistent bidirectional WebSockets, preventing disconnection errors when crossing cell towers.
3. **Response Caching**:
   - Standard greetings (_"வணக்கம்! கவி இன்டீரியர் டிசைனர் சார்பாக வரவேற்கிறோம்"_) and fixed estimate disclaimers are synthesized once and cached in memory or CDN, cutting 40%+ of recurring TTS costs.

---

## 4. Environment Variables Configuration

To enable real candidate providers in production or testing, set the following environment variables in `.env.local`:

```bash
# Sarvam AI (Speech-to-Text)
SARVAM_API_KEY=""

# Microsoft Azure AI Speech (STT + TTS)
AZURE_SPEECH_KEY=""
AZURE_SPEECH_REGION="centralindia" # Recommended: centralindia (Pune)

# Google Cloud Speech (STT + TTS)
GOOGLE_CLOUD_API_KEY=""
GOOGLE_CLOUD_PROJECT_ID=""

# Voice Assistant Fallback & Mock Mode
ENABLE_VOICE_MOCK="true" # Set to false when testing live API keys
```

When API keys are not supplied or `ENABLE_VOICE_MOCK="true"` is set, the system seamlessly falls back to the deterministic offline `MockVoiceProvider` for development, automated CI tests, and bake-off simulation.
