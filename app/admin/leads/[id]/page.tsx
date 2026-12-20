import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getAdminLeadById } from "@/lib/db/leads";
import { ENQUIRY_STATUS_LABELS } from "@/lib/enquiry-status";
import { LeadActionPanels } from "@/components/admin/lead-action-panels";
import { createProjectFromLeadAction } from "@/app/actions/admin-projects";

interface LeadDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminLeadDetailPage({ params }: LeadDetailPageProps) {
  // Strictly enforce server-side permission (owner or manager)
  await requireAuth(["owner", "manager"]);

  const { id } = await params;
  const lead = getAdminLeadById(id);

  if (!lead) {
    notFound();
  }

  const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
  const waText = encodeURIComponent(
    `Vanakkam ${lead.customerName}, this is Kavi Interior Designer. I am following up on your ${lead.propertyType} project.`
  );

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin/leads" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Back to Leads List
            </Link>
          </div>
          <div className="flex items-center gap-2.5 mt-1 flex-wrap">
            <h1 className="text-2xl font-bold font-serif text-stone-900">{lead.customerName}</h1>
            {lead.source?.startsWith("ai_chat") && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-purple-100 text-purple-900 border border-purple-300 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                Quanta AI Lead
              </span>
            )}
            {lead.source === "ai_photo" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-teal-100 text-teal-900 border border-teal-300 shadow-xs">
                📷 Room Photo AI Lead
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500">
            Source: <strong>{lead.source}</strong>
            {lead.utmSource
              ? ` • UTM: ${lead.utmSource}${lead.utmMedium ? `/${lead.utmMedium}` : ""}`
              : ""}
            {lead.referrer ? ` • Ref: ${lead.referrer}` : ""} &bull; Received on{" "}
            {new Date(lead.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        {/* Current Status Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-stone-500">Current Status:</span>
          <span className="px-3 py-1 bg-[#5c3d2e] text-white text-xs font-bold rounded-md shadow-sm">
            {ENQUIRY_STATUS_LABELS[lead.status]?.en || lead.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Customer Details & AI/Estimator summaries */}
        <div className="lg:col-span-1 space-y-4">
          {/* Contact Card */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Customer Contact
            </h2>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Full Name
                </span>
                <span className="font-semibold text-stone-900">{lead.customerName}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Primary Phone
                </span>
                <span className="font-mono font-bold text-stone-900">{lead.phone}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  City / Location
                </span>
                <span className="font-semibold text-stone-900">{lead.city}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Assigned Representative
                </span>
                <span className="font-semibold text-stone-900">
                  {lead.assignedToName || "Kavi (Proprietor)"}
                </span>
              </div>
            </div>

            {/* Quick Contact Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <a
                href={`tel:${lead.phone}`}
                className="h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
              >
                <span>Call</span>
              </a>
              <a
                href={`https://wa.me/${cleanPhone}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 bg-[#25d366] hover:bg-[#1da851] text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
              >
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Project Specifications */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Project Scope
            </h2>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Property
                </span>
                <span className="font-semibold text-stone-900 capitalize">{lead.propertyType}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">Rooms</span>
                <span className="font-semibold text-stone-900">{lead.rooms || "N/A"}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Scope / Size
                </span>
                <span className="font-semibold text-stone-900">
                  {lead.approxSize || "To be measured"}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-bold">
                  Budget Band
                </span>
                <span className="font-semibold text-stone-900">
                  {lead.budgetBand || "Flexible"}
                </span>
              </div>
            </div>

            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-bold mb-1">
                Services Requested
              </span>
              <div className="flex flex-wrap gap-1">
                {lead.servicesRequested.map((s) => (
                  <span
                    key={s}
                    className="text-[11px] bg-stone-100 text-stone-800 px-2 py-0.5 rounded font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
              <Link
                href={`/admin/quotations/new?leadId=${lead.id}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition shadow-xs"
              >
                <span>📝</span>
                <span>Create Itemized Quotation</span>
              </Link>

              <form action={createProjectFromLeadAction}>
                <input type="hidden" name="leadId" value={lead.id} />
                <input type="hidden" name="customerName" value={lead.customerName} />
                <input type="hidden" name="customerPhone" value={lead.phone} />
                <input type="hidden" name="city" value={lead.city} />
                <input type="hidden" name="propertyType" value={lead.propertyType} />
                <input
                  type="hidden"
                  name="serviceId"
                  value={lead.servicesRequested[0] || "residential"}
                />
                <input
                  type="hidden"
                  name="title"
                  value={`${lead.customerName} — ${lead.servicesRequested[0] || "Interior Work"}`}
                />
                <input type="hidden" name="teamLead" value="Murugan (Lead Carpenter Team A)" />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-lg transition shadow-xs"
                >
                  <span>🔨</span>
                  <span>Initialize Project &amp; Assign Team</span>
                </button>
              </form>
            </div>

            {lead.message && (
              <div className="pt-2">
                <span className="text-stone-400 block text-[10px] uppercase font-bold mb-1">
                  Customer Inquiry Message
                </span>
                <p className="text-xs text-stone-700 bg-stone-50 p-2.5 rounded border border-stone-200">
                  &ldquo;{lead.message}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Estimator & AI Summary if present */}
          {(lead.estimatorResult ||
            lead.aiChatSummary ||
            lead.chosenStyle ||
            lead.source?.startsWith("ai_chat") ||
            lead.source === "ai_photo") && (
            <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <span>
                  {lead.source === "ai_photo"
                    ? "📷 Room Photo AI Insights & Preferences"
                    : "🤖 Quanta AI & Estimator Insights"}
                </span>
              </h2>

              {lead.chosenStyle && (
                <div className="text-xs bg-teal-50 border border-teal-200 rounded-lg p-2.5">
                  <span className="text-teal-800 font-semibold block">
                    Selected Preliminary Style Direction:
                  </span>
                  <span className="font-bold text-teal-950">{lead.chosenStyle}</span>
                </div>
              )}

              {lead.estimatorResult && (
                <div className="text-xs space-y-1">
                  <span className="text-purple-800 font-semibold block">
                    Pre-Contact Estimator Calculation:
                  </span>
                  <div className="text-sm font-bold text-stone-900 font-mono">
                    ₹{lead.estimatorResult.low.toLocaleString("en-IN")} &mdash; ₹
                    {lead.estimatorResult.high.toLocaleString("en-IN")}
                  </div>
                  <p className="text-[11px] text-stone-600">{lead.estimatorResult.summary}</p>
                </div>
              )}

              {(lead.aiChatSummary ||
                lead.source?.startsWith("ai_chat") ||
                lead.source === "ai_photo") && (
                <div className="text-xs space-y-1.5 pt-1 border-t border-purple-200/60">
                  <span className="text-purple-900 font-bold block flex items-center justify-between">
                    <span>
                      {lead.source === "ai_photo"
                        ? "AI Photo Observations & Customer Details"
                        : "Captured Conversation Summary"}
                    </span>
                    <span className="text-[10px] text-purple-600 font-normal">
                      Quanta Assistant
                    </span>
                  </span>
                  <p className="text-xs text-stone-700 bg-white p-3 rounded-lg border border-purple-100 leading-relaxed whitespace-pre-wrap">
                    {lead.aiChatSummary ||
                      lead.message ||
                      "Customer engaged with Quanta AI and requested follow-up from Kavi's team."}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Uploaded Reference Photos & Floor Plans */}
          {lead.uploadedImages && lead.uploadedImages.length > 0 && (
            <div className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2 flex items-center justify-between">
                <span>Uploaded Photos ({lead.uploadedImages.length})</span>
                <span className="text-[10px] text-stone-500 font-normal">Customer attachments</span>
              </h2>

              <div className="grid grid-cols-2 gap-2">
                {lead.uploadedImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative rounded-lg overflow-hidden border border-stone-200 bg-stone-50"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={img.url}
                        alt={img.label}
                        fill
                        sizes="180px"
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
                    <div className="p-1.5 bg-white text-[10px] text-stone-700 leading-tight">
                      <span className="line-clamp-2">{img.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Status Control, Action Panels, and Audit Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Interactive Action Panels */}
          <LeadActionPanels lead={lead} />

          {/* Audit Event Timeline */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Auditable Event Timeline ({lead.events.length})
              </h2>
              <span className="text-[11px] text-stone-400">Strict chronological log</span>
            </div>

            <div className="space-y-4">
              {lead.events.map((evt, idx) => (
                <div key={evt.id || idx} className="flex gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#5c3d2e] mt-1 shrink-0"></div>
                    {idx < lead.events.length - 1 && (
                      <div className="w-0.5 bg-stone-200 flex-1 my-1"></div>
                    )}
                  </div>

                  <div className="space-y-1 flex-1 pb-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-stone-900">
                        {evt.actor}{" "}
                        <span className="text-stone-400 font-normal">
                          &bull; {evt.type.replace(/_/g, " ")}
                        </span>
                      </span>
                      <span className="text-[10px] text-stone-400 font-mono shrink-0">
                        {new Date(evt.createdAt).toLocaleString("en-IN", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="text-stone-700 bg-stone-50 p-2 rounded border border-stone-100">
                      {evt.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
