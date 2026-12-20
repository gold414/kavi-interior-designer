import crypto from "node:crypto";
import { PHOTO_RETENTION_HOURS, RoomAnalysisResult } from "./schema";

export interface StoredRoomPhoto {
  id: string;
  ownerToken: string;
  storageKey: string;
  mimeType: string;
  format: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  buffer: Buffer;
  exifStripped: boolean;
  consentGranted: boolean;
  consentTextVersion: string;
  consentedAt: string;
  retentionUntil: string;
  createdAt: string;
  attachedToEnquiryId?: string;
  analysis?: RoomAnalysisResult;
  originalFileNameHint?: string;
}

export interface PhotoDeletionRecord {
  uploadId: string;
  storageKey: string;
  deletedAt: string;
  reason: "customer_requested" | "retention_expired";
}

declare global {
  var __kaviPhotoUploadsStore: Map<string, StoredRoomPhoto> | undefined;
  var __kaviPhotoDeletionLog: PhotoDeletionRecord[] | undefined;
}

function getUploadsMap(): Map<string, StoredRoomPhoto> {
  if (!globalThis.__kaviPhotoUploadsStore) {
    globalThis.__kaviPhotoUploadsStore = new Map<string, StoredRoomPhoto>();
  }
  return globalThis.__kaviPhotoUploadsStore;
}

function getDeletionLogArray(): PhotoDeletionRecord[] {
  if (!globalThis.__kaviPhotoDeletionLog) {
    globalThis.__kaviPhotoDeletionLog = [];
  }
  return globalThis.__kaviPhotoDeletionLog;
}

/**
 * Stores a validated, EXIF-stripped room photo with explicit consent and retention deadline.
 */
export function saveRoomPhotoUpload(params: {
  buffer: Buffer;
  mimeType: string;
  format: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  exifStripped: boolean;
  consentTextVersion?: string;
  retentionHours?: number;
  originalFileNameHint?: string;
}): StoredRoomPhoto {
  // Run opportunistic retention cleanup on write
  purgeExpiredPhotoUploads();

  const id = `photo_${crypto.randomUUID()}`;
  const ownerToken = crypto.randomBytes(24).toString("hex");
  const now = new Date();
  const hours = params.retentionHours ?? PHOTO_RETENTION_HOURS;
  const retentionUntil = new Date(now.getTime() + hours * 3600 * 1000).toISOString();
  const ext = params.format === "jpeg" ? "jpg" : params.format;
  const storageKey = `room-ideas/${now.toISOString().slice(0, 10)}/${id}.${ext}`;

  const record: StoredRoomPhoto = {
    id,
    ownerToken,
    storageKey,
    mimeType: params.mimeType,
    format: params.format,
    sizeBytes: params.sizeBytes,
    width: params.width,
    height: params.height,
    buffer: params.buffer,
    exifStripped: params.exifStripped,
    consentGranted: true,
    consentTextVersion: params.consentTextVersion || "v1.0-48h-photo-ideas",
    consentedAt: now.toISOString(),
    retentionUntil,
    createdAt: now.toISOString(),
    originalFileNameHint: params.originalFileNameHint,
  };

  getUploadsMap().set(id, record);
  return record;
}

export function getRoomPhotoById(id: string): StoredRoomPhoto | null {
  const item = getUploadsMap().get(id);
  if (!item) return null;

  // Enforce retention check on read if not attached to an active enquiry
  if (!item.attachedToEnquiryId && Date.now() > new Date(item.retentionUntil).getTime()) {
    purgeExpiredPhotoUploads();
    return null;
  }

  return item;
}

export function verifyRoomPhotoAccess(id: string, token: string): StoredRoomPhoto | null {
  const item = getRoomPhotoById(id);
  if (!item) return null;

  const a = Buffer.from(item.ownerToken);
  const b = Buffer.from(token || "");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return item;
}

export function attachAnalysisToPhoto(id: string, analysis: RoomAnalysisResult): void {
  const item = getUploadsMap().get(id);
  if (item) {
    item.analysis = analysis;
  }
}

export function attachUploadToEnquiry(id: string, enquiryId: string): boolean {
  const item = getUploadsMap().get(id);
  if (!item) return false;
  item.attachedToEnquiryId = enquiryId;
  return true;
}

/**
 * Deletes an uploaded room photo from storage and appends an immutable deletion audit log.
 */
export function deleteCustomerPhoto(
  id: string,
  token: string
): { success: boolean; record?: PhotoDeletionRecord; error?: string } {
  const item = verifyRoomPhotoAccess(id, token);
  if (!item) {
    return { success: false, error: "Photo not found or invalid access token." };
  }

  getUploadsMap().delete(id);
  const record: PhotoDeletionRecord = {
    uploadId: item.id,
    storageKey: item.storageKey,
    deletedAt: new Date().toISOString(),
    reason: "customer_requested",
  };
  getDeletionLogArray().unshift(record);
  return { success: true, record };
}

/**
 * Retention Cleanup Job: Auto-deletes unattached uploads whose retention window has expired.
 */
export function purgeExpiredPhotoUploads(referenceTimeMs: number = Date.now()): {
  purgedCount: number;
  retainedCount: number;
  purgedRecords: PhotoDeletionRecord[];
} {
  const map = getUploadsMap();
  const log = getDeletionLogArray();
  const purgedRecords: PhotoDeletionRecord[] = [];

  for (const [id, item] of map.entries()) {
    if (item.attachedToEnquiryId) continue; // Retained as part of active customer enquiry
    if (referenceTimeMs >= new Date(item.retentionUntil).getTime()) {
      map.delete(id);
      const rec: PhotoDeletionRecord = {
        uploadId: item.id,
        storageKey: item.storageKey,
        deletedAt: new Date(referenceTimeMs).toISOString(),
        reason: "retention_expired",
      };
      log.unshift(rec);
      purgedRecords.push(rec);
    }
  }

  return {
    purgedCount: purgedRecords.length,
    retainedCount: map.size,
    purgedRecords,
  };
}

export function getPhotoDeletionLog(): PhotoDeletionRecord[] {
  return [...getDeletionLogArray()];
}
