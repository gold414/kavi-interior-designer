/**
 * Privacy-Conscious First-Party + Plausible Event & Attribution Helper.
 *
 * Canonical Events:
 * page_view, call_click, whatsapp_click, estimate_started, estimate_completed,
 * enquiry_submitted, chat_opened, chat_message, chat_enquiry_created,
 * voice_used, photo_uploaded, 3d_opened, project_viewed, web_vital
 *
 * Zero cookies. Stores coarse anonymous sessionId and first-touch UTM/referrer in sessionStorage.
 */

export type EventProperties = Record<string, string | number | boolean | null | undefined>;

export interface AttributionData {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPage?: string;
}

const ATTRIBUTION_KEY = "kavi_attribution_v1";
const SESSION_KEY = "kavi_analytics_sid_v1";

function getSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `s_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function detectDeviceType(): "mobile" | "desktop" | "tablet" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function captureAttributionOnLoad(): AttributionData {
  if (typeof window === "undefined") return {};
  try {
    const existingRaw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    const existing: AttributionData = existingRaw ? JSON.parse(existingRaw) : {};

    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || existing.utmSource;
    const utmMedium = params.get("utm_medium") || existing.utmMedium;
    const utmCampaign = params.get("utm_campaign") || existing.utmCampaign;

    const rawRef = document.referrer || "";
    const externalRef =
      rawRef && !rawRef.includes(window.location.hostname) ? rawRef : existing.referrer;

    const updated: AttributionData = {
      utmSource: utmSource || undefined,
      utmMedium: utmMedium || undefined,
      utmCampaign: utmCampaign || undefined,
      referrer: externalRef || undefined,
      landingPage: existing.landingPage || window.location.pathname,
    };

    window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}

export function getStoredAttribution(): AttributionData {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    return raw ? JSON.parse(raw) : captureAttributionOnLoad();
  } catch {
    return {};
  }
}

export function track(eventName: string, props?: EventProperties): void {
  if (typeof window === "undefined") return;

  if (process.env.NODE_ENV === "development") {
    console.log(`📊 [Analytics] ${eventName}`, props || {});
  }

  // Normalize legacy event aliases onto canonical KPI event names cleanly
  const aliasMap: Record<string, string> = {
    click_call_button: "call_click",
    click_whatsapp_button: "whatsapp_click",
    click_whatsapp: "whatsapp_click",
    submit_home_enquiry: "enquiry_submitted",
    photo_ideas_uploaded: "photo_uploaded",
    photo_ideas_enquiry_submitted: "enquiry_submitted",
    kitchen_3d_initialized: "3d_opened",
  };
  const canonicalName = aliasMap[eventName] || eventName;

  const attribution = getStoredAttribution();
  const locale = window.location.pathname.startsWith("/ta") ? "ta" : "en";

  const payload = {
    eventName: canonicalName,
    sessionId: getSessionId(),
    deviceType: detectDeviceType(),
    path: window.location.pathname,
    locale,
    ...attribution,
    props: props || {},
  };

  // First-party beacon transport (respects privacy, zero third-party cookies)
  try {
    const json = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/analytics", new Blob([json], { type: "application/json" }));
    } else {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: json,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Never break UI interactions on analytics failure
  }

  // Optional external Plausible Analytics integration (recommended zero-cookie script)
  interface WindowWithAnalytics extends Window {
    plausible?: (event: string, options?: { props: EventProperties }) => void;
    gtag?: (command: string, action: string, params?: EventProperties) => void;
  }

  const win = window as WindowWithAnalytics;
  if (typeof win.plausible === "function") {
    win.plausible(canonicalName, { props: props || {} });
  }
  if (typeof win.gtag === "function") {
    win.gtag("event", canonicalName, props);
  }
}

export function trackCallClick(source: string): void {
  track("call_click", { source });
}

export function trackWhatsAppClick(source: string): void {
  track("whatsapp_click", { source });
}

export function trackEstimateClick(source: string): void {
  track("estimate_started", { source });
}
