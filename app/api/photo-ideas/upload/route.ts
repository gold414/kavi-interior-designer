import { NextResponse } from "next/server";
import { validateRoomPhotoBuffer } from "@/lib/photo-ideas/validation";
import { saveRoomPhotoUpload } from "@/lib/photo-ideas/storage";
import { checkRateLimit } from "@/lib/ai/rate-limit";

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "photo_upload_ip";
    const rateCheck = checkRateLimit(`photo_${ip}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many photo uploads in a short time. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const consent = formData.get("consentGranted");
    if (consent !== "true") {
      return NextResponse.json(
        { error: "Explicit photo consent is required before uploading." },
        { status: 400 }
      );
    }

    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuffer);

    const validation = validateRoomPhotoBuffer(rawBuffer);
    if (
      !validation.valid ||
      !validation.sanitizedBuffer ||
      !validation.format ||
      !validation.mimeType
    ) {
      return NextResponse.json(
        { error: validation.error || "Invalid room photo upload." },
        { status: 400 }
      );
    }

    const stored = saveRoomPhotoUpload({
      buffer: validation.sanitizedBuffer,
      mimeType: validation.mimeType,
      format: validation.format,
      sizeBytes: validation.sanitizedBuffer.length,
      width: validation.width,
      height: validation.height,
      exifStripped: validation.exifStripped ?? true,
      originalFileNameHint: file.name,
    });

    return NextResponse.json({
      success: true,
      uploadId: stored.id,
      token: stored.ownerToken,
      previewUrl: `/api/photo-ideas/image/${stored.id}?token=${stored.ownerToken}`,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      width: stored.width,
      height: stored.height,
      exifStripped: stored.exifStripped,
      retentionUntil: stored.retentionUntil,
      isBlankOrUniform: validation.isBlankOrUniform ?? false,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process uploaded photo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
