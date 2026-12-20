import assert from "node:assert/strict";
import {
  calculateWordErrorRate,
  estimateAudioDuration,
  normalizeSpeechText,
  bufferToDataUri,
} from "../lib/voice/utils";
import { VOICE_TEST_SENTENCES } from "../lib/voice/test-sentences";
import {
  getCandidateSTTProviders,
  getCandidateTTSProviders,
  runSTTBakeoff,
  runTTSBakeoff,
} from "../lib/voice/index";
import { SarvamSTTProvider } from "../lib/voice/adapters/sarvam-stt";
import {
  AzureSTTProvider,
  AzureTTSProvider,
  createMockAudioWave,
} from "../lib/voice/adapters/azure-voice";
import { GoogleSTTProvider, GoogleTTSProvider } from "../lib/voice/adapters/google-voice";
import { MockSTTProvider, MockTTSProvider } from "../lib/voice/adapters/mock-voice";

console.log("Running Tamil Voice Provider Bake-off Tests...\n");

// ==========================================
// Suite 1: Text Normalization & WER Math Tests
// ==========================================
console.log("=== Suite 1: Text Normalization & Word Error Rate ===");
{
  // 1. Text normalization
  const words = normalizeSpeechText("வணக்கம்! 10x12 அடி modular kitchen?");
  assert.deepEqual(words, ["வணக்கம்", "10x12", "அடி", "modular", "kitchen"]);
  console.log("✓ Test 1: normalizeSpeechText handles Tamil Unicode and English terms");

  // 2. Exact match -> 0% WER
  const wer0 = calculateWordErrorRate("modular kitchen design", "modular kitchen design");
  assert.equal(wer0, 0);
  console.log("✓ Test 2: Exact match returns 0 WER");

  // 3. Single substitution -> 1/3 WER
  const werSub = calculateWordErrorRate("modular kitchen design", "modular wardrobe design");
  assert.ok(Math.abs(werSub - 1 / 3) < 0.01);
  console.log("✓ Test 3: Word substitution calculates correct error proportion");

  // 4. Case & punctuation invariance
  const werPunct = calculateWordErrorRate("வணக்கம், எங்கள் வீடு!", "வணக்கம் எங்கள் வீடு");
  assert.equal(werPunct, 0);
  console.log("✓ Test 4: Case and punctuation stripped before WER calculation");

  // 5. Empty strings
  assert.equal(calculateWordErrorRate("", ""), 0);
  assert.equal(calculateWordErrorRate("test", ""), 1);
  console.log("✓ Test 5: Empty string edge cases handled safely");
}

// ==========================================
// Suite 2: Audio Helper & Mock Waveform Tests
// ==========================================
console.log("\n=== Suite 2: Audio Helpers & Waveform Generation ===");
{
  // 6. Mock audio wave generation
  const wav = createMockAudioWave(25);
  assert.ok(wav.length > 44);
  assert.equal(wav.subarray(0, 4).toString(), "RIFF");
  assert.equal(wav.subarray(8, 12).toString(), "WAVE");
  console.log("✓ Test 6: createMockAudioWave produces valid RIFF/WAVE header and PCM data");

  // 7. Data URI conversion
  const uri = bufferToDataUri(wav, "audio/wav");
  assert.ok(uri.startsWith("data:audio/wav;base64,"));
  console.log("✓ Test 7: bufferToDataUri formats base64 data URI for browser playback");

  // 8. Duration estimation
  const durWav = estimateAudioDuration(wav, "audio/wav");
  assert.ok(durWav > 0);
  const durWebm = estimateAudioDuration(Buffer.alloc(6400), "audio/webm");
  assert.equal(durWebm, 2); // 6400 / 3200 = 2 seconds
  console.log("✓ Test 8: estimateAudioDuration computes realistic seconds from audio buffers");
}

// ==========================================
// Suite 3: 40-Sentence Test Suite Integrity
// ==========================================
console.log("\n=== Suite 3: 40-Sentence Test Suite Integrity ===");
{
  // 9. Exact 40 sentences count
  assert.equal(VOICE_TEST_SENTENCES.length, 40);
  console.log("✓ Test 9: Exactly 40 sentences present in test suite");

  // 10. All 6 categories present
  const categories = new Set(VOICE_TEST_SENTENCES.map((s) => s.category));
  assert.ok(categories.has("pure_tamil"));
  assert.ok(categories.has("tanglish"));
  assert.ok(categories.has("english_terms"));
  assert.ok(categories.has("numbers_dimensions"));
  assert.ok(categories.has("cities"));
  assert.ok(categories.has("noisy_background"));
  assert.equal(categories.size, 6);
  console.log("✓ Test 10: All 6 required linguistic and acoustic categories covered");

  // 11. Integrity of contents
  for (const item of VOICE_TEST_SENTENCES) {
    assert.ok(typeof item.id === "number" && item.id >= 1 && item.id <= 40);
    assert.ok(item.textTa.trim().length > 0, `Sentence ${item.id} has empty textTa`);
    assert.ok(item.textEn.trim().length > 0, `Sentence ${item.id} has empty textEn`);
    assert.ok(item.notes.trim().length > 0, `Sentence ${item.id} has empty notes`);
  }
  console.log(
    "✓ Test 11: Non-empty Tamil text, English translation, and notes verified on all 40 items"
  );
}

// ==========================================
// Suite 4: STT & TTS Provider Candidates
// ==========================================
console.log("\n=== Suite 4: Provider Adapters & Candidate Registries ===");
{
  // 12. Candidate registries
  const sttList = getCandidateSTTProviders();
  assert.equal(sttList.length, 3);
  assert.ok(sttList.some((p) => p.id === "sarvam"));
  assert.ok(sttList.some((p) => p.id === "azure_stt"));
  assert.ok(sttList.some((p) => p.id === "google_stt"));
  console.log("✓ Test 12: STT candidate list contains Sarvam, Azure, and Google");

  const ttsList = getCandidateTTSProviders();
  assert.equal(ttsList.length, 4);
  assert.ok(ttsList.some((p) => p.id.includes("azure")));
  assert.ok(ttsList.some((p) => p.id.includes("google")));
  console.log(
    "✓ Test 13: TTS candidate list contains Azure Pallavi/Valluvar and Google Chirp 3 HD/Standard"
  );

  // 14. Sarvam adapter fallback
  const sarvam = new SarvamSTTProvider();
  const mockAudio = createMockAudioWave(20);
  const sarvamRes = await sarvam.transcribe({
    audioBuffer: mockAudio,
    mimeType: "audio/wav",
    expectedText: "வணக்கம்",
  });
  assert.ok(sarvamRes.transcript.length > 0);
  assert.ok(sarvamRes.latencyMs >= 0);
  console.log("✓ Test 14: Sarvam STT adapter provides graceful execution and fallback");

  // 15. Azure STT & TTS adapters
  const azureStt = new AzureSTTProvider();
  const azureRes = await azureStt.transcribe({
    audioBuffer: mockAudio,
    mimeType: "audio/wav",
  });
  assert.ok(azureRes.transcript.length > 0);

  const azureTts = new AzureTTSProvider("ta-IN-PallaviNeural");
  const ttsRes = await azureTts.synthesize({ text: "வணக்கம்" });
  assert.ok(ttsRes.audioBuffer.length > 0);
  assert.ok(ttsRes.audioDataUri.startsWith("data:"));
  console.log("✓ Test 15: Azure STT and TTS adapters synthesize valid audio responses");

  // 16. Google STT & TTS adapters
  const googleStt = new GoogleSTTProvider();
  const googleRes = await googleStt.transcribe({
    audioBuffer: mockAudio,
    mimeType: "audio/wav",
  });
  assert.ok(googleRes.transcript.length > 0);

  const googleTts = new GoogleTTSProvider(true);
  const gTtsRes = await googleTts.synthesize({ text: "வணக்கம்" });
  assert.ok(gTtsRes.audioBuffer.length > 0);
  assert.equal(gTtsRes.voiceName, "ta-IN-Chirp3-HD-Aoede");
  console.log(
    "✓ Test 16: Google STT and Chirp 3 HD (ta-IN-Chirp3-HD-Aoede) TTS adapters operate cleanly"
  );

  // 17. Mock STT & TTS
  const mockStt = new MockSTTProvider();
  const mSttRes = await mockStt.transcribe({
    audioBuffer: mockAudio,
    mimeType: "audio/wav",
    expectedText: "மாடுலர் கிச்சன்",
  });
  assert.equal(mSttRes.transcript, "மாடுலர் கிச்சன்");
  assert.equal(mSttRes.wordErrorRate, 0);

  const mockTts = new MockTTSProvider();
  const mTtsRes = await mockTts.synthesize({ text: "சோதனை" });
  assert.ok(mTtsRes.audioBuffer.length > 0);
  console.log("✓ Test 17: Mock STT & TTS providers verify offline deterministic execution");
}

// ==========================================
// Suite 5: Bake-off Execution Orchestrators
// ==========================================
console.log("\n=== Suite 5: Bake-off Execution Orchestrators ===");
{
  const mockAudio = createMockAudioWave(30);

  // 18. runSTTBakeoff
  const sttBakeoff = await runSTTBakeoff(
    mockAudio,
    "audio/wav",
    "வணக்கம்! எங்கள் வீட்டிற்கு இன்டீரியர் வேண்டும்."
  );
  assert.equal(sttBakeoff.results.length, 3);
  assert.ok(sttBakeoff.audioDurationSec > 0);
  assert.ok(sttBakeoff.results.every((r) => typeof r.latencyMs === "number"));
  console.log("✓ Test 18: runSTTBakeoff compares all candidate STT providers concurrently");

  // 19. runTTSBakeoff
  const ttsBakeoff = await runTTSBakeoff("வணக்கம்! கவி இன்டீரியர் டிசைனர்.");
  assert.equal(ttsBakeoff.results.length, 4);
  assert.equal(ttsBakeoff.characterCount, "வணக்கம்! கவி இன்டீரியர் டிசைனர்.".length);
  assert.ok(ttsBakeoff.results.every((r) => r.audioDataUri.length > 0));
  console.log(
    "✓ Test 19: runTTSBakeoff synthesizes all candidate voices concurrently with playable data URIs"
  );
}

console.log("\n🎉 All 19 Voice Provider Bake-off tests passed successfully!\n");
