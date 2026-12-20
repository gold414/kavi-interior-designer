export type AnalyticsEventName =
  | "page_view"
  | "call_click"
  | "whatsapp_click"
  | "estimate_started"
  | "estimate_completed"
  | "enquiry_submitted"
  | "chat_opened"
  | "chat_message"
  | "chat_enquiry_created"
  | "voice_used"
  | "photo_uploaded"
  | "3d_opened"
  | "project_viewed"
  | "web_vital";

export type DeviceType = "mobile" | "desktop" | "tablet";

export interface StoredAnalyticsEvent {
  id: string;
  eventName: AnalyticsEventName;
  sessionId: string;
  deviceType: DeviceType;
  path: string;
  locale: "en" | "ta";
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  props?: Record<string, string | number | boolean | null | undefined>;
  createdAt: string;
}

declare global {
  var __kaviAnalyticsEvents: StoredAnalyticsEvent[] | undefined;
}

function getStore(): StoredAnalyticsEvent[] {
  if (!globalThis.__kaviAnalyticsEvents) {
    globalThis.__kaviAnalyticsEvents = [];
  }
  return globalThis.__kaviAnalyticsEvents;
}

export function recordAnalyticsEvent(
  event: Omit<StoredAnalyticsEvent, "id" | "createdAt">
): StoredAnalyticsEvent {
  const entry: StoredAnalyticsEvent = {
    ...event,
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(entry);
  if (store.length > 5000) {
    store.length = 5000;
  }
  return entry;
}

export function getAnalyticsEvents(): StoredAnalyticsEvent[] {
  return [...getStore()];
}
