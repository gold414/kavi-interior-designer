"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { MobileMediaUploader } from "./mobile-media-uploader";
import {
  addProjectProgressAction,
  generateTrackingTokenAction,
  revokeTrackingTokenAction,
  updateProjectImagesAction,
  setProjectPublicationAction,
  attachDocumentAction,
  recordTestimonialAction,
  updateChecklistAction,
} from "@/app/actions/admin-projects";
import type { AdminProject, ProgressMediaItem, AdminDocument } from "@/lib/db/admin-projects";
import type { ProjectImage } from "@/db/schema/projects";

interface ProjectDetailPanelsProps {
  project: AdminProject;
  userRole: string;
}

export function ProjectDetailPanels({ project, userRole }: ProjectDetailPanelsProps) {
  const [activeTab, setActiveTab] = useState<
    "progress" | "portfolio" | "documents" | "testimonial" | "checklist"
  >("progress");

  const [isPending, startTransition] = useTransition();

  // Progress Update Form State
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [shareWithCustomer, setShareWithCustomer] = useState(true);
  const [pendingMedia, setPendingMedia] = useState<ProgressMediaItem[]>([]);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Portfolio Publishing Workflow State
  const [images, setImages] = useState<ProjectImage[]>(project.images);
  const [hasPermission, setHasPermission] = useState(project.hasClientPermission);
  const [permissionProof, setPermissionProof] = useState(project.permissionProofNote || "");
  const [isPublished, setIsPublished] = useState(project.isPublished);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  // Document Upload State
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState<AdminDocument["documentType"]>("sealed_quotation");

  // Testimonial State
  const [tName, setTName] = useState(project.customerName);
  const [tCity, setTCity] = useState(project.city);
  const [tMessage, setTMessage] = useState(project.testimonial?.message || "");
  const [tPerm, setTPerm] = useState(project.testimonial?.hasCustomerPermission ?? false);
  const [tProof, setTProof] = useState(project.testimonial?.permissionProofNote || "");
  const [tApprove, setTApprove] = useState(project.testimonial?.isApprovedForPublic ?? false);
  const [tError, setTError] = useState<string | null>(null);
  const [tSuccess, setTSuccess] = useState<string | null>(null);

  // Completion Checklist State
  const [checklist, setChecklist] = useState(project.completionChecklist);

  // 1. Progress Actions
  const handleAddProgress = () => {
    if (!updateTitle.trim() || !updateBody.trim()) return;

    startTransition(async () => {
      const res = await addProjectProgressAction(project.id, {
        title: updateTitle,
        body: updateBody,
        visibleToCustomer: shareWithCustomer,
        media: pendingMedia,
      });

      if (res.success) {
        setUpdateTitle("");
        setUpdateBody("");
        setPendingMedia([]);
      }
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  // 2. Token Actions
  const handleGenerateToken = () => {
    startTransition(async () => {
      await generateTrackingTokenAction(project.id, 45);
    });
  };

  const handleRevokeToken = (tokenId: string) => {
    if (confirm("Are you sure you want to revoke this customer tracking link immediately?")) {
      startTransition(async () => {
        await revokeTrackingTokenAction(project.id, tokenId);
      });
    }
  };

  // 3. Image Reordering & Alt-Text AI Suggestion
  const moveImage = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;

    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setImages(reordered);
    startTransition(async () => {
      await updateProjectImagesAction(project.id, reordered);
    });
  };

  const handleAltTextChange = (imageId: string, altText: string) => {
    const updated = images.map((img) => (img.id === imageId ? { ...img, altText } : img));
    setImages(updated);
  };

  const handleSuggestAltText = (imageId: string, idx: number) => {
    const serviceName = project.serviceIds[0] || "woodwork";
    const suggested = `Completed ${serviceName} interior installation in ${project.city} by Kavi Interior Designer (Photo ${idx + 1})`;
    handleAltTextChange(imageId, suggested);
  };

  const handleSaveImages = () => {
    startTransition(async () => {
      const res = await updateProjectImagesAction(project.id, images);
      if (res.success) {
        setPublishSuccess("Photographs and alt-text updated successfully.");
        setTimeout(() => setPublishSuccess(null), 3000);
      }
    });
  };

  // 4. Publishing Action (Hard Rule Validation)
  const handlePublishToggle = (targetPublished: boolean) => {
    setPublishError(null);
    setPublishSuccess(null);

    startTransition(async () => {
      const res = await setProjectPublicationAction(project.id, {
        isPublished: targetPublished,
        hasClientPermission: hasPermission,
        permissionProofNote: permissionProof,
      });

      if (!res.success) {
        setPublishError(res.error || "Failed to update publication status.");
      } else {
        setIsPublished(targetPublished);
        setPublishSuccess(
          targetPublished
            ? "Project successfully published to public portfolio gallery!"
            : "Project set to private draft."
        );
        setTimeout(() => setPublishSuccess(null), 4000);
      }
    });
  };

  // 5. Document Upload
  const handleAttachDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !docTitle.trim()) return;

    startTransition(async () => {
      await attachDocumentAction(project.id, {
        title: docTitle,
        documentType: docType,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        storageKey: `docs/${project.id}/${Date.now()}-${file.name}`,
      });
      setDocTitle("");
      e.target.value = "";
    });
  };

  // 6. Testimonial Save
  const handleSaveTestimonial = () => {
    setTError(null);
    setTSuccess(null);

    startTransition(async () => {
      const res = await recordTestimonialAction(project.id, {
        customerName: tName,
        customerCity: tCity,
        message: tMessage,
        hasCustomerPermission: tPerm,
        permissionProofNote: tProof,
        isApprovedForPublic: tApprove,
      });

      if (!res.success) {
        setTError(res.error || "Failed to save testimonial.");
      } else {
        setTSuccess("Customer testimonial successfully recorded!");
        setTimeout(() => setTSuccess(null), 3000);
      }
    });
  };

  // 7. Checklist Toggle
  const handleChecklistToggle = (key: keyof typeof checklist) => {
    const updated = { ...checklist, [key]: !checklist[key] };
    setChecklist(updated);

    startTransition(async () => {
      await updateChecklistAction(project.id, { [key]: updated[key] });
    });
  };

  const activeTrackingToken = project.trackingTokens.find((t) => !t.isRevoked);
  const isTeam = userRole === "team";

  return (
    <div className="space-y-6">
      {/* Tab Navigation (Scrollable on small mobile screens) */}
      <div className="flex items-center gap-1 border-b border-[#e7e0d8] overflow-x-auto pb-1 text-xs font-semibold">
        {[
          { id: "progress", label: "Progress Updates & Photos", icon: "🔨" },
          { id: "portfolio", label: "Portfolio Publishing", icon: "🌐" },
          { id: "documents", label: "Documents (Staff Only)", icon: "📁" },
          { id: "testimonial", label: "Testimonials", icon: "⭐" },
          { id: "checklist", label: "Completion Checklist", icon: "✅" },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-2.5 rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#5c3d2e] text-white shadow-xs"
                  : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {copyFeedback && (
        <div className="p-2.5 bg-stone-900 text-white text-xs font-semibold rounded-lg text-center shadow-md animate-fade-in">
          ✓ {copyFeedback} copied to clipboard!
        </div>
      )}

      {/* TAB 1: PROGRESS UPDATES */}
      {activeTab === "progress" && (
        <div className="space-y-6">
          {/* Customer Live Tracking Link Card */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#5c3d2e] block">
                  Customer Tracking Access
                </span>
                <h3 className="text-sm font-bold text-stone-900">
                  Private Tokenised Tracking Page (No Login Required)
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Send this unguessable link to {project.customerName}. Revocable at any time.
                </p>
              </div>

              {!isTeam && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateToken}
                    disabled={isPending}
                    className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-md transition min-h-[36px]"
                  >
                    + New Link
                  </button>
                </div>
              )}
            </div>

            {activeTrackingToken ? (
              <div className="p-3 bg-white rounded-lg border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 overflow-hidden">
                  <div className="font-mono text-stone-800 truncate max-w-sm sm:max-w-md">
                    /track/{activeTrackingToken.token}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    Expires: {new Date(activeTrackingToken.expiresAt).toLocaleDateString()} &bull;
                    Unguessable 128-bit token
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        `${window.location.origin}/en/track/${activeTrackingToken.token}`,
                        "Customer tracking link"
                      )
                    }
                    className="flex-1 sm:flex-initial px-3 py-1.5 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-md transition min-h-[36px]"
                  >
                    📋 Copy Link
                  </button>

                  {!isTeam && (
                    <button
                      type="button"
                      onClick={() => handleRevokeToken(activeTrackingToken.id)}
                      disabled={isPending}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-md border border-red-200 transition min-h-[36px]"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-white rounded-lg border border-dashed border-stone-300 text-xs text-stone-500 text-center">
                No active tracking link for this project. Generate a token to share progress with
                the customer.
              </div>
            )}
          </div>

          {/* New Progress Update Form */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Post Today&apos;s Site Progress Update
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Milestone / Update Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wardrobe Framework Complete & Shutter Alignment"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  On-Site Notes &amp; Observations
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe woodwork completed, materials fitted, or inspections conducted..."
                  value={updateBody}
                  onChange={(e) => setUpdateBody(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
                />
              </div>

              {/* Mobile Media Uploader Component */}
              <MobileMediaUploader
                projectId={project.id}
                onUploadSuccess={(item) => setPendingMedia((prev) => [...prev, item])}
              />

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={shareWithCustomer}
                    onChange={(e) => setShareWithCustomer(e.target.checked)}
                    className="accent-[#5c3d2e] w-4 h-4 rounded"
                  />
                  <span>Share with customer on Live Tracking Link &amp; WhatsApp</span>
                </label>

                <button
                  type="button"
                  onClick={handleAddProgress}
                  disabled={isPending || !updateTitle.trim() || !updateBody.trim()}
                  className="px-4 py-2.5 bg-[#5c3d2e] hover:bg-[#4a3124] disabled:opacity-50 text-white text-xs font-bold rounded-lg transition min-h-[44px]"
                >
                  {isPending ? "Posting..." : "Post Progress Update"}
                </button>
              </div>
            </div>
          </div>

          {/* Timeline of Updates */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Recorded Progress Updates ({project.progressUpdates.length})
            </h3>

            <div className="space-y-3">
              {project.progressUpdates.map((update) => (
                <div
                  key={update.id}
                  className="bg-white border border-[#e7e0d8] rounded-xl p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-stone-900">{update.title}</h4>
                        {update.visibleToCustomer ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Shared with Client
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-600">
                            Internal Staff Only
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        Posted by {update.postedBy} &bull;{" "}
                        {new Date(update.postedAt).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(update.whatsappFormattedText, "WhatsApp progress message")
                      }
                      className="px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold rounded-md transition flex items-center gap-1 shrink-0 min-h-[36px]"
                    >
                      <span>💬</span>
                      <span>Copy WhatsApp Message</span>
                    </button>
                  </div>

                  <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">
                    {update.body}
                  </p>

                  {update.media && update.media.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                      {update.media.map((m) => (
                        <div
                          key={m.id}
                          className="relative aspect-video bg-stone-100 rounded-lg overflow-hidden border border-stone-200"
                        >
                          <Image
                            src={m.url}
                            alt={m.caption || "Progress media"}
                            fill
                            className="object-cover"
                          />
                          {m.mediaType === "video" && (
                            <span className="absolute top-1 right-1 bg-stone-900/80 text-white text-[10px] px-1 rounded">
                              VIDEO
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PORTFOLIO PUBLISHING WORKFLOW */}
      {activeTab === "portfolio" && (
        <div className="space-y-6">
          {publishError && (
            <div className="p-3.5 bg-red-50 border border-red-300 rounded-xl text-xs font-bold text-red-800 flex items-center gap-2">
              <span>⛔</span>
              <span>{publishError}</span>
            </div>
          )}

          {publishSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
              <span>✓</span>
              <span>{publishSuccess}</span>
            </div>
          )}

          {/* Hard Rule Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-1">
            <span className="font-bold block">Hard Publication Rules (Audited on Server):</span>
            <ul className="list-disc pl-4 space-y-0.5 text-amber-800">
              <li>
                Client consent must be explicitly recorded before any photo can be made public.
              </li>
              <li>
                Every public photo must have approved descriptive alt text for accessibility &amp;
                SEO.
              </li>
              <li>Unpublished drafts and unapproved photos never display on public pages.</li>
            </ul>
          </div>

          {/* Step 1: Client Permission Consent Recording */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Step 1: Client Consent &amp; Privacy Verification
            </h3>

            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPermission}
                  onChange={(e) => setHasPermission(e.target.checked)}
                  className="accent-[#5c3d2e] w-5 h-5 rounded mt-0.5"
                />
                <div>
                  <span className="font-bold text-stone-900 text-xs block">
                    Customer has explicitly consented to display these photographs publicly
                  </span>
                  <span className="text-[11px] text-stone-500 block">
                    Homeowner {project.customerName} verified that room photos may appear in Kavi
                    Interiors online portfolio.
                  </span>
                </div>
              </label>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Consent Audit Proof Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. WhatsApp confirmation received from +91 98765 43210 on 24 March 2024"
                  value={permissionProof}
                  onChange={(e) => setPermissionProof(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Photo Reordering & Alt-Text Editor */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Step 2: Photo Ordering &amp; Alt-Text (Accessibility)
              </h3>
              <button
                type="button"
                onClick={handleSaveImages}
                disabled={isPending}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-md transition"
              >
                Save Photo Changes
              </button>
            </div>

            <div className="space-y-4">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-20 h-16 rounded-lg overflow-hidden border border-stone-300 bg-stone-200 shrink-0">
                      <Image
                        src={img.url}
                        alt={img.altText || "Project photo"}
                        fill
                        className="object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 bg-[#5c3d2e] text-white text-[9px] font-bold px-1 rounded">
                          COVER
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 w-full max-w-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">Photo #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleSuggestAltText(img.id, idx)}
                          className="text-[11px] text-[#5c3d2e] hover:underline font-semibold"
                          title="Generate draft alt text based on confirmed service"
                        >
                          ✨ Suggest Alt Text
                        </button>
                      </div>

                      <input
                        type="text"
                        placeholder="Descriptive alt text (strictly required for accessibility)"
                        value={img.altText}
                        onChange={(e) => handleAltTextChange(img.id, e.target.value)}
                        className={`w-full px-2.5 py-1.5 text-xs border rounded-md ${
                          !img.altText.trim()
                            ? "border-red-300 bg-red-50 text-red-900"
                            : "border-stone-300 bg-white"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Ordering Controls */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, "up")}
                      className="px-2.5 py-1 bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-300 rounded text-xs font-bold"
                      title="Move up"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, "down")}
                      className="px-2.5 py-1 bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-300 rounded text-xs font-bold"
                      title="Move down"
                    >
                      ▼
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Final Publish / Unpublish Action */}
          <div className="bg-stone-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase font-bold text-amber-400 block mb-1">
                Portfolio Status
              </span>
              <div className="text-xl font-bold font-serif">
                {isPublished ? "Published to Public Gallery" : "Private Draft (Hidden)"}
              </div>
              <p className="text-xs text-stone-300 mt-0.5">
                {isPublished
                  ? "This project is live and viewable by prospective clients on the website."
                  : "Private internal project. Publishing requires verified client consent."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isPublished ? (
                <button
                  type="button"
                  onClick={() => handlePublishToggle(false)}
                  disabled={isPending}
                  className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold rounded-lg border border-stone-700 transition min-h-[44px]"
                >
                  Unpublish to Private
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handlePublishToggle(true)}
                  disabled={isPending}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition min-h-[44px] shadow-sm"
                >
                  Publish to Website Portfolio &rarr;
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONFIDENTIAL DOCUMENTS (STAFF ONLY) */}
      {activeTab === "documents" && (
        <div className="space-y-6">
          <div className="bg-stone-100 border border-stone-300 rounded-xl p-4 text-xs text-stone-800 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 font-semibold">
              <span>🔒</span>
              <span>
                Confidential Staff Documents: Accessible exclusively by authenticated owner,
                manager, and team. Never exposed to customer links or search engines.
              </span>
            </span>
          </div>

          {/* Upload Document Form */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Attach Sealed Quotation, Sketch or Approval
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sealed Itemized Quotation QT-2024-089"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Document Type
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as typeof docType)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                >
                  <option value="sealed_quotation">Sealed Quotation</option>
                  <option value="site_measurement_sketch">Site Measurement Sketch</option>
                  <option value="floor_plan">Floor Plan / CAD</option>
                  <option value="approval_doc">Signed Client Approval</option>
                  <option value="handover_signoff">Handover Sign-off</option>
                  <option value="invoice">Invoice / Receipt</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Select File (PDF, PNG, JPG)
                </label>
                <input
                  type="file"
                  onChange={handleAttachDocument}
                  disabled={!docTitle.trim() || isPending}
                  className="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-stone-100 file:text-stone-700 hover:file:bg-stone-200"
                />
              </div>
            </div>
          </div>

          {/* Document List */}
          <div className="bg-white border border-[#e7e0d8] rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900 uppercase">
                Attached Documents ({project.documents.length})
              </span>
            </div>

            <div className="divide-y divide-stone-100 text-xs">
              {project.documents.length === 0 ? (
                <div className="p-6 text-center text-stone-400">No documents attached yet.</div>
              ) : (
                project.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50 transition"
                  >
                    <div>
                      <div className="font-bold text-stone-900">{doc.title}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-2">
                        <span className="capitalize font-medium text-stone-700">
                          {doc.documentType.replace("_", " ")}
                        </span>
                        <span>&bull;</span>
                        <span>{doc.fileName}</span>
                        <span>&bull;</span>
                        <span>{(doc.fileSize / 1024).toFixed(0)} KB</span>
                        <span>&bull;</span>
                        <span>
                          By {doc.uploadedBy} on {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <a
                      href={`/api/documents/${doc.id}/download`}
                      className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-md border border-stone-200 transition inline-flex items-center gap-1.5 shrink-0 min-h-[36px]"
                    >
                      <span>📥 Download</span>
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TESTIMONIAL CAPTURE & APPROVAL */}
      {activeTab === "testimonial" && (
        <div className="space-y-6">
          {tError && (
            <div className="p-3 bg-red-50 border border-red-300 rounded-lg text-xs font-bold text-red-800">
              ⚠️ {tError}
            </div>
          )}
          {tSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-800">
              ✓ {tSuccess}
            </div>
          )}

          <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Capture Real Client Feedback (No Invented Testimonials)
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    City / Locality
                  </label>
                  <input
                    type="text"
                    value={tCity}
                    onChange={(e) => setTCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Customer&apos;s Real Feedback Message (Paste verbatim from WhatsApp / Call Notes)
                </label>
                <textarea
                  rows={3}
                  value={tMessage}
                  onChange={(e) => setTMessage(e.target.value)}
                  placeholder="Paste actual customer feedback..."
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Permission Proof Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. WhatsApp chat dated 28 March 2024 with customer"
                  value={tProof}
                  onChange={(e) => setTProof(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>

              <div className="pt-2 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={tPerm}
                    onChange={(e) => setTPerm(e.target.checked)}
                    className="accent-[#5c3d2e] w-4 h-4 rounded"
                  />
                  <span>Customer has explicitly agreed to share their words</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={tApprove}
                    onChange={(e) => setTApprove(e.target.checked)}
                    className="accent-emerald-700 w-4 h-4 rounded"
                  />
                  <span>Approve for public website display</span>
                </label>
              </div>

              <div className="pt-3 border-t border-stone-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveTestimonial}
                  disabled={isPending || !tMessage.trim()}
                  className="px-4 py-2 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition min-h-[40px]"
                >
                  Save Testimonial
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: COMPLETION CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-xs space-y-5">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Project Completion &amp; Handover Checklist
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Verify all physical milestones before concluding on-site operations.
            </p>
          </div>

          <div className="divide-y divide-stone-100 text-xs">
            {[
              {
                key: "siteMeasurementVerified",
                label: "Site measurements physically verified against initial quotation",
              },
              {
                key: "carpentryCompleted",
                label: "All carpentry, modular carcase, and shutter fittings completed",
              },
              {
                key: "electricalFittingsTested",
                label: "Concealed LED strips, profile lighting, and appliances tested",
              },
              {
                key: "finalCleaningDone",
                label: "Site thoroughly cleaned and debris cleared",
              },
              {
                key: "finalPhotosTaken",
                label: "Final on-site completion photos taken from mobile camera",
              },
              {
                key: "reviewRequested",
                label: "Customer review / feedback requested on WhatsApp",
              },
              {
                key: "clientPermissionRecorded",
                label: "Client permission recorded for portfolio sharing",
              },
              {
                key: "handoverSignoffDone",
                label: "Final customer handover sign-off completed",
              },
            ].map((item) => {
              const isChecked = !!checklist[item.key as keyof typeof checklist];
              return (
                <div
                  key={item.key}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-stone-50 px-2 rounded-lg transition"
                >
                  <label className="flex items-center gap-3 cursor-pointer select-none flex-1">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleChecklistToggle(item.key as keyof typeof checklist)}
                      className="accent-[#5c3d2e] w-4 h-4 rounded"
                    />
                    <span
                      className={`text-xs ${
                        isChecked
                          ? "line-through text-stone-400 font-normal"
                          : "font-semibold text-stone-900"
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isChecked ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {isChecked ? "Done" : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Portfolio Decision Card */}
          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-stone-900 block">Final Portfolio Decision:</span>
              <span className="text-stone-500 capitalize">
                Status: {checklist.portfolioDecision.replace("_", " ")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full font-bold text-xs ${
                  checklist.portfolioDecision === "published"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-700"
                }`}
              >
                {checklist.portfolioDecision.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
