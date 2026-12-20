"use client";

import React, { useState, useRef, useTransition, useId } from "react";
import { runSttBakeoffAction, runTtsBakeoffAction } from "@/app/actions/admin-voice";
import { STTBakeoffComparison, TTSBakeoffComparison } from "@/lib/voice/types";
import { VOICE_TEST_SENTENCES } from "@/lib/voice/test-sentences";
import {
  MicIcon,
  StopIcon,
  PlayIcon,
  RefreshIcon,
  DownloadIcon,
  StarIcon,
  VolumeIcon,
  SparklesIcon,
  AlertCircleIcon,
} from "@/components/icons/ai-icons";

interface ProviderStatus {
  id: string;
  name: string;
  isAvailable: boolean;
}

interface VoiceLabClientProps {
  sttCandidates: ProviderStatus[];
  ttsCandidates: ProviderStatus[];
}

const MAX_RECORDING_SECONDS = 29;

/**
 * Converts recorded browser audio (e.g. audio/webm) to universal 16kHz Mono PCM WAV
 * so Azure Short Audio REST, Google Cloud STT, and Sarvam AI all accept the exact same buffer.
 */
async function convertBlobToWav16k(blob: Blob): Promise<Blob> {
  if (typeof window === "undefined") return blob;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return blob;

  const arrayBuffer = await blob.arrayBuffer();
  const audioCtx = new AudioCtx();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const targetRate = 16000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offlineCtx = new OfflineAudioContext(1, frameCount, targetRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(offlineCtx.destination);
    source.start(0);
    const rendered = await offlineCtx.startRendering();
    const samples = rendered.getChannelData(0);

    const dataSize = samples.length * 2;
    const wavBuffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(wavBuffer);
    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i] || 0));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }

    return new Blob([wavBuffer], { type: "audio/wav" });
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export function VoiceLabClient({ sttCandidates, ttsCandidates }: VoiceLabClientProps) {
  const [activeTab, setActiveTab] = useState<"stt" | "tts" | "test_script">("stt");

  // STT State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [selectedSentenceId, setSelectedSentenceId] = useState<number>(1);
  const [expectedText, setExpectedText] = useState(VOICE_TEST_SENTENCES[0]?.textTa || "");
  const [sttComparison, setSttComparison] = useState<STTBakeoffComparison | null>(null);
  const [sttError, setSttError] = useState<string | null>(null);
  const [isSttPending, startSttTransition] = useTransition();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // TTS State
  const [ttsInputText, setTtsInputText] = useState(
    "வணக்கம்! கவி இன்டீரியர் டிசைனர் சார்பாக வரவேற்கிறோம். 30 ஆண்டுகால அனுபவத்துடன் மாடுலர் கிச்சன், வார்ட்ரோப் மற்றும் முழு வீட்டு அலங்கார பணிகளை சிறந்த முறையில் செய்து தருகிறோம்."
  );
  const [ttsComparison, setTtsComparison] = useState<TTSBakeoffComparison | null>(null);
  const [ttsRatings, setTtsRatings] = useState<Record<string, number>>({});
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [isTtsPending, startTtsTransition] = useTransition();

  // Test Script Category Filter
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const sentenceSelectId = useId();

  // Handlers for Audio Recording
  const startRecording = async () => {
    try {
      setSttError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mimeType =
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      const effectiveMime = recorder.mimeType || mimeType || "audio/webm";
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const rawBlob = new Blob(audioChunksRef.current, { type: effectiveMime });
        stream.getTracks().forEach((track) => track.stop());
        try {
          // Convert to 16kHz Mono PCM WAV so Azure Short Audio REST, Google STT, and Sarvam accept it uniformly
          const wavBlob = await convertBlobToWav16k(rawBlob);
          setAudioBlob(wavBlob);
          setAudioUrl(URL.createObjectURL(wavBlob));
        } catch {
          setAudioBlob(rawBlob);
          setAudioUrl(URL.createObjectURL(rawBlob));
        }
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
              mediaRecorderRef.current.stop();
            }
            setIsRecording(false);
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
          }
          return next;
        });
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Microphone access denied.";
      setSttError(`Could not access microphone: ${msg}. Please upload an audio file instead.`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSttError(null);
    if (!file.type.includes("wav") && !file.type.includes("ogg")) {
      try {
        const wavBlob = await convertBlobToWav16k(file);
        setAudioBlob(wavBlob);
        setAudioUrl(URL.createObjectURL(wavBlob));
        return;
      } catch {
        // Fallback to raw uploaded file if browser AudioContext cannot decode it
      }
    }
    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
  };

  const handleSelectTestSentence = (id: number) => {
    setSelectedSentenceId(id);
    const item = VOICE_TEST_SENTENCES.find((s) => s.id === id);
    if (item) {
      setExpectedText(item.textTa);
      setTtsInputText(item.textTa);
    }
  };

  const handleRunSttBakeoff = () => {
    if (!audioBlob) {
      setSttError("Please record your voice or upload an audio file first.");
      return;
    }

    setSttError(null);
    startSttTransition(async () => {
      const mime = audioBlob.type || "audio/wav";
      const ext = mime.includes("wav") ? "wav" : mime.includes("ogg") ? "ogg" : "webm";
      const formData = new FormData();
      formData.append("audio", audioBlob, `audio_sample.${ext}`);
      formData.append("mimeType", mime);
      if (expectedText.trim()) {
        formData.append("expectedText", expectedText.trim());
      }

      const res = await runSttBakeoffAction(formData);
      if (res.success && res.comparison) {
        setSttComparison(res.comparison);
      } else {
        setSttError(res.error || "Failed to execute STT bake-off.");
      }
    });
  };

  const handleRunTtsBakeoff = () => {
    if (!ttsInputText.trim()) {
      setTtsError("Please enter Tamil or Tanglish text to synthesize.");
      return;
    }

    setTtsError(null);
    startTtsTransition(async () => {
      const res = await runTtsBakeoffAction(ttsInputText.trim());
      if (res.success && res.comparison) {
        setTtsComparison(res.comparison);
      } else {
        setTtsError(res.error || "Failed to execute TTS bake-off.");
      }
    });
  };

  const handleRateTts = (providerId: string, rating: number) => {
    setTtsRatings((prev) => ({ ...prev, [providerId]: rating }));
  };

  const filteredSentences = VOICE_TEST_SENTENCES.filter((s) => {
    if (categoryFilter === "all") return true;
    return s.category === categoryFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Step A: Voice Lab Bake-off (Owner Only)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-white mt-1.5 flex items-center gap-2">
            Tamil Voice Provider Bake-off Lab
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Benchmark Sarvam AI (`saaras:v4`), Azure AI Speech (`ta-IN`), and Google Cloud (`Chirp /
            Chirp 3 HD`) side by side on Tamil & Tanglish.
          </p>
        </div>

        {/* Credentials Status Badges */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {sttCandidates.map((c) => (
            <span
              key={c.id}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                c.isAvailable
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                  : "bg-stone-800 text-stone-400 border-stone-700"
              }`}
            >
              STT: {c.name.split(" ")[0]} ({c.isAvailable ? "Live" : "Dev"})
            </span>
          ))}
          {ttsCandidates.slice(0, 2).map((c) => (
            <span
              key={c.id}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                c.isAvailable
                  ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                  : "bg-stone-800 text-stone-400 border-stone-700"
              }`}
            >
              TTS: {c.name.split(" ")[0]} ({c.isAvailable ? "Live" : "Dev"})
            </span>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200">
        <button
          onClick={() => setActiveTab("stt")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${
            activeTab === "stt"
              ? "border-[#5c3d2e] text-[#5c3d2e]"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          1. STT Bake-off (Speech-to-Text)
        </button>
        <button
          onClick={() => setActiveTab("tts")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${
            activeTab === "tts"
              ? "border-[#5c3d2e] text-[#5c3d2e]"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          2. TTS Bake-off (Text-to-Speech)
        </button>
        <button
          onClick={() => setActiveTab("test_script")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${
            activeTab === "test_script"
              ? "border-[#5c3d2e] text-[#5c3d2e]"
              : "border-transparent text-stone-500 hover:text-stone-900"
          }`}
        >
          3. 40-Sentence Test Suite & Scoring CSV
        </button>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: STT BAKE-OFF */}
      {/* ============================================================ */}
      {activeTab === "stt" && (
        <div className="space-y-6">
          {/* Controls Card */}
          <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <MicIcon className="w-5 h-5 text-amber-600" />
              <span>Record or Upload Tamil / Tanglish Speech</span>
            </h3>

            {/* Test Sentence Preset Picker */}
            <div className="space-y-1.5">
              <label htmlFor={sentenceSelectId} className="text-xs font-semibold text-stone-700">
                Select Reference Test Sentence (or enter custom audio):
              </label>
              <select
                id={sentenceSelectId}
                value={selectedSentenceId}
                onChange={(e) => handleSelectTestSentence(Number(e.target.value))}
                className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]/40"
              >
                {VOICE_TEST_SENTENCES.map((s) => (
                  <option key={s.id} value={s.id}>
                    #{s.id} [{s.categoryLabelEn}] {s.textTa.slice(0, 70)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Expected Textarea (Reference for WER) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">
                Expected Ground-Truth Tamil / Tanglish Text (for automatic Word Error Rate
                computation):
              </label>
              <textarea
                value={expectedText}
                onChange={(e) => setExpectedText(e.target.value)}
                rows={2}
                className="w-full text-sm p-3 border border-stone-300 rounded-lg bg-stone-50 text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]/40 font-serif"
                placeholder="Expected Tamil speech text..."
              />
            </div>

            {/* Recording & Upload Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition shadow"
                >
                  <MicIcon className="w-4 h-4" />
                  <span>Start Recording (Microphone)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-rose-400 font-semibold text-sm transition shadow animate-pulse"
                >
                  <StopIcon className="w-4 h-4 text-rose-500" />
                  <span>
                    Stop Recording ({recordingSeconds}s / {MAX_RECORDING_SECONDS}s)
                  </span>
                </button>
              )}

              <span className="text-xs text-stone-400">or</span>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-sm transition"
              >
                Upload Audio File (.wav, .webm, .mp3, .ogg)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* Audio Preview Player */}
              {audioUrl && (
                <div className="flex items-center gap-2 bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200">
                  <span className="text-xs font-semibold text-stone-600">Preview:</span>
                  <audio src={audioUrl} controls className="h-8 max-w-[220px]" />
                </div>
              )}

              {/* Run Bakeoff Button */}
              <button
                type="button"
                onClick={handleRunSttBakeoff}
                disabled={isSttPending || !audioBlob}
                className="ml-auto flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#5c3d2e] hover:bg-[#482f23] text-white font-semibold text-sm transition shadow disabled:opacity-40"
              >
                {isSttPending ? (
                  <>
                    <RefreshIcon className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Transcribing Across All Providers...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-4 h-4 text-amber-300" />
                    <span>Run STT Bake-off</span>
                  </>
                )}
              </button>
            </div>

            {sttError && (
              <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{sttError}</span>
              </div>
            )}
          </div>

          {/* STT Results Comparison Cards */}
          {sttComparison && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-stone-500 px-1">
                <span className="font-semibold text-stone-700">
                  Side-by-Side STT Transcriptions ({sttComparison.audioDurationSec}s Audio
                  Duration):
                </span>
                <span>
                  Bake-off Timestamp: {new Date(sttComparison.timestamp).toLocaleTimeString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sttComparison.results.map((res) => {
                  const werPercent =
                    res.wordErrorRate !== undefined ? Math.round(res.wordErrorRate * 100) : null;
                  const isSuccess = !res.error && res.transcript.length > 0;

                  return (
                    <div
                      key={res.providerId}
                      className="bg-white rounded-xl border border-stone-200 shadow-sm p-5 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-3">
                          <div>
                            <h4 className="font-bold text-sm text-stone-900">{res.providerName}</h4>
                            <span className="text-[11px] text-stone-500 font-mono">
                              {res.providerId} {res.isMock ? "(Mock Mode)" : "(Live)"}
                            </span>
                          </div>
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-semibold ${
                              isSuccess
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : "bg-rose-100 text-rose-800 border border-rose-200"
                            }`}
                          >
                            {isSuccess ? `${res.latencyMs}ms` : "Failed"}
                          </span>
                        </div>

                        {/* Transcript */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold uppercase text-stone-400 tracking-wider">
                            Generated Transcript:
                          </span>
                          <p className="text-sm text-stone-800 bg-stone-50 p-3 rounded-lg border border-stone-100 min-h-[70px] whitespace-pre-wrap font-serif">
                            {res.transcript || (
                              <span className="text-stone-400 italic">No transcript generated</span>
                            )}
                          </p>
                        </div>

                        {res.error && (
                          <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded border border-rose-200 mt-2">
                            {res.error}
                          </p>
                        )}
                      </div>

                      {/* Performance & Metrics Footer */}
                      <div className="pt-3 border-t border-stone-100 space-y-1.5 text-xs text-stone-600">
                        <div className="flex justify-between">
                          <span>Word Error Rate (WER):</span>
                          <span
                            className={`font-mono font-bold ${
                              werPercent === null
                                ? "text-stone-400"
                                : werPercent === 0
                                  ? "text-emerald-600"
                                  : werPercent < 20
                                    ? "text-amber-600"
                                    : "text-rose-600"
                            }`}
                          >
                            {werPercent !== null ? `${werPercent}%` : "N/A"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Roundtrip Latency:</span>
                          <span className="font-mono font-semibold text-stone-900">
                            {res.latencyMs} ms
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Est. Query Cost:</span>
                          <span className="font-mono font-semibold text-stone-900">
                            ₹{res.estimatedCostInr.toFixed(3)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: TTS BAKE-OFF */}
      {/* ============================================================ */}
      {activeTab === "tts" && (
        <div className="space-y-6">
          {/* Controls Card */}
          <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <VolumeIcon className="w-5 h-5 text-amber-600" />
              <span>Tamil / Tanglish Text-to-Speech Synthesizer</span>
            </h3>

            {/* Quick Test Sentence Preset Buttons */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-stone-700">
                Quick Test Presets (Click to load):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {VOICE_TEST_SENTENCES.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setTtsInputText(s.textTa)}
                    className="text-xs px-2.5 py-1 rounded bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200 truncate max-w-[280px]"
                  >
                    #{s.id}: {s.textTa}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">
                Text to Synthesize ({ttsInputText.length} characters):
              </label>
              <textarea
                value={ttsInputText}
                onChange={(e) => setTtsInputText(e.target.value)}
                rows={3}
                className="w-full text-sm p-3 border border-stone-300 rounded-lg bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]/40 font-serif"
                placeholder="Enter Tamil text, e.g. வணக்கம்! உங்கள் வீட்டிற்கு மாடுலர் கிச்சன் உத்தேச பட்ஜெட்..."
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-stone-500">
                Benchmark Azure Neural (`ta-IN-PallaviNeural`, `ta-IN-ValluvarNeural`) and Google
                Cloud (`Chirp 3: HD`, `Standard`).
              </span>

              <button
                type="button"
                onClick={handleRunTtsBakeoff}
                disabled={isTtsPending || !ttsInputText.trim()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#5c3d2e] hover:bg-[#482f23] text-white font-semibold text-sm transition shadow disabled:opacity-40"
              >
                {isTtsPending ? (
                  <>
                    <RefreshIcon className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Synthesizing Across All Voices...</span>
                  </>
                ) : (
                  <>
                    <PlayIcon className="w-4 h-4 text-amber-300" />
                    <span>Run TTS Bake-off</span>
                  </>
                )}
              </button>
            </div>

            {ttsError && (
              <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{ttsError}</span>
              </div>
            )}
          </div>

          {/* TTS Results Cards */}
          {ttsComparison && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-stone-500 px-1">
                <span className="font-semibold text-stone-700">
                  Side-by-Side Audio Playback ({ttsComparison.characterCount} Characters
                  Synthesized):
                </span>
                <span>
                  Bake-off Timestamp: {new Date(ttsComparison.timestamp).toLocaleTimeString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {ttsComparison.results.map((res) => {
                  const currentRating = ttsRatings[res.providerId] || 0;
                  const isSuccess = !res.error && res.audioDataUri.length > 0;

                  return (
                    <div
                      key={res.providerId}
                      className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        {/* Title */}
                        <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-3">
                          <div>
                            <h4 className="font-bold text-xs text-stone-900 leading-tight">
                              {res.providerName}
                            </h4>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {res.voiceName} {res.isMock ? "(Mock)" : "(Live)"}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                              isSuccess
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : "bg-rose-100 text-rose-800 border border-rose-200"
                            }`}
                          >
                            {isSuccess ? `${res.latencyMs}ms` : "Error"}
                          </span>
                        </div>

                        {/* Audio Player */}
                        {isSuccess ? (
                          <div className="py-2">
                            <audio controls src={res.audioDataUri} className="w-full h-9 rounded" />
                          </div>
                        ) : (
                          <div className="p-2 text-xs text-rose-600 bg-rose-50 rounded border border-rose-200">
                            {res.error || "Audio synthesis failed"}
                          </div>
                        )}
                      </div>

                      {/* Interactive Naturalness Scoring Slider (1 to 5 Stars) */}
                      <div className="pt-2 border-t border-stone-100 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[11px] font-semibold text-stone-600">
                            Listener Rating:
                          </span>
                          <span className="text-xs font-bold text-amber-600">
                            {currentRating > 0 ? `${currentRating} / 5 Stars` : "Not Rated"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => handleRateTts(res.providerId, star)}
                              aria-label={`Rate ${star} star`}
                              className={`p-1 transition ${
                                star <= currentRating
                                  ? "text-amber-500"
                                  : "text-stone-300 hover:text-amber-400"
                              }`}
                            >
                              <StarIcon className="w-4 h-4" />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Metrics Footer */}
                      <div className="pt-2 border-t border-stone-100 space-y-1 text-[11px] text-stone-500">
                        <div className="flex justify-between">
                          <span>Latency:</span>
                          <span className="font-mono font-semibold text-stone-800">
                            {res.latencyMs} ms
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Estimated Cost:</span>
                          <span className="font-mono font-semibold text-stone-800">
                            ₹{res.estimatedCostInr.toFixed(3)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: 40 SENTENCES TEST SCRIPT & SCORING SHEET */}
      {/* ============================================================ */}
      {activeTab === "test_script" && (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-700">Filter by Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 border border-stone-300 rounded-md bg-white text-stone-800"
              >
                <option value="all">All 40 Test Sentences</option>
                <option value="pure_tamil">1. Pure Tamil (8)</option>
                <option value="tanglish">2. Tanglish (8)</option>
                <option value="english_terms">3. English Interior Terms (8)</option>
                <option value="numbers_dimensions">4. Numbers & Dimensions (8)</option>
                <option value="cities">5. Cities & Districts (4)</option>
                <option value="noisy_background">6. Noisy Background (4)</option>
              </select>
            </div>

            <a
              href="/voice-bakeoff-scoring.csv"
              download="voice-bakeoff-scoring.csv"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5c3d2e] hover:bg-[#482f23] text-white font-semibold text-xs transition shadow"
            >
              <DownloadIcon className="w-4 h-4 text-amber-300" />
              <span>Download Scoring Sheet (CSV)</span>
            </a>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase text-[11px] tracking-wider">
                  <th className="p-3 w-12 text-center">#</th>
                  <th className="p-3 w-36">Category</th>
                  <th className="p-3">Tamil / Tanglish Test Sentence</th>
                  <th className="p-3">English Translation / Meaning</th>
                  <th className="p-3 w-44">Target Evaluation Focus</th>
                  <th className="p-3 w-24 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {filteredSentences.map((s) => (
                  <tr key={s.id} className="hover:bg-amber-50/40 transition">
                    <td className="p-3 text-center font-mono font-bold text-stone-500">{s.id}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                        {s.categoryLabelEn}
                      </span>
                    </td>
                    <td className="p-3 font-serif font-medium text-stone-900">{s.textTa}</td>
                    <td className="p-3 text-stone-600 italic">{s.textEn}</td>
                    <td className="p-3 text-[11px] text-stone-500">{s.notes}</td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectTestSentence(s.id);
                          setActiveTab("stt");
                        }}
                        className="text-[11px] px-2 py-1 rounded bg-[#5c3d2e] text-white hover:bg-[#482f23] transition font-semibold"
                      >
                        Test STT
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
