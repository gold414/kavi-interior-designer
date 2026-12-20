import crypto from "node:crypto";

const STORAGE_SECRET = () => process.env.AUTH_SECRET || "dev-storage-secret";

export interface UploadSignatureParams {
  storageKey: string;
  fileSize: number;
  userId: string;
  expiresAt: number;
}

/**
 * Generates an HMAC-SHA256 upload authorization signature bound to the
 * storage key, exact byte length, authenticated user ID, and expiry timestamp.
 */
export function createUploadSignature(params: UploadSignatureParams): string {
  return crypto
    .createHmac("sha256", STORAGE_SECRET())
    .update(`${params.storageKey}:${params.fileSize}:${params.userId}:${params.expiresAt}`)
    .digest("hex");
}

export interface VerifyUploadResult {
  valid: boolean;
  reason?: "expired" | "missing_signature" | "invalid_signature";
}

/**
 * Verifies an upload request's HMAC signature in constant time and enforces expiration.
 */
export function verifyUploadSignature(
  params: UploadSignatureParams & { signature: string | null | undefined; nowMs?: number }
): VerifyUploadResult {
  const { signature, nowMs = Date.now(), ...payload } = params;
  if (!signature || typeof signature !== "string" || !Number.isFinite(payload.expiresAt)) {
    return { valid: false, reason: "missing_signature" };
  }

  if (nowMs > payload.expiresAt) {
    return { valid: false, reason: "expired" };
  }

  const expected = createUploadSignature(payload);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: "invalid_signature" };
  }

  return { valid: true };
}
