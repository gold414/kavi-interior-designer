/**
 * Utility functions for speech bake-off evaluation, WER computation, and audio helpers.
 */

/**
 * Normalizes text for speech comparison (lowercasing, punctuation stripping)
 */
export function normalizeSpeechText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w.length > 0);
}

/**
 * Computes Word Error Rate (WER) using Levenshtein distance on words.
 * WER = (Substitutions + Insertions + Deletions) / Reference Words Count
 */
export function calculateWordErrorRate(reference: string, hypothesis: string): number {
  const refWords = normalizeSpeechText(reference);
  const hypWords = normalizeSpeechText(hypothesis);

  if (refWords.length === 0) {
    return hypWords.length === 0 ? 0 : 1;
  }

  const d: number[][] = [];
  for (let i = 0; i <= refWords.length; i++) {
    d[i] = [i];
  }
  for (let j = 0; j <= hypWords.length; j++) {
    d[0][j] = j;
  }

  for (let i = 1; i <= refWords.length; i++) {
    for (let j = 1; j <= hypWords.length; j++) {
      const cost = refWords[i - 1] === hypWords[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1, // Deletion
        d[i][j - 1] + 1, // Insertion
        d[i - 1][j - 1] + cost // Substitution
      );
    }
  }

  const distance = d[refWords.length][hypWords.length];
  return Math.min(1, distance / refWords.length);
}

/**
 * Approximates audio duration in seconds from buffer size and mime type
 */
export function estimateAudioDuration(buffer: Buffer, mimeType: string): number {
  if (buffer.length === 0) return 0;

  // WAV Header check: 44 bytes header, 16-bit 16kHz mono = 32,000 bytes/sec
  if (mimeType.includes("wav") || buffer.slice(0, 4).toString() === "RIFF") {
    const dataSize = Math.max(0, buffer.length - 44);
    // Assume 16kHz 16-bit mono default unless parsed
    const estimated = dataSize / 32000;
    return Math.max(1, Math.round(estimated * 10) / 10);
  }

  // WebM/Opus compressed voice: typically 24kbps = 3,000 bytes/sec
  if (mimeType.includes("webm") || mimeType.includes("ogg") || mimeType.includes("opus")) {
    const estimated = buffer.length / 3200;
    return Math.max(1, Math.round(estimated * 10) / 10);
  }

  // Fallback generic estimate: ~4,000 bytes/sec
  return Math.max(1, Math.round((buffer.length / 4000) * 10) / 10);
}

/**
 * Converts buffer to data URI for playback
 */
export function bufferToDataUri(buffer: Buffer, mimeType: string): string {
  const base64 = buffer.toString("base64");
  return `data:${mimeType};base64,${base64}`;
}
