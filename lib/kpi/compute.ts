import { getAdminLeads } from "@/lib/db/leads";
import { getAdminProjectsList } from "@/lib/db/admin-projects";
import { getAdminQuotationsList } from "@/lib/db/admin-quotations";
import { getAnalyticsEvents } from "@/lib/analytics-store";

export interface BusinessKPIReport {
  visitorsByDevice: {
    mobile: number;
    desktop: number;
    tablet: number;
    totalUniqueSessions: number;
    totalPageViews: number;
  };
  enquiriesPerWeek: {
    currentWeek: number;
    previousWeek: number;
    trendDelta: number;
    weeklyBuckets: Array<{ label: string; count: number }>;
  };
  enquiryRatePercent: number | null;
  sourceBreakdown: Array<{ source: string; count: number; sharePercent: number }>;
  utmSourceBreakdown: Array<{ utmSource: string; count: number }>;
  funnel: {
    enquiry: number;
    contacted: number;
    siteVisit: number;
    quoteSent: number;
    approved: number;
  };
  quoteAcceptanceRatePercent: number | null;
  quoteCounts: {
    approved: number;
    sent: number;
    rejected: number;
    totalIssued: number;
  };
  workOrdersAndRevenue: {
    totalProjects: number;
    websiteLeadWorkOrders: number;
    totalEnteredRevenueInr: number;
    websiteAttributedRevenueInr: number;
  };
  aiChatToEnquiry: {
    chatOpenedCount: number;
    chatMessagesCount: number;
    chatEnquiriesCreated: number;
    conversionPercent: number | null;
  };
  directClicks: {
    callClicks: number;
    whatsappClicks: number;
    estimateStarted: number;
    estimateCompleted: number;
    photoUploaded: number;
    threeDOpened: number;
    projectViewed: number;
  };
  webVitals: {
    lcpMsAvg: number | null;
    clsAvg: number | null;
    fcpMsAvg: number | null;
    ttfbMsAvg: number | null;
    samplesCount: number;
  };
  baselineStatus: {
    showTargets: false;
    notice: string;
  };
}

/**
 * Computes all real-time business KPIs strictly from stored leads, projects, quotations,
 * and first-party analytics events. Targets remain hidden until 6–8 weeks of real baseline exist.
 */
export function computeBusinessKPIs(): BusinessKPIReport {
  const leads = getAdminLeads();
  const projects = getAdminProjectsList();
  const quotations = getAdminQuotationsList();
  const events = getAnalyticsEvents();

  // 1. Visitors by device (unique sessionIds from page_view events)
  const sessionDeviceMap = new Map<string, "mobile" | "desktop" | "tablet">();
  let totalPageViews = 0;

  let chatOpenedCount = 0;
  let chatMessagesCount = 0;
  let chatEnquiriesFromEvents = 0;
  let callClicks = 0;
  let whatsappClicks = 0;
  let estimateStarted = 0;
  let estimateCompleted = 0;
  let photoUploaded = 0;
  let threeDOpened = 0;
  let projectViewed = 0;

  const lcpVals: number[] = [];
  const clsVals: number[] = [];
  const fcpVals: number[] = [];
  const ttfbVals: number[] = [];

  for (const ev of events) {
    if (ev.eventName === "page_view") {
      totalPageViews++;
      if (!sessionDeviceMap.has(ev.sessionId)) {
        sessionDeviceMap.set(ev.sessionId, ev.deviceType);
      }
    } else if (ev.eventName === "chat_opened") chatOpenedCount++;
    else if (ev.eventName === "chat_message") chatMessagesCount++;
    else if (ev.eventName === "chat_enquiry_created") chatEnquiriesFromEvents++;
    else if (ev.eventName === "call_click") callClicks++;
    else if (ev.eventName === "whatsapp_click") whatsappClicks++;
    else if (ev.eventName === "estimate_started") estimateStarted++;
    else if (ev.eventName === "estimate_completed") estimateCompleted++;
    else if (ev.eventName === "photo_uploaded") photoUploaded++;
    else if (ev.eventName === "3d_opened") threeDOpened++;
    else if (ev.eventName === "project_viewed") projectViewed++;
    else if (ev.eventName === "web_vital" && ev.props) {
      const m = ev.props.metric;
      const v = typeof ev.props.value === "number" ? ev.props.value : null;
      if (v !== null) {
        if (m === "LCP") lcpVals.push(v);
        else if (m === "CLS") clsVals.push(v);
        else if (m === "FCP") fcpVals.push(v);
        else if (m === "TTFB") ttfbVals.push(v);
      }
    }
  }

  let mobile = 0;
  let desktop = 0;
  let tablet = 0;
  for (const d of sessionDeviceMap.values()) {
    if (d === "mobile") mobile++;
    else if (d === "tablet") tablet++;
    else desktop++;
  }
  const totalUniqueSessions = sessionDeviceMap.size;

  // 2. Enquiries per week (last 4 7-day rolling windows)
  const now = Date.now();
  const weekMs = 7 * 24 * 3600 * 1000;
  const weeklyCounts = [0, 0, 0, 0]; // index 0 = current 7d, 1 = prior 7d, etc.

  for (const lead of leads) {
    const ageMs = now - new Date(lead.createdAt).getTime();
    if (ageMs < weekMs) weeklyCounts[0]++;
    else if (ageMs < weekMs * 2) weeklyCounts[1]++;
    else if (ageMs < weekMs * 3) weeklyCounts[2]++;
    else if (ageMs < weekMs * 4) weeklyCounts[3]++;
  }

  // 3. Enquiry Rate (%)
  const enquiryRatePercent =
    totalUniqueSessions > 0 ? Math.round((leads.length / totalUniqueSessions) * 1000) / 10 : null;

  // 4. Source & UTM Breakdown
  const sourceMap = new Map<string, number>();
  const utmMap = new Map<string, number>();
  for (const lead of leads) {
    const src = lead.source || "unknown";
    sourceMap.set(src, (sourceMap.get(src) || 0) + 1);
    const utm = lead.utmSource || (lead.referrer ? `ref:${lead.referrer}` : "direct / organic");
    utmMap.set(utm, (utmMap.get(utm) || 0) + 1);
  }

  const totalLeads = leads.length || 1;
  const sourceBreakdown = Array.from(sourceMap.entries())
    .map(([source, count]) => ({
      source,
      count,
      sharePercent: Math.round((count / totalLeads) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const utmSourceBreakdown = Array.from(utmMap.entries())
    .map(([utmSource, count]) => ({ utmSource, count }))
    .sort((a, b) => b.count - a.count);

  // 5. Cumulative Conversion Funnel across Enquiry Lifecycle
  const stageReached = {
    contacted: new Set([
      "contacted",
      "site_visit_scheduled",
      "measurement_done",
      "quotation_sent",
      "follow_up",
      "approved",
      "project_started",
      "completed",
    ]),
    siteVisit: new Set([
      "site_visit_scheduled",
      "measurement_done",
      "quotation_sent",
      "follow_up",
      "approved",
      "project_started",
      "completed",
    ]),
    quoteSent: new Set(["quotation_sent", "follow_up", "approved", "project_started", "completed"]),
    approved: new Set(["approved", "project_started", "completed"]),
  };

  let contacted = 0;
  let siteVisit = 0;
  let quoteSent = 0;
  let approved = 0;
  for (const lead of leads) {
    if (stageReached.contacted.has(lead.status)) contacted++;
    if (stageReached.siteVisit.has(lead.status)) siteVisit++;
    if (stageReached.quoteSent.has(lead.status)) quoteSent++;
    if (stageReached.approved.has(lead.status)) approved++;
  }

  // 6. Quote Acceptance Rate
  let qApproved = 0;
  let qSent = 0;
  let qRejected = 0;
  for (const q of quotations) {
    if (q.status === "approved") qApproved++;
    else if (q.status === "sent") qSent++;
    else if (q.status === "rejected") qRejected++;
  }
  const totalIssued = qApproved + qSent + qRejected;
  const quoteAcceptanceRatePercent =
    totalIssued > 0 ? Math.round((qApproved / totalIssued) * 100) : null;

  // 7. Work Orders & Manually Entered Revenue from Website Leads
  let websiteLeadWorkOrders = 0;
  let totalEnteredRevenueInr = 0;
  let websiteAttributedRevenueInr = 0;

  for (const p of projects) {
    const rev = p.contractValueInr || 0;
    totalEnteredRevenueInr += rev;
    if (p.sourceEnquiryId) {
      websiteLeadWorkOrders++;
      websiteAttributedRevenueInr += rev;
    }
  }

  // 8. AI Chat to Enquiry Conversion
  const aiLeadsStored = leads.filter((l) => l.source?.startsWith("ai_chat")).length;
  const chatEnquiriesCreated = Math.max(chatEnquiriesFromEvents, aiLeadsStored);
  const aiConvPercent =
    chatOpenedCount > 0 ? Math.round((chatEnquiriesCreated / chatOpenedCount) * 1000) / 10 : null;

  const avg = (arr: number[]) =>
    arr.length > 0 ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) / 100 : null;

  return {
    visitorsByDevice: {
      mobile,
      desktop,
      tablet,
      totalUniqueSessions,
      totalPageViews,
    },
    enquiriesPerWeek: {
      currentWeek: weeklyCounts[0],
      previousWeek: weeklyCounts[1],
      trendDelta: weeklyCounts[0] - weeklyCounts[1],
      weeklyBuckets: [
        { label: "3 Weeks Ago", count: weeklyCounts[3] },
        { label: "2 Weeks Ago", count: weeklyCounts[2] },
        { label: "Last Week", count: weeklyCounts[1] },
        { label: "This Week", count: weeklyCounts[0] },
      ],
    },
    enquiryRatePercent,
    sourceBreakdown,
    utmSourceBreakdown,
    funnel: {
      enquiry: leads.length,
      contacted,
      siteVisit,
      quoteSent,
      approved,
    },
    quoteAcceptanceRatePercent,
    quoteCounts: {
      approved: qApproved,
      sent: qSent,
      rejected: qRejected,
      totalIssued,
    },
    workOrdersAndRevenue: {
      totalProjects: projects.length,
      websiteLeadWorkOrders,
      totalEnteredRevenueInr,
      websiteAttributedRevenueInr,
    },
    aiChatToEnquiry: {
      chatOpenedCount,
      chatMessagesCount,
      chatEnquiriesCreated,
      conversionPercent: aiConvPercent,
    },
    directClicks: {
      callClicks,
      whatsappClicks,
      estimateStarted,
      estimateCompleted,
      photoUploaded,
      threeDOpened,
      projectViewed,
    },
    webVitals: {
      lcpMsAvg: avg(lcpVals),
      clsAvg: avg(clsVals),
      fcpMsAvg: avg(fcpVals),
      ttfbMsAvg: avg(ttfbVals),
      samplesCount: lcpVals.length || fcpVals.length || ttfbVals.length,
    },
    baselineStatus: {
      showTargets: false,
      notice:
        "Trend tracking active. Numeric performance targets are intentionally hidden until 6–8 weeks of real production baseline data exist.",
    },
  };
}
