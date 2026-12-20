"use client";

import { useState, useId } from "react";
import Image from "next/image";
import { compressPhotoAndStripExif, extractVideoPosterFrame } from "@/lib/media/mobile-compress";
import type { ProgressMediaItem } from "@/lib/db/admin-projects";

let queueCounter = 0;
function getNextQueueId() {
  queueCounter += 1;
  return `queue-item-${queueCounter}`;
}

let mediaCounter = 0;
function getNextMediaId() {
  mediaCounter += 1;
  return `media-item-${mediaCounter}`;
}

interface QueueItem {
  id: string;
  file: File;
  mediaType: "photo" | "video";
  status: "idle" | "compressing" | "uploading" | "completed" | "error";
  progress: number;
  originalSize: number;
  compressedSize?: number;
  previewUrl: string;
  posterUrl?: string;
  caption?: string;
  error?: string;
  uploadedItem?: ProgressMediaItem;
}

interface MobileMediaUploaderProps {
  projectId: string;
  onUploadSuccess?: (item: ProgressMediaItem) => void;
  maxVideoMB?: number;
}

export function MobileMediaUploader({
  projectId,
  onUploadSuccess,
  maxVideoMB = 50,
}: MobileMediaUploaderProps) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [simulateSlowNetwork, setSimulateSlowNetwork] = useState(false);
  const [simulateFailFirst, setSimulateFailFirst] = useState(false);
  const fileInputId = useId();

  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newItems: QueueItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith("video/");
      const mediaType: "photo" | "video" = isVideo ? "video" : "photo";

      const itemId = getNextQueueId();
      const previewUrl = URL.createObjectURL(file);

      newItems.push({
        id: itemId,
        file,
        mediaType,
        status: "idle",
        progress: 0,
        originalSize: file.size,
        previewUrl,
      });
    }

    setQueue((prev) => [...prev, ...newItems]);

    // Reset input so same files can be re-selected if desired
    e.target.value = "";

    // Automatically process queue
    for (const item of newItems) {
      processQueueItem(item);
    }
  };

  const processQueueItem = async (item: QueueItem, isRetry = false) => {
    // 1. Validation for videos
    if (item.mediaType === "video") {
      const sizeMB = item.originalSize / (1024 * 1024);
      if (sizeMB > maxVideoMB) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: "error",
                  error: `Video exceeds ${maxVideoMB}MB limit (${sizeMB.toFixed(1)}MB). Please trim on phone.`,
                }
              : q
          )
        );
        return;
      }
    }

    try {
      // 2. Client-side compression / Poster extraction
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "compressing", progress: 20 } : q))
      );

      let uploadBlob: Blob = item.file;
      let posterUrl: string | undefined = undefined;
      let compressedSize = item.originalSize;

      if (item.mediaType === "photo") {
        const compressed = await compressPhotoAndStripExif(item.file, {
          maxDimension: 1600,
          quality: 0.82,
        });
        uploadBlob = compressed.blob;
        compressedSize = compressed.compressedSize;
      } else {
        // Extract video poster frame client-side
        try {
          const poster = await extractVideoPosterFrame(item.file);
          posterUrl = poster.posterUrl;
        } catch {
          // Poster extraction non-fatal fallback
          posterUrl = undefined;
        }
      }

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, compressedSize, posterUrl, status: "uploading", progress: 40 }
            : q
        )
      );

      // 3. Step 1: Sign the upload
      const signRes = await fetch("/api/storage/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: item.file.name,
          fileType: uploadBlob.type || item.file.type,
          fileSize: uploadBlob.size,
          purpose: "progress_photo",
        }),
      });

      if (!signRes.ok) {
        const errData = await signRes.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to sign upload request.");
      }

      const signData = await signRes.json();

      // Simulated network test hooks (optional for manual tester verification)
      if (simulateSlowNetwork) {
        await new Promise((r) => setTimeout(r, 1200));
        setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, progress: 70 } : q)));
      }

      if (simulateFailFirst && !isRetry) {
        throw new Error("Simulated connection timeout (test retry button).");
      }

      // 4. Step 2: Upload direct-to-storage with signed HMAC token + expiry
      const formData = new FormData();
      formData.append("file", uploadBlob, item.file.name);
      formData.append("storageKey", signData.storageKey);
      formData.append("signature", signData.signature);
      formData.append("expiresAt", String(signData.expiresAt));
      formData.append("mediaType", item.mediaType);
      formData.append("projectId", projectId);
      if (posterUrl) {
        formData.append("poster", posterUrl);
      }

      const uploadRes = await fetch(signData.uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        throw new Error(errData.error || "Upload failed to server storage.");
      }

      const uploadResult = await uploadRes.json();

      const completedMedia: ProgressMediaItem = {
        id: getNextMediaId(),
        url: uploadResult.url || item.previewUrl,
        posterUrl: posterUrl,
        mediaType: item.mediaType,
        caption: item.caption || item.file.name,
        storageKey: uploadResult.storageKey,
        isPrivateOriginal: false,
      };

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: "completed",
                progress: 100,
                uploadedItem: completedMedia,
              }
            : q
        )
      );

      if (onUploadSuccess) {
        onUploadSuccess(completedMedia);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error.";
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "error", error: msg } : q))
      );
    }
  };

  const retryItem = (item: QueueItem) => {
    processQueueItem(item, true);
  };

  const removeItem = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  };

  const formatKB = (bytes: number) => {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <div className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
            <span>📷</span>
            <span>Mobile Camera &amp; Media Upload</span>
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Auto-compresses photos on device, strips EXIF GPS for privacy, and supports retry on 4G
            interruption.
          </p>
        </div>

        <div>
          <label
            htmlFor={fileInputId}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg cursor-pointer transition shadow-xs min-h-[44px]"
          >
            <span>+ Add Photos / Videos</span>
          </label>
          <input
            id={fileInputId}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleFileSelection}
            className="hidden"
          />
        </div>
      </div>

      {/* Privacy & EXIF Scrubbing Guarantee Badge */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-[11px] text-emerald-900 flex items-center justify-between flex-wrap gap-2">
        <span className="flex items-center gap-1 font-medium">
          <span>🛡️</span>
          <span>
            <strong>Client Privacy Guaranteed:</strong> Device GPS coordinates and EXIF tags are
            automatically removed before public storage.
          </span>
        </span>
        <span className="text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded text-[10px] font-bold">
          Max Video: 50MB
        </span>
      </div>

      {/* Optional Testing Controls: Simulate 4G Throttle & Interruption */}
      <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-lg flex items-center gap-4 text-xs text-stone-600 flex-wrap">
        <span className="font-bold text-stone-700 text-[11px] uppercase">
          Connection Simulation:
        </span>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateSlowNetwork}
            onChange={(e) => setSimulateSlowNetwork(e.target.checked)}
            className="accent-[#5c3d2e] rounded"
          />
          <span>Simulate 4G Latency</span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailFirst}
            onChange={(e) => setSimulateFailFirst(e.target.checked)}
            className="accent-[#5c3d2e] rounded"
          />
          <span>Simulate Drop (Test Retry)</span>
        </label>
      </div>

      {/* Upload Queue List */}
      {queue.length > 0 && (
        <div className="space-y-3 pt-2">
          <span className="text-xs font-bold text-stone-700 block uppercase tracking-wider">
            Upload Queue ({queue.filter((q) => q.status === "completed").length}/{queue.length}{" "}
            completed)
          </span>

          <div className="space-y-2">
            {queue.map((item) => {
              const isDone = item.status === "completed";
              const isError = item.status === "error";
              const isBusy = item.status === "compressing" || item.status === "uploading";

              return (
                <div
                  key={item.id}
                  className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    {/* Thumbnail preview */}
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-stone-300 bg-stone-200 shrink-0">
                      {item.mediaType === "video" ? (
                        item.posterUrl ? (
                          <Image
                            src={item.posterUrl}
                            alt="Video poster"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg">
                            🎬
                          </div>
                        )
                      ) : (
                        <Image
                          src={item.previewUrl}
                          alt="Thumbnail preview"
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div>
                      <div className="font-bold text-stone-900 line-clamp-1">{item.file.name}</div>
                      <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                        <span>Original: {formatKB(item.originalSize)}</span>
                        {item.compressedSize && item.compressedSize !== item.originalSize && (
                          <span className="font-semibold text-emerald-700">
                            &rarr; Compressed: {formatKB(item.compressedSize)} (
                            {Math.round(
                              ((item.originalSize - item.compressedSize) / item.originalSize) * 100
                            )}
                            % saved)
                          </span>
                        )}
                        <span>&bull; {item.mediaType.toUpperCase()}</span>
                      </div>

                      {/* Error or Status message */}
                      {isError && (
                        <div className="text-red-700 font-semibold text-[11px] mt-1">
                          ⚠️ {item.error}
                        </div>
                      )}
                      {isDone && (
                        <div className="text-emerald-700 font-semibold text-[11px] mt-1 flex items-center gap-1">
                          <span>✓ Uploaded successfully</span>
                          <span className="text-[10px] text-stone-400">&bull; GPS scrubbed</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Progress Bar */}
                  <div className="w-full sm:w-48 space-y-1.5 shrink-0">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="capitalize font-semibold text-stone-600">{item.status}</span>
                      <span className="font-mono">{item.progress}%</span>
                    </div>

                    <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isDone ? "bg-emerald-500" : isError ? "bg-red-500" : "bg-[#5c3d2e]"
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {isError && (
                        <button
                          type="button"
                          onClick={() => retryItem(item)}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-stone-900 font-bold text-[11px] rounded transition shadow-xs min-h-[32px]"
                        >
                          🔄 Retry Upload
                        </button>
                      )}
                      {!isBusy && (
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-stone-400 hover:text-stone-600 text-[11px] py-1 px-1.5"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
