import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/permissions";
import { getRoomPhotoById, verifyRoomPhotoAccess } from "@/lib/photo-ideas/storage";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";

  let photo = token ? verifyRoomPhotoAccess(id, token) : null;

  // Also allow authorized Owner / Manager viewing leads in Admin Dashboard
  if (!photo) {
    const session = await getSession();
    if (session?.user && canAccess(session.user.role, "leads", "view")) {
      photo = getRoomPhotoById(id);
    }
  }

  if (!photo) {
    return NextResponse.json({ error: "Photo not found or expired." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(photo.buffer), {
    status: 200,
    headers: {
      "Content-Type": photo.mimeType,
      "Content-Length": String(photo.buffer.length),
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${photo.id}.${photo.format === "jpeg" ? "jpg" : photo.format}"`,
      "Cache-Control": "private, max-age=300",
    },
  });
}
