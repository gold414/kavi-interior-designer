import Link from "next/link";
import { requireAuth } from "@/lib/auth/permissions";
import { computeBusinessKPIs } from "@/lib/kpi/compute";

export default async function AdminAnalyticsPage() {
  await requireAuth(["owner", "manager"]);
  const kpi = computeBusinessKPIs();

  const funnelStages = [
    { label: "1. Total Enquiries", count: kpi.funnel.enquiry, color: "bg-[#5c3d2e]" },
    { label: "2. Contacted by Team", count: kpi.funnel.contacted, color: "bg-blue-700" },
    { label: "3. Site Visit / Measured", count: kpi.funnel.siteVisit, color: "bg-amber-600" },
    { label: "4. Quotation Sent", count: kpi.funnel.quoteSent, color: "bg-indigo-600" },
    { label: "5. Approved Work Order", count: kpi.funnel.approved, color: "bg-emerald-700" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e7e0d8] pb-4">
        <div>
          <Link href="/admin" className="text-xs text-stone-500 hover:text-stone-800">
            &larr; Dashboard
          </Link>
          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">
            Business KPIs &amp; Conversion Analytics
          </h1>
          <p className="text-xs text-stone-500">
            Live attribution, sales funnel, manually verified project revenue, and field Core Web
            Vitals.
          </p>
        </div>

        <Link
          href="/admin/leads"
          className="px-4 py-2 bg-[#5c3d2e] text-white text-xs font-semibold rounded-lg shadow-xs hover:bg-[#4a3022] transition self-start"
        >
          Manage Leads &rarr;
        </Link>
      </div>

      {/* Baseline Guard Notice (Zero premature targets rule) */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-950 flex items-center justify-between gap-2">
        <span>
          <strong>📊 Baseline Mode:</strong> {kpi.baselineStatus.notice}
        </span>
        <span className="text-[10px] font-mono uppercase bg-amber-100 px-2 py-0.5 rounded border border-amber-300 shrink-0">
          No Targets Set Yet
        </span>
      </div>

      {/* Top Row KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Enquiries Per Week */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-stone-500">Enquiries (This Week)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-stone-900">
              {kpi.enquiriesPerWeek.currentWeek}
            </span>
            <span className="text-xs font-mono text-stone-500">
              ({kpi.enquiriesPerWeek.trendDelta >= 0 ? "+" : ""}
              {kpi.enquiriesPerWeek.trendDelta} vs last wk)
            </span>
          </div>
          <p className="text-[11px] text-stone-500">
            Enquiry Rate:{" "}
            <strong>
              {kpi.enquiryRatePercent !== null ? `${kpi.enquiryRatePercent}%` : "Awaiting visits"}
            </strong>
          </p>
        </div>

        {/* Quote Acceptance Rate */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-stone-500">Quote Acceptance Rate</span>
          <div className="text-3xl font-bold text-stone-900">
            {kpi.quoteAcceptanceRatePercent !== null ? `${kpi.quoteAcceptanceRatePercent}%` : "N/A"}
          </div>
          <p className="text-[11px] text-stone-500">
            {kpi.quoteCounts.approved} approved of {kpi.quoteCounts.totalIssued} issued quotes
          </p>
        </div>

        {/* Work Orders & Revenue */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-stone-500">
            Website Work Orders &amp; Revenue
          </span>
          <div className="text-2xl font-bold text-emerald-800 font-mono">
            ₹{kpi.workOrdersAndRevenue.websiteAttributedRevenueInr.toLocaleString("en-IN")}
          </div>
          <p className="text-[11px] text-stone-500">
            {kpi.workOrdersAndRevenue.websiteLeadWorkOrders} website work order(s) &bull; Total
            entered: ₹{kpi.workOrdersAndRevenue.totalEnteredRevenueInr.toLocaleString("en-IN")}
          </p>
        </div>

        {/* AI Chat Conversion */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-stone-500">AI Chat to Enquiry</span>
          <div className="text-3xl font-bold text-purple-900">
            {kpi.aiChatToEnquiry.conversionPercent !== null
              ? `${kpi.aiChatToEnquiry.conversionPercent}%`
              : `${kpi.aiChatToEnquiry.chatEnquiriesCreated} leads`}
          </div>
          <p className="text-[11px] text-stone-500">
            {kpi.aiChatToEnquiry.chatOpenedCount} chats opened &bull;{" "}
            {kpi.aiChatToEnquiry.chatMessagesCount} msgs
          </p>
        </div>
      </div>

      {/* Funnel + Visitors by Device */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funnel */}
        <div className="lg:col-span-7 bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Lead Conversion Funnel
            </h2>
            <span className="text-[11px] text-stone-500">Cumulative progression</span>
          </div>

          <div className="space-y-3">
            {funnelStages.map((stage) => {
              const pct =
                kpi.funnel.enquiry > 0 ? Math.round((stage.count / kpi.funnel.enquiry) * 100) : 0;
              return (
                <div key={stage.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-stone-800">{stage.label}</span>
                    <span className="font-mono font-bold text-stone-900">
                      {stage.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${stage.color} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Weekly Enquiries Mini Trend */}
          <div className="pt-3 border-t border-stone-100">
            <span className="text-xs font-bold text-stone-700 block mb-2">
              Enquiries Trend (4 Weeks)
            </span>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {kpi.enquiriesPerWeek.weeklyBuckets.map((b) => (
                <div key={b.label} className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <div className="text-base font-bold text-[#5c3d2e]">{b.count}</div>
                  <div className="text-[10px] text-stone-500">{b.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Visitors by Device & Engagement Clicks */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Visitors by Device
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <div className="text-lg font-bold text-stone-900">
                  {kpi.visitorsByDevice.mobile}
                </div>
                <div className="text-[11px] text-stone-500">Mobile</div>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <div className="text-lg font-bold text-stone-900">
                  {kpi.visitorsByDevice.desktop}
                </div>
                <div className="text-[11px] text-stone-500">Desktop</div>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <div className="text-lg font-bold text-stone-900">
                  {kpi.visitorsByDevice.tablet}
                </div>
                <div className="text-[11px] text-stone-500">Tablet</div>
              </div>
            </div>
            <p className="text-[11px] text-stone-500">
              Total Unique Sessions: <strong>{kpi.visitorsByDevice.totalUniqueSessions}</strong>{" "}
              &bull; Page Views: <strong>{kpi.visitorsByDevice.totalPageViews}</strong>
            </p>
          </div>

          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Call, WhatsApp &amp; Feature Engagement
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between p-2 rounded bg-blue-50/70 border border-blue-200">
                <span className="font-medium text-blue-900">Call Clicks</span>
                <span className="font-mono font-bold">{kpi.directClicks.callClicks}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-emerald-50/70 border border-emerald-200">
                <span className="font-medium text-emerald-900">WhatsApp Clicks</span>
                <span className="font-mono font-bold">{kpi.directClicks.whatsappClicks}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200">
                <span>Estimates Done</span>
                <span className="font-mono font-bold">
                  {kpi.directClicks.estimateCompleted} / {kpi.directClicks.estimateStarted}
                </span>
              </div>
              <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200">
                <span>Room Photos</span>
                <span className="font-mono font-bold">{kpi.directClicks.photoUploaded}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200">
                <span>3D Kitchen Opened</span>
                <span className="font-mono font-bold">{kpi.directClicks.threeDOpened}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200">
                <span>Projects Viewed</span>
                <span className="font-mono font-bold">{kpi.directClicks.projectViewed}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Source Breakdown + Core Web Vitals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
            Lead Source &amp; UTM Attribution Breakdown
          </h2>
          <div className="space-y-2 text-xs">
            {kpi.sourceBreakdown.map((item) => (
              <div
                key={item.source}
                className="flex items-center justify-between p-2 rounded bg-stone-50 border border-stone-200"
              >
                <span className="font-mono font-semibold text-stone-800">{item.source}</span>
                <span className="font-bold text-[#5c3d2e]">
                  {item.count} ({item.sharePercent}%)
                </span>
              </div>
            ))}
          </div>

          {kpi.utmSourceBreakdown.length > 0 && (
            <div className="pt-2 border-t border-stone-100 space-y-1.5">
              <span className="text-[11px] font-bold text-stone-500 uppercase">
                UTM / Referrer Origin
              </span>
              {kpi.utmSourceBreakdown.map((u) => (
                <div key={u.utmSource} className="flex justify-between text-xs text-stone-700">
                  <span>{u.utmSource}</span>
                  <span className="font-mono font-bold">{u.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
            Core Web Vitals Field Monitoring ({kpi.webVitals.samplesCount} samples)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-base font-bold font-mono text-stone-900">
                {kpi.webVitals.lcpMsAvg !== null ? `${kpi.webVitals.lcpMsAvg}ms` : "—"}
              </div>
              <div className="text-[10px] text-stone-500">Avg LCP (&le;2.5s)</div>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-base font-bold font-mono text-stone-900">
                {kpi.webVitals.clsAvg !== null ? kpi.webVitals.clsAvg : "—"}
              </div>
              <div className="text-[10px] text-stone-500">Avg CLS (&le;0.1)</div>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-base font-bold font-mono text-stone-900">
                {kpi.webVitals.fcpMsAvg !== null ? `${kpi.webVitals.fcpMsAvg}ms` : "—"}
              </div>
              <div className="text-[10px] text-stone-500">Avg FCP (&le;1.8s)</div>
            </div>
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
              <div className="text-base font-bold font-mono text-stone-900">
                {kpi.webVitals.ttfbMsAvg !== null ? `${kpi.webVitals.ttfbMsAvg}ms` : "—"}
              </div>
              <div className="text-[10px] text-stone-500">Avg TTFB (&le;800ms)</div>
            </div>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Collected zero-cookie via native browser <code>PerformanceObserver</code>. Zero external
            heavy scripts loaded on 4G devices.
          </p>
        </div>
      </div>
    </div>
  );
}
