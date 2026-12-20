import Link from "next/link";
import Image from "next/image";
import { requireAuth } from "@/lib/auth";
import { getAllAdminProjects } from "@/lib/db/projects";

interface AdminProjectsPageProps {
  searchParams?: Promise<{
    service?: string;
    city?: string;
  }>;
}

export default async function AdminProjectsPage({ searchParams }: AdminProjectsPageProps) {
  const user = await requireAuth(["owner", "manager", "team"]);
  const params = (await searchParams) ?? {};

  const allProjects = getAllAdminProjects();

  const filteredProjects = allProjects.filter((p) => {
    if (params.service && params.service !== "all" && !p.serviceIds.includes(params.service)) {
      return false;
    }
    if (
      params.city &&
      params.city !== "all" &&
      p.city.toLowerCase() !== params.city.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const isTeam = user.role === "team";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Dashboard
            </Link>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">
            Projects &amp; Team Allocations
          </h1>
          <p className="text-xs text-stone-500">
            {isTeam
              ? "Assigned on-site projects and progress reporting for site teams."
              : "Overview of ongoing and completed interior projects across Tamil Nadu. Dedicated teams allocated per project."}
          </p>
        </div>

        {!isTeam && (
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-100 text-stone-600 rounded-lg text-xs font-semibold border border-stone-200">
              <span>🔒</span>
              <span>Client Permission Required for Public Display</span>
            </span>
          </div>
        )}
      </div>

      {/* Roster & Team Policy Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="font-bold block">
            Confirmed Business Rule: Different teams are allocated to different projects
          </span>
          <span className="text-amber-800">
            Progress updates are communicated to customers via direct phone calls and WhatsApp
            photos.
          </span>
        </div>
        <span className="bg-amber-100 text-amber-900 font-mono text-[11px] px-2.5 py-1 rounded border border-amber-300 shrink-0 font-bold">
          Role: {user.role.toUpperCase()}
        </span>
      </div>

      {/* Projects List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project, idx) => {
          const mainImage = project.images[0];
          const teamName = `Team ${String.fromCharCode(65 + (idx % 4))} (${project.city.toUpperCase()})`;

          return (
            <div
              key={project.id}
              className="bg-white border border-[#e7e0d8] rounded-xl overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Image Preview */}
                <div className="relative aspect-[16/10] bg-stone-100 border-b border-stone-200">
                  {mainImage ? (
                    <Image
                      src={mainImage.url}
                      alt={mainImage.altText || project.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-stone-400 text-xs">
                      No Image Uploaded
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                    <span className="bg-stone-900/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                      {project.propertyType.toUpperCase()}
                    </span>
                    <span className="bg-[#5c3d2e]/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                      {project.city.toUpperCase()}
                    </span>
                  </div>

                  <div className="absolute top-2.5 right-2.5">
                    {project.hasClientPermission ? (
                      <span className="bg-emerald-600/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                        ✓ Client Consent
                      </span>
                    ) : (
                      <span className="bg-amber-600/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                        ⚠️ Consent Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Project Info */}
                <div className="p-4 space-y-3">
                  <div>
                    <h2 className="text-base font-bold text-stone-900 leading-snug line-clamp-1">
                      {project.title}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">{project.scopeOrSize}</p>
                  </div>

                  {/* Team Allocation Badge */}
                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500 text-[11px]">Allocated Team:</span>
                      <span className="font-bold text-stone-900">{teamName}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-stone-500">Public Gallery:</span>
                      <span
                        className={
                          project.isPublished ? "text-emerald-700 font-semibold" : "text-stone-500"
                        }
                      >
                        {project.isPublished ? "Published" : "Draft (Unpublished)"}
                      </span>
                    </div>
                  </div>

                  {/* Materials & Scope Highlights */}
                  <div className="text-xs space-y-1 text-stone-600">
                    <span className="font-semibold text-stone-800 block text-[11px] uppercase tracking-wider">
                      Work Specifications:
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-stone-500 line-clamp-2">
                      {project.workDoneList.slice(0, 2).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between gap-2 mt-2">
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="px-3 py-1.5 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition min-h-[36px] inline-flex items-center gap-1"
                >
                  <span>🔨 Manage &amp; Photos</span>
                </Link>

                <div className="flex items-center gap-1.5">
                  {project.isPublished ? (
                    <Link
                      href={`/projects/${project.slug}`}
                      target="_blank"
                      className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-md border border-stone-200 transition min-h-[36px] inline-flex items-center"
                    >
                      Public View &rarr;
                    </Link>
                  ) : (
                    <span className="text-[11px] text-stone-400 italic">Private Draft</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
