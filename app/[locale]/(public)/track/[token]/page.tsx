import Image from "next/image";
import { getProjectByTrackingToken } from "@/lib/db/admin-projects";
import { siteConfig } from "@/lib/site-config";
import { constructMetadata } from "@/lib/seo";

interface TrackingPageProps {
  params: Promise<{
    locale: string;
    token: string;
  }>;
}

export async function generateMetadata({ params }: TrackingPageProps) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? "திட்ட முன்னேற்ற விவரம்" : "Live Project Progress Tracker",
    description: isTa
      ? "கவி இன்டீரியர் டிசைனர் — உங்கள் இல்லத்திற்கான நேரடி வேலை முன்னேற்ற புகைப்படங்கள் மற்றும் குறிப்புகள்."
      : "Private on-site progress updates, milestone photos, and supervisor notes for your interior project.",
    locale: locale as "en" | "ta",
    path: "/track",
    noIndex: true, // Crucial: Private client tracking links must NEVER be indexed by search engines
  });
}

export default async function CustomerTrackingPage({ params }: TrackingPageProps) {
  const { locale, token } = await params;
  const isTa = locale === "ta";

  const resolved = getProjectByTrackingToken(token);

  if (!resolved) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
          🔒
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            {isTa ? "இணைப்பு காலாவதியானது அல்லது முடக்கப்பட்டது" : "Link Inactive or Expired"}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-md mx-auto">
            {isTa
              ? "இந்த தனிப்பட்ட திட்ட கண்காணிப்பு இணைப்பு காலாவதியாகிவிட்டது அல்லது முடக்கப்பட்டுள்ளது. நேரடி தகவல்களுக்கு எங்கள் குழுவை வாட்ஸ்ஆப் மூலம் தொடர்பு கொள்ளவும்."
              : "This private tracking link is no longer active. To get real-time photos and status updates for your project, please message our supervisor directly on WhatsApp."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-3 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs rounded-xl shadow-xs transition min-h-[48px] inline-flex items-center justify-center gap-2"
          >
            <span>💬</span>
            <span>{isTa ? "வாட்ஸ்ஆப்பில் தொடர்பு கொள்ளவும்" : "Contact Supervisor on WhatsApp"}</span>
          </a>

          <a
            href={`tel:${siteConfig.contact.phoneTel}`}
            className="w-full sm:w-auto px-5 py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs transition min-h-[48px] inline-flex items-center justify-center gap-2"
          >
            <span>📞</span>
            <span>{siteConfig.contact.phoneDisplay}</span>
          </a>
        </div>
      </div>
    );
  }

  const { project, token: tokenInfo } = resolved;
  const customerUpdates = project.progressUpdates.filter((u) => u.visibleToCustomer);
  const expiryFormatted = new Date(tokenInfo.expiresAt).toLocaleDateString(
    locale === "ta" ? "ta-IN" : "en-IN"
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      {/* Brand & Security Notice Header */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <div className="inline-block px-2.5 py-0.5 bg-[#5c3d2e]/10 text-[#5c3d2e] rounded text-[11px] font-bold uppercase tracking-wider mb-1">
              {isTa ? "நேரடி திட்ட கண்காணிப்பு" : "Private Client Tracker"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {project.title}
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              {isTa
                ? `வாடிக்கையாளர்: ${project.customerName} • இடம்: ${project.city}`
                : `Client: ${project.customerName} • Location: ${project.city.toUpperCase()}`}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold capitalize">
              {project.status.replace("_", " ")}
            </span>
            <span className="block text-[10px] text-stone-400 mt-1">
              Active until {expiryFormatted}
            </span>
          </div>
        </div>

        {/* Team & Workflow Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-0.5">
            <span className="text-stone-400 text-[10px] uppercase font-bold block">
              Allocated Team Lead
            </span>
            <span className="font-bold text-stone-900 block">{project.assignedTeamLead}</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-0.5">
            <span className="text-stone-400 text-[10px] uppercase font-bold block">Start Date</span>
            <span className="font-bold text-stone-900 block">
              {new Date(project.startDate).toLocaleDateString()}
            </span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-0.5">
            <span className="text-stone-400 text-[10px] uppercase font-bold block">
              Updates Mode
            </span>
            <span className="font-bold text-stone-900 block">Calls &amp; WhatsApp Photos</span>
          </div>
        </div>
      </div>

      {/* Progress Timeline */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-stone-200 pb-2">
          <h2 className="text-lg font-serif font-bold text-stone-900">
            {isTa ? "வேலை முன்னேற்றப் பதிவுகள்" : "On-Site Milestone Updates"}
          </h2>
          <span className="text-xs text-stone-500">
            {customerUpdates.length} {isTa ? "பதிவுகள்" : "updates posted"}
          </span>
        </div>

        {customerUpdates.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-500 bg-white border border-stone-200 rounded-xl">
            Initial measurements taken. Next progress photos will appear here after on-site framing.
          </div>
        ) : (
          <div className="space-y-6">
            {customerUpdates.map((update, idx) => (
              <div
                key={update.id}
                className="bg-white border border-[#e7e0d8] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-[10px]">
                        {customerUpdates.length - idx}
                      </span>
                      <h3 className="text-base font-bold text-stone-900 font-serif">
                        {update.title}
                      </h3>
                    </div>
                    <div className="text-[11px] text-stone-400 pl-7">
                      Posted by {update.postedBy} &bull;{" "}
                      {new Date(update.postedAt).toLocaleString(
                        locale === "ta" ? "ta-IN" : "en-IN"
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed pl-7 whitespace-pre-line">
                  {update.body}
                </p>

                {/* Media Grid */}
                {update.media && update.media.length > 0 && (
                  <div className="pl-7 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {update.media.map((media) => (
                      <div
                        key={media.id}
                        className="relative aspect-[16/10] bg-stone-100 rounded-xl overflow-hidden border border-stone-200"
                      >
                        {media.mediaType === "video" ? (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                            <span className="text-3xl mb-1">🎬</span>
                            <span className="text-xs font-semibold text-stone-700">
                              Video Walkthrough
                            </span>
                            <span className="text-[10px] text-stone-400">
                              Available on WhatsApp directly
                            </span>
                          </div>
                        ) : (
                          <Image
                            src={media.url}
                            alt={media.caption || "On-site progress photo"}
                            fill
                            className="object-cover"
                          />
                        )}
                        {media.caption && (
                          <div className="absolute bottom-0 inset-x-0 bg-stone-900/75 text-white p-2 text-[11px] backdrop-blur-xs">
                            {media.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Direct Contact Bar for the Client */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-serif font-bold text-white">
            {isTa ? "கேள்விகள் அல்லது ஆலோசனைகள் உள்ளதா?" : "Have Questions Regarding Today's Work?"}
          </h2>
          <p className="text-xs text-stone-300 mt-1">
            {isTa
              ? "எங்கள் தள பொறுப்பாளரை வாட்ஸ்ஆப் மூலம் நேரடியாக தொடர்பு கொண்டு உடனுக்குடன் பேசலாம்."
              : "Speak directly with your assigned site team lead or senior designer."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
          <a
            href={`https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
              `Hi Kavi Interiors, I am viewing the live tracking page for project: ${project.title}. I have a query regarding today's progress.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs rounded-xl transition min-h-[48px] shadow-xs"
          >
            <span>💬</span>
            <span>WhatsApp Supervisor</span>
          </a>
          <a
            href={`tel:${siteConfig.contact.phoneTel}`}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs rounded-xl border border-stone-700 transition min-h-[48px]"
          >
            <span>📞</span>
            <span>Call</span>
          </a>
        </div>
      </div>
    </div>
  );
}
