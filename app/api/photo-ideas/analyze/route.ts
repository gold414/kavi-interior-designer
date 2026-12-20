import { NextResponse } from "next/server";
import { analyzeRoomPhoto } from "@/lib/photo-ideas/analyze";
import { attachAnalysisToPhoto, verifyRoomPhotoAccess } from "@/lib/photo-ideas/storage";
import { isConceptPilotEnabled } from "@/lib/photo-ideas/pilot";
import { checkRateLimit, isKillSwitchActive } from "@/lib/ai/rate-limit";

export async function POST(req: Request) {
  try {
    const kill = isKillSwitchActive();
    if (kill.active) {
      return NextResponse.json(
        {
          error: kill.reason || "AI analysis temporarily paused. Please contact our team directly.",
        },
        { status: 503 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "photo_analyze_ip";
    const rateCheck = checkRateLimit(`analyze_${ip}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait before analyzing another photo." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const uploadId = String(body.uploadId || "");
    const token = String(body.token || "");
    const locale: "en" | "ta" = body.locale === "ta" ? "ta" : "en";
    const roomHint = body.roomHint ? String(body.roomHint) : undefined;
    const userNotes = body.userNotes ? String(body.userNotes) : undefined;

    const photo = verifyRoomPhotoAccess(uploadId, token);
    if (!photo) {
      return NextResponse.json(
        { error: "Uploaded photo not found, deleted, or retention period expired." },
        { status: 404 }
      );
    }

    const { analysis, isMock } = await analyzeRoomPhoto({
      buffer: photo.buffer,
      mimeType: photo.mimeType,
      locale,
      roomHint,
      userNotes,
      fileNameHint: photo.originalFileNameHint,
      isBlankOrUniform: photo.sizeBytes < 4500,
    });

    attachAnalysisToPhoto(photo.id, analysis);

    return NextResponse.json({
      success: true,
      uploadId: photo.id,
      analysis,
      isMock,
      pilotConceptEnabled: isConceptPilotEnabled(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to analyze room photo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
