import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getAdminLeads, isUncontactedOverdue } from "@/lib/db/leads";
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABELS } from "@/lib/enquiry-status";

interface LeadsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    service?: string;
    city?: string;
    propertyType?: string;
    source?: string;
    assignedTo?: string;
    dueTodayOnly?: string;
    sort?: "newest" | "followup_due";
  }>;
}

export default async function AdminLeadsPage({ searchParams }: LeadsPageProps) {
  // Enforce server-side permissions: team role is strictly rejected!
  await requireAuth(["owner", "manager"]);

  const params = await searchParams;
  const leads = getAdminLeads({
    ...params,
    dueTodayOnly: params.dueTodayOnly === "true",
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-900 border-blue-200",
    contacted: "bg-purple-100 text-purple-900 border-purple-200",
    site_visit_scheduled: "bg-amber-100 text-amber-900 border-amber-200",
    measurement_done: "bg-indigo-100 text-indigo-900 border-indigo-200",
    quotation_sent: "bg-cyan-100 text-cyan-900 border-cyan-200",
    follow_up: "bg-orange-100 text-orange-900 border-orange-200",
    approved: "bg-emerald-100 text-emerald-900 border-emerald-200",
    project_started: "bg-teal-100 text-teal-900 border-teal-200",
    completed: "bg-stone-200 text-stone-900 border-stone-300",
    lost: "bg-red-100 text-red-900 border-red-200",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Dashboard
            </Link>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-stone-900 mt-1">
            Leads & Enquiries Management
          </h1>
          <p className="text-xs text-stone-500">
            {leads.length} customer records found matching your filters.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <form
        method="GET"
        className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Search Query */}
          <div className="sm:col-span-2">
            <input
              type="text"
              name="search"
              defaultValue={params.search || ""}
              placeholder="Search by name, phone, locality..."
              className="w-full h-10 px-3 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              name="status"
              defaultValue={params.status || "all"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="all">All Statuses</option>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ENQUIRY_STATUS_LABELS[s]?.en}
                </option>
              ))}
            </select>
          </div>

          {/* Service Filter */}
          <div>
            <select
              name="service"
              defaultValue={params.service || "all"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="all">All Services</option>
              <option value="modular-kitchens">Modular Kitchens</option>
              <option value="wardrobes">Wardrobes & Storage</option>
              <option value="false-ceilings">False Ceilings & Lighting</option>
              <option value="tv-units">TV Units & Showcases</option>
              <option value="residential-interiors">Residential Interiors</option>
              <option value="commercial-interiors">Commercial Interiors</option>
              <option value="painting">Painting & Finishes</option>
            </select>
          </div>

          {/* Property Type Filter */}
          <div>
            <select
              name="propertyType"
              defaultValue={params.propertyType || "all"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="all">All Property Types</option>
              <option value="house">House / Villa</option>
              <option value="apartment">Apartment / Flat</option>
              <option value="office">Corporate Office</option>
              <option value="shop">Retail Shop</option>
              <option value="showroom">Showroom</option>
            </select>
          </div>

          {/* City Filter */}
          <div>
            <select
              name="city"
              defaultValue={params.city || "all"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="all">All Cities</option>
              <option value="Chennai">Chennai</option>
              <option value="Coimbatore">Coimbatore</option>
              <option value="Madurai">Madurai</option>
              <option value="Trichy">Trichy</option>
              <option value="Salem">Salem</option>
              <option value="Erode">Erode</option>
              <option value="Tirunelveli">Tirunelveli</option>
            </select>
          </div>

          {/* Source Filter */}
          <div>
            <select
              name="source"
              defaultValue={params.source || "all"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="all">All Sources</option>
              <option value="Website Form">Website Form</option>
              <option value="Phone Call">Phone Call</option>
              <option value="Direct WhatsApp">Direct WhatsApp</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <select
              name="sort"
              defaultValue={params.sort || "newest"}
              className="w-full h-10 px-2.5 bg-stone-50 border border-stone-300 rounded-md text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e] focus:bg-white"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="followup_due">Sort: Follow-up Due Soonest</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Badges */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-100">
          <span className="text-[11px] font-semibold text-stone-500">Quick Filters:</span>
          <Link
            href="/admin/leads?dueTodayOnly=true"
            className={`text-[11px] font-semibold px-2 py-0.5 rounded border transition ${
              params.dueTodayOnly === "true"
                ? "bg-amber-100 text-amber-900 border-amber-300 font-bold"
                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
            }`}
          >
            ⚡ Follow-Ups Due Today
          </Link>
          <Link
            href="/admin/leads?status=new"
            className={`text-[11px] font-semibold px-2 py-0.5 rounded border transition ${
              params.status === "new"
                ? "bg-blue-100 text-blue-900 border-blue-300 font-bold"
                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
            }`}
          >
            🔵 New Uncontacted
          </Link>
          <Link
            href="/admin/leads?status=site_visit_scheduled"
            className={`text-[11px] font-semibold px-2 py-0.5 rounded border transition ${
              params.status === "site_visit_scheduled"
                ? "bg-purple-100 text-purple-900 border-purple-300 font-bold"
                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
            }`}
          >
            📍 Site Visits Scheduled
          </Link>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Link href="/admin/leads" className="text-xs text-stone-500 hover:text-stone-800">
            Clear all filters
          </Link>
          <button
            type="submit"
            className="px-4 py-2 bg-[#5c3d2e] hover:bg-[#4a3022] text-white rounded-md text-xs font-semibold shadow transition"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {/* Leads Card Grid (Optimized for 360px viewport on budget Android phones) */}
      {leads.length === 0 ? (
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-stone-700">
            No enquiries match your current filters.
          </p>
          <p className="text-xs text-stone-500">
            Try clearing the search or changing the status filter.
          </p>
          <Link
            href="/admin/leads"
            className="inline-block px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium rounded-md mt-2 transition"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {leads.map((lead) => {
            const isOverdue = isUncontactedOverdue(lead);
            const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
            const waText = encodeURIComponent(
              `Vanakkam ${lead.customerName}, this is Kavi from Kavi Interior Designer. I am contacting you regarding your ${lead.propertyType} interior enquiry.`
            );

            return (
              <div
                key={lead.id}
                className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 shadow-sm space-y-3 hover:border-[#5c3d2e] transition flex flex-col justify-between"
              >
                {/* Header Information */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="font-serif font-bold text-base text-stone-900 hover:text-[#5c3d2e] hover:underline"
                        >
                          {lead.customerName}
                        </Link>
                        <span className="text-xs text-stone-400">&bull;</span>
                        <span className="text-xs font-medium text-stone-600 capitalize">
                          {lead.city}
                        </span>
                        {lead.source?.startsWith("ai_chat") && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" />
                            Quanta AI Lead
                          </span>
                        )}
                        {lead.source === "ai_photo" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-200">
                            📷 Room Photo AI Lead
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-500 font-mono mt-0.5 flex items-center gap-2 flex-wrap">
                        <span>{lead.phone}</span>
                        <span className="text-[10px] font-sans bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded border border-stone-200">
                          Src: {lead.source}
                          {lead.utmSource ? ` (${lead.utmSource})` : ""}
                        </span>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
                        statusColors[lead.status] || "bg-stone-100 text-stone-700 border-stone-200"
                      }`}
                    >
                      {ENQUIRY_STATUS_LABELS[lead.status]?.en || lead.status}
                    </span>
                  </div>

                  {/* 2-Hour Alert Banner */}
                  {isOverdue && (
                    <div className="bg-red-50 border border-red-200 text-red-800 text-[11px] font-bold px-2.5 py-1 rounded flex items-center gap-1.5">
                      <span>⚠️ Uncontacted (&gt; 2h): Customer waiting for initial callback</span>
                    </div>
                  )}

                  {/* Property Details */}
                  <div className="flex items-center gap-2 text-xs text-stone-600 flex-wrap">
                    <span className="bg-stone-100 px-2 py-0.5 rounded capitalize">
                      {lead.propertyType}
                    </span>
                    {lead.rooms && (
                      <span className="bg-stone-100 px-2 py-0.5 rounded">{lead.rooms}</span>
                    )}
                    {lead.budgetBand && (
                      <span className="bg-stone-100 px-2 py-0.5 rounded font-mono text-stone-800">
                        {lead.budgetBand}
                      </span>
                    )}
                  </div>

                  {/* Message Snippet */}
                  {lead.message && (
                    <p className="text-xs text-stone-600 line-clamp-2 bg-stone-50 p-2 rounded border border-stone-100 italic">
                      &ldquo;{lead.message}&rdquo;
                    </p>
                  )}

                  {/* Lost Reason if applicable */}
                  {lead.status === "lost" && lead.lostReason && (
                    <div className="text-xs text-red-700 bg-red-50 p-2 rounded border border-red-100">
                      <strong>Lost Reason:</strong> {lead.lostReason}
                    </div>
                  )}
                </div>

                {/* Footer Actions (Touch Friendly >= 48px) */}
                <div className="pt-2 border-t border-stone-100 space-y-2">
                  <div className="flex items-center gap-2">
                    {/* Big Call Button */}
                    <a
                      href={`tel:${lead.phone}`}
                      className="flex-1 h-12 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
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

                    {/* Big WhatsApp Button */}
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-12 bg-[#25d366] hover:bg-[#1da851] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.97.531 1.93.813 2.796.814 3.183 0 5.768-2.586 5.768-5.766 0-3.18-2.585-5.767-5.768-5.767zm7.424 5.766c0 4.095-3.332 7.426-7.424 7.426-.957 0-1.897-.246-2.731-.692l-4.708 1.235 1.257-4.591c-.496-.867-.757-1.854-.757-2.868 0-4.095 3.332-7.426 7.424-7.426 4.095 0 7.424 3.331 7.424 7.426z" />
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="w-full h-10 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-semibold flex items-center justify-center transition border border-stone-200"
                  >
                    Manage Lead & Status &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
