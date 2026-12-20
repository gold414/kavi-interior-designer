import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getAdminProjectById } from "@/lib/db/admin-projects";
import { ProjectDetailPanels } from "@/components/admin/project-detail-panels";
import { updateProjectContractValueAction } from "@/app/actions/admin-projects";

interface AdminProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminProjectDetailPage({ params }: AdminProjectDetailPageProps) {
  const user = await requireAuth(["owner", "manager", "team"]);
  const { id } = await params;

  const project = getAdminProjectById(id);
  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin/projects" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Projects List
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-xs font-mono text-stone-500">{project.id}</span>
          </div>

          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">{project.title}</h1>

          <div className="flex items-center gap-3 mt-1 text-xs text-stone-600 flex-wrap">
            <span>
              Client: <strong>{project.customerName}</strong> ({project.customerPhone})
            </span>
            <span>&bull;</span>
            <span>
              Location: <strong>{project.city.toUpperCase()}</strong>
            </span>
            <span>&bull;</span>
            <span className="capitalize">
              Property: <strong>{project.propertyType}</strong>
            </span>
          </div>
        </div>

        {/* Status Pill & Role Badge */}
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
              project.status === "completed"
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-blue-100 text-blue-800 border border-blue-300"
            }`}
          >
            {project.status.replace("_", " ")}
          </span>

          {project.isPublished ? (
            <span className="px-2.5 py-1 bg-emerald-600 text-white rounded-md text-xs font-semibold">
              Public Portfolio
            </span>
          ) : (
            <span className="px-2.5 py-1 bg-stone-200 text-stone-700 rounded-md text-xs font-semibold">
              Private Draft
            </span>
          )}
        </div>
      </div>

      {/* Quick Team & Project Scope Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-xs space-y-1">
          <span className="text-stone-400 text-[10px] uppercase font-bold block">
            Assigned Lead
          </span>
          <span className="text-xs font-bold text-stone-900 block">{project.assignedTeamLead}</span>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-xs space-y-1">
          <span className="text-stone-400 text-[10px] uppercase font-bold block">
            Execution Timeline
          </span>
          <span className="text-xs font-bold text-stone-900 block">
            {new Date(project.startDate).toLocaleDateString()} &ndash;{" "}
            {project.targetEndDate
              ? new Date(project.targetEndDate).toLocaleDateString()
              : "Ongoing"}
          </span>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-xs space-y-1">
          <span className="text-stone-400 text-[10px] uppercase font-bold block">
            Client Consent
          </span>
          <span
            className={`text-xs font-bold block ${
              project.hasClientPermission ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {project.hasClientPermission ? "✓ Verified Consent" : "⚠️ Consent Pending"}
          </span>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-xs space-y-1">
          <span className="text-stone-400 text-[10px] uppercase font-bold block">
            Staff Documents
          </span>
          <span className="text-xs font-bold text-stone-900 block">
            {project.documents.length} Confidential File(s)
          </span>
        </div>
      </div>

      {/* Approved Contract Revenue Entry (Owner / Manager KPI Input) */}
      {(user.role === "owner" || user.role === "manager") && (
        <form
          action={updateProjectContractValueAction}
          className="bg-white border border-[#e7e0d8] p-4 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <input type="hidden" name="projectId" value={project.id} />
          <div>
            <span className="text-[10px] uppercase font-bold text-stone-500 block">
              Approved Work Order Revenue (Manual KPI Entry)
            </span>
            <p className="text-xs text-stone-600">
              {project.sourceEnquiryId
                ? `Attributed to Website Lead: ${project.sourceEnquiryId}`
                : "Enter finalized contract value in INR to track website revenue KPI."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              name="contractValueInr"
              min={0}
              step={1000}
              defaultValue={project.contractValueInr ?? 0}
              placeholder="Amount in ₹"
              className="h-10 w-40 px-3 rounded-lg border border-stone-300 text-xs font-mono font-bold text-stone-900"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-[#5c3d2e] hover:bg-[#4a3022] text-white text-xs font-semibold transition"
            >
              Save Revenue
            </button>
          </div>
        </form>
      )}

      {/* Main Interactive Tabbed Panels */}
      <ProjectDetailPanels project={project} userRole={user.role} />
    </div>
  );
}
