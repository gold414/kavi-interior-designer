import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getDashboardKPIs } from "@/lib/db/leads";

export default async function AdminDashboardPage() {
  const user = await requireAuth();

  // If role is team, render team-specific task view
  if (user.role === "team") {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-6 shadow-sm">
          <h1 className="text-xl font-bold font-serif text-stone-900">Welcome, {user.name}</h1>
          <p className="text-xs text-stone-500 mt-1">
            Role: Lead Carpenter & Site Execution &bull; Access: Assigned Projects
          </p>
        </div>

        <div className="bg-white border border-[#e7e0d8] rounded-xl p-6 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-xl">
            🔨
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Assigned Project Workspaces</h2>
            <p className="text-xs text-stone-600 max-w-md mx-auto mt-1">
              Your role is configured for on-site progress updates, measurement photo uploads, and
              carpentry task tracking.
            </p>
          </div>
          <Link
            href="/admin/projects"
            className="inline-block px-5 py-2.5 bg-[#5c3d2e] text-white text-xs font-semibold rounded-md shadow hover:bg-[#4a3022] transition"
          >
            View Assigned Projects &rarr;
          </Link>
        </div>
      </div>
    );
  }

  // Owner and Manager full operational overview
  const kpis = getDashboardKPIs();

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Search */}
      <div className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#b8860b] uppercase tracking-wider">
            Daily Operations Dashboard
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-stone-900">
            Vanakkam, {user.name}
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Role: {user.role === "owner" ? "Proprietor (Full Control)" : "Site & Leads Manager"}{" "}
            &bull;{" "}
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Quick Search */}
        <form action="/admin/leads" method="GET" className="w-full md:w-72">
          <div className="relative">
            <input
              type="text"
              name="search"
              placeholder="Search name, phone, city..."
              className="w-full h-11 pl-9 pr-3 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            />
            <svg
              className="w-4 h-4 text-stone-400 absolute left-3 top-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </form>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1 */}
        <Link
          href="/admin/leads?status=new"
          className="bg-white border border-[#e7e0d8] hover:border-[#5c3d2e] p-4 rounded-xl shadow-sm transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">New Enquiries</span>
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
            {kpis.newEnquiriesToday}
          </div>
          <span className="text-[11px] text-stone-500 group-hover:text-[#5c3d2e] mt-1 inline-block">
            View pending calls &rarr;
          </span>
        </Link>

        {/* KPI 2 */}
        <Link
          href="/admin/leads?sort=followup_due"
          className="bg-white border border-[#e7e0d8] hover:border-amber-600 p-4 rounded-xl shadow-sm transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Follow-Ups Due</span>
            {kpis.followUpsDue > 0 && (
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">
                Action Req
              </span>
            )}
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-amber-800 mt-2">
            {kpis.followUpsDue}
          </div>
          <span className="text-[11px] text-stone-500 group-hover:text-amber-800 mt-1 inline-block">
            Scheduled callbacks &rarr;
          </span>
        </Link>

        {/* KPI 3 */}
        <Link
          href="/admin/leads?status=site_visit_scheduled"
          className="bg-white border border-[#e7e0d8] hover:border-[#5c3d2e] p-4 rounded-xl shadow-sm transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Site Visits This Week</span>
            <span className="text-xs text-stone-400">📍</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
            {kpis.siteVisitsThisWeek}
          </div>
          <span className="text-[11px] text-stone-500 group-hover:text-[#5c3d2e] mt-1 inline-block">
            View site schedule &rarr;
          </span>
        </Link>

        {/* KPI 4 */}
        <Link
          href="/admin/leads?status=quotation_sent"
          className="bg-white border border-[#e7e0d8] hover:border-[#5c3d2e] p-4 rounded-xl shadow-sm transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Quotes Awaiting Reply</span>
            <span className="text-xs text-stone-400">📄</span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
            {kpis.quotesAwaitingReply}
          </div>
          <span className="text-[11px] text-stone-500 group-hover:text-[#5c3d2e] mt-1 inline-block">
            Review quotes &rarr;
          </span>
        </Link>
      </div>

      {/* Needs Action Now Section */}
      <div className="bg-white border border-[#e7e0d8] rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e7e0d8] bg-stone-50 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <span>⚡ Needs Action Now</span>
              <span className="text-xs font-semibold bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                {kpis.needsActionNow.length} pending
              </span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              High-priority leads: uncontacted enquiries, overdue reminders, and upcoming
              measurements.
            </p>
          </div>
          <Link
            href="/admin/leads"
            className="text-xs font-semibold text-[#5c3d2e] hover:underline hidden sm:inline-block"
          >
            Open All Leads &rarr;
          </Link>
        </div>

        {/* Analytics & KPI Banner */}
        <div className="px-4 sm:px-5 py-2.5 bg-amber-50/60 border-b border-amber-200/70 flex items-center justify-between text-xs">
          <span className="text-stone-700">
            Track weekly enquiries, conversion funnel, quote acceptance, and website revenue.
          </span>
          <Link
            href="/admin/analytics"
            className="font-bold text-[#5c3d2e] hover:underline shrink-0"
          >
            View Business KPIs &rarr;
          </Link>
        </div>

        {kpis.needsActionNow.length === 0 ? (
          <div className="p-8 text-center text-stone-500 text-xs">
            🎉 Great work! There are no overdue reminders or uncontacted leads at this moment.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {kpis.needsActionNow.map((item, idx) => {
              const lead = item.lead;
              const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
              const waText = encodeURIComponent(
                `Vanakkam ${lead.customerName}, this is Kavi from Kavi Interior Designer calling regarding your ${lead.propertyType} interior enquiry.`
              );

              return (
                <div
                  key={`${lead.id}-${idx}`}
                  className="p-4 hover:bg-stone-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          item.urgency === "urgent"
                            ? "bg-red-100 text-red-800 border border-red-200"
                            : "bg-amber-100 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {item.reason}
                      </span>
                      <span className="text-xs text-stone-400">&bull;</span>
                      <span className="text-xs font-medium text-stone-600">
                        {lead.city} ({lead.propertyType})
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="text-sm font-bold text-stone-900 hover:text-[#5c3d2e] hover:underline"
                      >
                        {lead.customerName}
                      </Link>
                      <span className="text-xs text-stone-500 font-mono">{lead.phone}</span>
                    </div>

                    {lead.message && (
                      <p className="text-xs text-stone-600 line-clamp-1 max-w-xl">
                        &ldquo;{lead.message}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Immediate Action Buttons (Mobile First >= 48px touch friendly) */}
                  <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                    <a
                      href={`tel:${lead.phone}`}
                      className="flex-1 sm:flex-none h-11 px-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm"
                      title="Direct Phone Call"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <span>Call</span>
                    </a>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none h-11 px-4 bg-[#25d366] hover:bg-[#1da851] text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-sm"
                      title="Direct WhatsApp"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.97.531 1.93.813 2.796.814 3.183 0 5.768-2.586 5.768-5.766 0-3.18-2.585-5.767-5.768-5.767zm7.424 5.766c0 4.095-3.332 7.426-7.424 7.426-.957 0-1.897-.246-2.731-.692l-4.708 1.235 1.257-4.591c-.496-.867-.757-1.854-.757-2.868 0-4.095 3.332-7.426 7.424-7.426 4.095 0 7.424 3.331 7.424 7.426z" />
                      </svg>
                      <span>WhatsApp</span>
                    </a>

                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="h-11 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-md text-xs font-semibold flex items-center justify-center transition border border-stone-200"
                    >
                      Details &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Action Footer Link */}
      <div className="text-center pt-2">
        <Link
          href="/admin/leads"
          className="inline-block px-6 py-3 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-semibold text-xs rounded-lg shadow transition"
        >
          View Full Leads Registry (All Categories) &rarr;
        </Link>
      </div>
    </div>
  );
}
