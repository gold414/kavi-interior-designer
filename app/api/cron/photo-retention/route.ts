import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { purgeExpiredPhotoUploads } from "@/lib/photo-ideas/storage";

export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization") || "";
  const isCronAuthorized =
    !!cronSecret && cronSecret.trim() !== "" && authHeader === `Bearer ${cronSecret}`;

  if (!isCronAuthorized) {
    const session = await getSession();
    if (!session?.user || session.user.role !== "owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const result = purgeExpiredPhotoUploads();
  return NextResponse.json({
    success: true,
    ...result,
    ranAt: new Date().toISOString(),
  });
}
