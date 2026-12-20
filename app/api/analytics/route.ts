import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/permissions";
import { getAnalyticsEvents, recordAnalyticsEvent } from "@/lib/analytics-store";

const AnalyticsPayloadSchema = z.object({
  eventName: z.enum([
    "page_view",
    "call_click",
    "whatsapp_click",
    "estimate_started",
    "estimate_completed",
    "enquiry_submitted",
    "chat_opened",
    "chat_message",
    "chat_enquiry_created",
    "voice_used",
    "photo_uploaded",
    "3d_opened",
    "project_viewed",
    "web_vital",
  ]),
  sessionId: z.string().min(1).max(80).default("anon"),
  deviceType: z.enum(["mobile", "desktop", "tablet"]).default("mobile"),
  path: z.string().max(200).default("/"),
  locale: z.enum(["en", "ta"]).default("en"),
  referrer: z.string().max(300).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
  props: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = AnalyticsPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid analytics event" }, { status: 400 });
    }

    const data = parsed.data;
    const sanitizedProps: Record<string, string | number | boolean | null | undefined> = {};
    if (data.props) {
      for (const [k, v] of Object.entries(data.props)) {
        if (
          typeof v === "string" ||
          typeof v === "number" ||
          typeof v === "boolean" ||
          v === null
        ) {
          sanitizedProps[k] = v;
        }
      }
    }

    recordAnalyticsEvent({
      eventName: data.eventName,
      sessionId: data.sessionId,
      deviceType: data.deviceType,
      path: data.path,
      locale: data.locale,
      referrer: data.referrer,
      utmSource: data.utmSource,
      utmMedium: data.utmMedium,
      utmCampaign: data.utmCampaign,
      props: sanitizedProps,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Malformed request" }, { status: 400 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session?.user || !canAccess(session.user.role, "leads", "view")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    count: getAnalyticsEvents().length,
    events: getAnalyticsEvents().slice(0, 100),
  });
}
