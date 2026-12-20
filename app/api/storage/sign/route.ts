import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/permissions";
import { createUploadSignature } from "@/lib/storage/signing";
import crypto from "node:crypto";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_PHOTO_BYTES = 20 * 1024 * 1024; // 20 MB (compressed on phone)
const MAX_DOC_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized: Please sign in." }, { status: 401 });
    }

    if (!canAccess(session.user.role, "projects", "update")) {
      return NextResponse.json({ error: "Forbidden: Insufficient privileges." }, { status: 403 });
    }

    const body = await req.json();
    const { fileName, fileType, fileSize, purpose } = body;

    if (!fileName || !fileType || typeof fileSize !== "number") {
      return NextResponse.json({ error: "Invalid upload request parameters." }, { status: 400 });
    }

    const isVideo = fileType.startsWith("video/");
    if (isVideo && fileSize > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        {
          error: `Video size (${(fileSize / (1024 * 1024)).toFixed(1)} MB) exceeds 50MB limit. Please trim clip or record at 1080p.`,
        },
        { status: 400 }
      );
    }

    const maxLimit = isVideo
      ? MAX_VIDEO_BYTES
      : purpose === "document"
        ? MAX_DOC_BYTES
        : MAX_PHOTO_BYTES;
    if (fileSize > maxLimit) {
      return NextResponse.json(
        {
          error: `File exceeds maximum allowed limit of ${(maxLimit / (1024 * 1024)).toFixed(0)} MB.`,
        },
        { status: 400 }
      );
    }

    const ext = fileName.split(".").pop()?.toLowerCase() || "bin";
    const safeUUID = crypto.randomUUID();
    const storageKey = `projects/${purpose || "media"}/${safeUUID}.${ext}`;
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15-minute signed URL expiry

    // Cryptographic signature token with expiry for upload authorization
    const uploadSignature = createUploadSignature({
      storageKey,
      fileSize,
      userId: session.user.id,
      expiresAt,
    });

    return NextResponse.json({
      success: true,
      storageKey,
      uploadUrl: "/api/storage/upload",
      signature: uploadSignature,
      expiresAt,
      maxSizeBytes: maxLimit,
      userId: session.user.id,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to sign upload URL.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
