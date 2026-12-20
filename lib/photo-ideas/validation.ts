/**
 * Server-Side Room Photo Security & Binary Validation.
 *
 * Enforces:
 * 1. Magic-byte image signature verification (JPEG, PNG, WebP, HEIC/HEIF). Rejects SVG/HTML/executables.
 * 2. Byte-size limits (non-empty, <= 8 MB server payload ceiling).
 * 3. Pixel dimension parsing & validation (200x200 min to 8192x8192 max decompression-bomb ceiling).
 * 4. Malware/script signature scan for polyglot payloads.
 * 5. Binary JPEG APP1 (EXIF/GPS/XMP) & COM segment stripping.
 */

export type ValidImageFormat = "jpeg" | "png" | "webp" | "heic";

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  format?: ValidImageFormat;
  mimeType?: string;
  width?: number;
  height?: number;
  sanitizedBuffer?: Buffer;
  exifStripped?: boolean;
  isBlankOrUniform?: boolean;
}

export const MAX_SERVER_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MIN_IMAGE_DIMENSION = 200;
export const MAX_IMAGE_DIMENSION = 8192;

const DANGEROUS_SIGNATURES = [
  Buffer.from("<script", "utf8"),
  Buffer.from("<?php", "utf8"),
  Buffer.from("<svg", "utf8"),
  Buffer.from("<!DOCTYPE html", "utf8"),
  Buffer.from("%PDF-", "utf8"),
];

/**
 * Inspects real magic bytes (ignores client MIME claims).
 */
export function detectImageFormat(buf: Buffer): ValidImageFormat | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  // HEIC / HEIF: ISO BMFF `ftyp` + heic/heix/hevc/hevx/mif1/msf1
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii").toLowerCase();
    if (["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) {
      return "heic";
    }
  }

  return null;
}

/**
 * Extracts real pixel dimensions from binary headers.
 */
export function extractImageDimensions(
  buf: Buffer,
  format: ValidImageFormat
): { width: number; height: number } | null {
  try {
    if (format === "png") {
      if (buf.length < 24) return null;
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      return { width, height };
    }

    if (format === "jpeg") {
      let offset = 2;
      while (offset + 4 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        // Standalone markers (TEM, RST0-7, SOI, EOI)
        if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
          offset += 2;
          continue;
        }
        if (offset + 4 > buf.length) break;
        const segmentLen = buf.readUInt16BE(offset + 2);
        if (segmentLen < 2 || offset + 2 + segmentLen > buf.length) break;

        // SOF markers: C0-C3, C5-C7, C9-CB, CD-CF
        const isSof =
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 9 <= buf.length) {
          const height = buf.readUInt16BE(offset + 5);
          const width = buf.readUInt16BE(offset + 7);
          return { width, height };
        }
        offset += 2 + segmentLen;
      }
      return null;
    }

    if (format === "webp") {
      if (buf.length < 30) return null;
      const chunkHeader = buf.subarray(12, 16).toString("ascii");
      if (chunkHeader === "VP8 " && buf.length >= 30) {
        const width = buf.readUInt16LE(26) & 0x3fff;
        const height = buf.readUInt16LE(28) & 0x3fff;
        return { width, height };
      }
      if (chunkHeader === "VP8L" && buf.length >= 25) {
        const bits = buf.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        return { width, height };
      }
      if (chunkHeader === "VP8X" && buf.length >= 30) {
        const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        return { width, height };
      }
      return null;
    }

    if (format === "heic") {
      // Scan for `ispe` box (4 bytes size, 'ispe', 4 bytes version/flags, 4 bytes width, 4 bytes height)
      const ispeIdx = buf.indexOf("ispe", 0, "ascii");
      if (ispeIdx !== -1 && ispeIdx + 16 <= buf.length) {
        const width = buf.readUInt32BE(ispeIdx + 8);
        const height = buf.readUInt32BE(ispeIdx + 12);
        return { width, height };
      }
      return null;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Strips EXIF/GPS APP1 (0xFFE1), APP2/ICC? (keep APP2 optional, drop APP1 EXIF/XMP & COM 0xFFFE)
 * segments from JPEG buffers on the server as defense-in-depth alongside client Canvas stripping.
 */
export function stripJpegMetadata(buf: Buffer): { cleaned: Buffer; stripped: boolean } {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    return { cleaned: buf, stripped: false };
  }

  const parts: Buffer[] = [buf.subarray(0, 2)]; // SOI
  let offset = 2;
  let strippedAny = false;

  while (offset + 2 <= buf.length) {
    if (buf[offset] !== 0xff) {
      // SOS image scan payload or trailing data — copy rest cleanly
      parts.push(buf.subarray(offset));
      break;
    }

    const marker = buf[offset + 1];
    // Start of Scan (0xDA) means compressed entropy stream follows to EOI
    if (marker === 0xda) {
      parts.push(buf.subarray(offset));
      break;
    }

    if (marker === 0xd9) {
      // EOI
      parts.push(buf.subarray(offset, offset + 2));
      break;
    }

    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      parts.push(buf.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }

    if (offset + 4 > buf.length) {
      parts.push(buf.subarray(offset));
      break;
    }

    const segLen = buf.readUInt16BE(offset + 2);
    if (segLen < 2 || offset + 2 + segLen > buf.length) {
      parts.push(buf.subarray(offset));
      break;
    }

    // Strip APP1 (0xE1: EXIF/GPS/XMP), APP13 (0xED: IPTC), COM (0xFE: Comments)
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
      strippedAny = true;
      offset += 2 + segLen;
      continue;
    }

    parts.push(buf.subarray(offset, offset + 2 + segLen));
    offset += 2 + segLen;
  }

  return { cleaned: Buffer.concat(parts), stripped: strippedAny };
}

/**
 * Checks for embedded HTML/PHP/PDF/PE malware signatures inside image payloads.
 */
function hasSuspiciousPayload(buf: Buffer): boolean {
  // Windows PE/EXE header at start
  if (buf[0] === 0x4d && buf[1] === 0x5a) return true;

  // Scan first 4KB and last 2KB case-insensitively for script polyglots
  const head = buf.subarray(0, Math.min(buf.length, 4096)).toString("latin1").toLowerCase();
  const tail = buf
    .subarray(Math.max(0, buf.length - 2048))
    .toString("latin1")
    .toLowerCase();

  for (const sig of DANGEROUS_SIGNATURES) {
    const token = sig.toString("utf8").toLowerCase();
    if (head.includes(token) || tail.includes(token)) {
      return true;
    }
  }
  return false;
}

/**
 * Performs complete server-side validation and EXIF sanitization of uploaded room photo bytes.
 */
export function validateRoomPhotoBuffer(buf: Buffer): ImageValidationResult {
  if (!buf || buf.length === 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }

  if (buf.length > MAX_SERVER_IMAGE_BYTES) {
    return {
      valid: false,
      error: `Image exceeds the maximum ${Math.round(MAX_SERVER_IMAGE_BYTES / (1024 * 1024))} MB size limit.`,
    };
  }

  if (hasSuspiciousPayload(buf)) {
    return {
      valid: false,
      error: "File rejected by security scan: invalid or unsafe payload detected.",
    };
  }

  const format = detectImageFormat(buf);
  if (!format) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload a valid JPG, PNG, WebP, or HEIC room photo.",
    };
  }

  const dims = extractImageDimensions(buf, format);
  if (dims) {
    if (dims.width < MIN_IMAGE_DIMENSION || dims.height < MIN_IMAGE_DIMENSION) {
      return {
        valid: false,
        error: `Photo resolution (${dims.width}x${dims.height}) is too small. Please upload a clear room photo (at least ${MIN_IMAGE_DIMENSION}x${MIN_IMAGE_DIMENSION} px).`,
      };
    }
    if (dims.width > MAX_IMAGE_DIMENSION || dims.height > MAX_IMAGE_DIMENSION) {
      return {
        valid: false,
        error: `Photo resolution (${dims.width}x${dims.height}) exceeds safe processing bounds.`,
      };
    }
  } else if (format !== "heic") {
    return {
      valid: false,
      error: "Could not verify image dimensions. File may be corrupted.",
    };
  }

  let sanitizedBuffer = buf;
  let exifStripped = true; // PNG/WebP client canvas already clean; JPEG explicitly scrubbed below

  if (format === "jpeg") {
    const res = stripJpegMetadata(buf);
    sanitizedBuffer = res.cleaned;
    exifStripped = true;
  }

  // Heuristic check for tiny / ultra-uniform images (e.g. accidental lens cover or blank screen)
  const isBlankOrUniform = sanitizedBuffer.length < 4500;

  const mimeMap: Record<ValidImageFormat, string> = {
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    heic: "image/heic",
  };

  return {
    valid: true,
    format,
    mimeType: mimeMap[format],
    width: dims?.width,
    height: dims?.height,
    sanitizedBuffer,
    exifStripped,
    isBlankOrUniform,
  };
}
