"use client";

import React, { useState, useRef, useId } from "react";
import { Link } from "@/i18n/navigation";
import { compressPhotoAndStripExif } from "@/lib/media/mobile-compress";
import {
  PHOTO_CONSENT_COPY,
  PRELIMINARY_DESIGN_LABEL,
  PRELIMINARY_DESIGN_LABEL_TA,
  RoomAnalysisResult,
} from "@/lib/photo-ideas/schema";
import { siteConfig } from "@/lib/site-config";
import { getStoredAttribution, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  RefreshIcon,
  SparklesIcon,
  PhoneIcon,
} from "@/components/icons/ai-icons";

interface RoomIdeasClientProps {
  locale: "en" | "ta";
}

interface UploadedPhotoState {
  uploadId: string;
  token: string;
  previewUrl: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  exifStripped: boolean;
  retentionUntil: string;
}

const ROOM_HINTS = [
  { id: "", labelEn: "Auto-detect", labelTa: "தானாக கண்டறி" },
  { id: "living_room", labelEn: "Living Room", labelTa: "வரவேற்பறை" },
  { id: "kitchen", labelEn: "Kitchen", labelTa: "சமையலறை" },
  { id: "bedroom", labelEn: "Bedroom", labelTa: "படுக்கையறை" },
  { id: "office", labelEn: "Office / Shop", labelTa: "அலுவலகம் / கடை" },
];

export function RoomIdeasClient({ locale }: RoomIdeasClientProps) {
  const isTa = locale === "ta";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const consentId = useId();
  const dimensionsId = useId();
  const budgetId = useId();
  const notesId = useId();
  const nameId = useId();
  const phoneId = useId();
  const cityId = useId();

  const [consentGranted, setConsentGranted] = useState(false);
  const [roomHint, setRoomHint] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletedNotice, setDeletedNotice] = useState<string | null>(null);
  const [uploadedPhoto, setUploadedPhoto] = useState<UploadedPhotoState | null>(null);
  const [analysis, setAnalysis] = useState<RoomAnalysisResult | null>(null);
  const [selectedStyleId, setSelectedStyleId] = useState<string>("");

  // Customer follow-up & handover fields
  const [dimensions, setDimensions] = useState("");
  const [budgetPreference, setBudgetPreference] = useState("Standard (Waterproof Marine Ply)");
  const [notes, setNotes] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const [submittedLead, setSubmittedLead] = useState<{
    leadId: string;
    message: string;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!consentGranted) {
      setErrorMsg(
        isTa
          ? "புகைப்படத்தை பதிவேற்றும் முன் மேலே உள்ள சம்மதப் பெட்டியை டிக் செய்யவும்."
          : "Please tick the photo privacy consent box before uploading."
      );
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg(
        isTa ? "கோப்பு அளவு 15 MB க்கும் குறைவாக இருக்க வேண்டும்." : "Please choose a photo under 15 MB."
      );
      return;
    }

    setErrorMsg(null);
    setDeletedNotice(null);
    setAnalysis(null);
    setSubmittedLead(null);
    setIsUploading(true);

    try {
      let uploadBlob: Blob = file;
      let fileName = file.name || "room-photo.jpg";
      let clientPreviewUrl = "";

      // Client-side resize & EXIF GPS strip for 4G speed & residential privacy
      try {
        const compressed = await compressPhotoAndStripExif(file, {
          maxDimension: 1600,
          quality: 0.82,
          mimeType: "image/jpeg",
        });
        uploadBlob = compressed.blob;
        clientPreviewUrl = compressed.previewUrl;
        fileName = fileName.replace(/\.[^.]+$/, "") + ".jpg";
      } catch {
        // Fallback for non-Safari browsers receiving raw HEIC: server validates directly
        clientPreviewUrl = URL.createObjectURL(file);
      }

      const formData = new FormData();
      formData.append("file", uploadBlob, fileName);
      formData.append("consentGranted", "true");

      const uploadRes = await fetch("/api/photo-ideas/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Upload validation failed.");
      }

      const photoState: UploadedPhotoState = {
        uploadId: uploadData.uploadId,
        token: uploadData.token,
        previewUrl: clientPreviewUrl || uploadData.previewUrl,
        width: uploadData.width,
        height: uploadData.height,
        sizeBytes: uploadData.sizeBytes,
        exifStripped: uploadData.exifStripped,
        retentionUntil: uploadData.retentionUntil,
      };
      setUploadedPhoto(photoState);
      track("photo_ideas_uploaded", { sizeBytes: uploadData.sizeBytes });

      // Trigger Vision Analysis immediately
      setIsUploading(false);
      setIsAnalyzing(true);

      const analyzeRes = await fetch("/api/photo-ideas/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadId: photoState.uploadId,
          token: photoState.token,
          locale,
          roomHint: roomHint || undefined,
          userNotes: notes || undefined,
        }),
      });

      const analyzeData = await analyzeRes.json();
      if (!analyzeRes.ok || !analyzeData.success) {
        throw new Error(analyzeData.error || "Could not analyze room photo.");
      }

      const result: RoomAnalysisResult = analyzeData.analysis;
      setAnalysis(result);
      if (result.styleDirections.length > 0) {
        setSelectedStyleId(result.styleDirections[0].id);
      }
      track("photo_ideas_analyzed", {
        isRoomPhoto: result.isRoomPhoto,
        roomType: result.roomType,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while processing your room photo.";
      setErrorMsg(msg);
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeletePhoto = async () => {
    if (!uploadedPhoto) return;
    setIsDeleting(true);
    setErrorMsg(null);

    try {
      const res = await fetch(
        `/api/photo-ideas/${uploadedPhoto.uploadId}?token=${encodeURIComponent(uploadedPhoto.token)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete photo.");
      }

      setUploadedPhoto(null);
      setAnalysis(null);
      setSelectedStyleId("");
      setDeletedNotice(
        isTa
          ? "உங்கள் புகைப்படம் சர்வரிலிருந்து நிரந்தரமாக நீக்கப்பட்டது."
          : "Your photo has been permanently deleted from our storage."
      );
      track("photo_ideas_deleted", { reason: "customer_requested" });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not delete photo.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShareWithTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedPhoto) return;

    setErrorMsg(null);
    setIsSubmittingEnquiry(true);

    try {
      const chosenStyle = analysis?.styleDirections.find((s) => s.id === selectedStyleId);
      const attr = getStoredAttribution();
      const res = await fetch("/api/photo-ideas/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadId: uploadedPhoto.uploadId,
          token: uploadedPhoto.token,
          customerName,
          phone,
          city,
          chosenStyleId: chosenStyle?.id,
          chosenStyleTitle: chosenStyle?.title,
          dimensions,
          budgetPreference,
          notes,
          locale,
          ...attr,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not submit your enquiry.");
      }

      setSubmittedLead({
        leadId: data.leadId,
        message: data.message,
      });
      track("photo_ideas_enquiry_submitted", {
        style: chosenStyle?.id || "none",
        city,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to share enquiry.");
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <header className="space-y-3 text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-[#5c3d2e] border border-amber-300">
          <SparklesIcon className="w-3.5 h-3.5 text-[#b8860b]" />
          <span>{isTa ? "அறை புகைப்பட ஆலோசனை (AI)" : "Room Photo Design Ideas"}</span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#1c1917]">
          {isTa
            ? "உங்கள் அறை புகைப்படத்திற்கு உடனடி வடிவமைப்பு யோசனைகள்"
            : "Upload a Room Photo & Get Preliminary Style Ideas"}
        </h1>
        <p className="text-sm sm:text-base text-[#78716c]">
          {isTa
            ? "உங்கள் அறையின் புகைப்படத்தைப் பதிவேற்றி 3 வண்ணத் திட்டங்கள், மெட்டீரியல் மற்றும் லைட்டிங் யோசனைகளை 2 நிமிடத்திற்குள் பெறுங்கள்."
            : "Snap or upload your room photo in under 2 minutes to explore colour palettes, woodwork opportunities, and material ideas tailored for Tamil Nadu homes."}
        </p>
      </header>

      {/* Error & Deleted Banners */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm"
        >
          <AlertCircleIcon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {deletedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm"
        >
          <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{deletedNotice}</span>
        </div>
      )}

      {/* Confirmation Screen after Lead Handover */}
      {submittedLead ? (
        <section className="bg-white border-2 border-emerald-300 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircleIcon className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1c1917]">
              {isTa
                ? "நன்றி! உங்கள் புகைப்படம் மற்றும் விவரங்கள் பதிவு செய்யப்பட்டன."
                : "Shared Successfully with Kavi's Design Team!"}
            </h2>
            <p className="text-sm text-[#78716c]">{submittedLead.message}</p>
            <p className="text-xs font-mono text-stone-500">Reference ID: {submittedLead.leadId}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={`tel:${siteConfig.contact.phoneTel}`}
              className="h-12 px-5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center gap-2 shadow transition"
            >
              <PhoneIcon className="w-4 h-4" />
              <span>{isTa ? "இப்போது அழைக்க" : `Call ${siteConfig.contact.phoneDisplay}`}</span>
            </a>
            <a
              href={`https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
                `Vanakkam Kavi Interior Designer, I just shared my room photo (Ref: ${submittedLead.leadId}) from ${city}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-5 rounded-xl bg-[#25d366] hover:bg-[#1da851] text-white text-sm font-semibold inline-flex items-center gap-2 shadow transition"
            >
              <span>💬 WhatsApp Us</span>
            </a>
            <Link
              href="/projects"
              className="h-12 px-5 rounded-xl border border-[#e7e0d8] bg-[#fdfaf6] hover:bg-[#f5f0ea] text-[#1c1917] text-sm font-semibold inline-flex items-center"
            >
              {isTa ? "எங்கள் பணிகளைப் பார்க்க" : "View Completed Projects"}
            </Link>
          </div>
        </section>
      ) : (
        <div className="space-y-8">
          {/* STEP 1: Consent & Mobile-First Upload */}
          <section className="bg-white border border-[#e7e0d8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-serif font-bold text-[#5c3d2e]">
                {isTa ? "1. சம்மதம் & புகைப்படம் பதிவேற்றம்" : "1. Privacy Consent & Room Photo Upload"}
              </h2>
              <span className="text-[11px] font-mono text-stone-500 bg-stone-100 px-2.5 py-1 rounded">
                JPG / PNG / HEIC &bull; EXIF GPS Stripped
              </span>
            </div>

            {/* Mandatory Explicit Consent Box */}
            <label
              htmlFor={consentId}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition",
                consentGranted
                  ? "bg-emerald-50/50 border-emerald-300"
                  : "bg-amber-50/60 border-amber-300"
              )}
            >
              <input
                id={consentId}
                type="checkbox"
                checked={consentGranted}
                onChange={(e) => setConsentGranted(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[#5c3d2e] shrink-0"
              />
              <span className="text-xs sm:text-sm text-[#1c1917] leading-relaxed">
                <strong>{isTa ? "அனுமதி:" : "Photo Consent:"}</strong>{" "}
                {isTa ? PHOTO_CONSENT_COPY.ta : PHOTO_CONSENT_COPY.en}
              </span>
            </label>

            {/* Optional Room Type Quick Hint */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-stone-700 block">
                {isTa ? "அறை வகை (விருப்பத் தேர்வு):" : "Room Type Hint (Optional):"}
              </span>
              <div className="flex flex-wrap gap-2">
                {ROOM_HINTS.map((hint) => (
                  <button
                    key={hint.id}
                    type="button"
                    onClick={() => setRoomHint(hint.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium border transition",
                      roomHint === hint.id
                        ? "bg-[#5c3d2e] text-white border-[#5c3d2e]"
                        : "bg-[#fdfaf6] text-stone-700 border-[#e7e0d8] hover:border-[#5c3d2e]"
                    )}
                  >
                    {isTa ? hint.labelTa : hint.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Button / Photo Preview */}
            {!uploadedPhoto ? (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/heic,image/heif,image/webp"
                  onChange={handleFileChange}
                  disabled={!consentGranted || isUploading || isAnalyzing}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!consentGranted || isUploading || isAnalyzing}
                  className={cn(
                    "w-full min-h-16 py-6 px-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition",
                    consentGranted
                      ? "border-[#5c3d2e]/60 bg-[#fdfaf6] hover:bg-[#f5f0ea] text-[#5c3d2e] cursor-pointer"
                      : "border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
                  )}
                >
                  {isUploading || isAnalyzing ? (
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#5c3d2e]">
                      <RefreshIcon className="w-5 h-5 animate-spin text-[#b8860b]" />
                      <span>
                        {isUploading
                          ? isTa
                            ? "புகைப்படத்தை சுருக்கி பாதுகாப்பாக பதிவேற்றுகிறது..."
                            : "Resizing & scrubbing EXIF GPS metadata..."
                          : isTa
                            ? "குவாண்டா உங்கள் அறையைப் பரிசீலிக்கிறது..."
                            : "Quanta is observing walls, lighting & layout..."}
                      </span>
                    </div>
                  ) : (
                    <>
                      <span className="text-2xl" aria-hidden="true">
                        📷
                      </span>
                      <span className="text-sm font-bold">
                        {isTa
                          ? "அறை புகைப்படத்தைத் தேர்ந்தெடுக்கவும் அல்லது படம் பிடிக்கவும்"
                          : "Take Photo or Choose from Gallery"}
                      </span>
                      <span className="text-xs text-stone-500">
                        {consentGranted
                          ? isTa
                            ? "4G வேகத்திற்கு ஏற்ப தானாகவே சுருக்கப்படும்"
                            : "Automatically resized on your phone for fast 4G upload"
                          : isTa
                            ? "தொடர மேலே உள்ள சம்மதப் பெட்டியை டிக் செய்யவும்"
                            : "Tick consent checkbox above to enable upload"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#fdfaf6] p-4 rounded-xl border border-[#e7e0d8]">
                <div className="md:col-span-5">
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={uploadedPhoto.previewUrl}
                      alt="Uploaded room photo preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="md:col-span-7 space-y-3">
                  <div className="space-y-1 text-xs">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-semibold border border-emerald-200">
                      ✓ EXIF / GPS Location Stripped
                    </span>
                    <div className="text-stone-700 font-mono pt-1">
                      Size: {Math.round(uploadedPhoto.sizeBytes / 1024)} KB
                      {uploadedPhoto.width && uploadedPhoto.height
                        ? ` • ${uploadedPhoto.width}×${uploadedPhoto.height} px`
                        : ""}
                    </div>
                    <p className="text-stone-500">
                      {isTa
                        ? "விசாரணையுடன் இணைக்கப்படாவிட்டால் 48 மணி நேரத்தில் தானாக நீக்கப்படும்."
                        : "Auto-deletes after 48 hours unless shared with Kavi's team."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleDeletePhoto}
                      disabled={isDeleting || isAnalyzing}
                      className="min-h-11 px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 text-xs font-bold transition"
                    >
                      {isDeleting
                        ? isTa
                          ? "நீக்குகிறது..."
                          : "Deleting..."
                        : isTa
                          ? "🗑️ புகைப்படத்தை நீக்குக"
                          : "🗑️ Delete Photo"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* STEP 2: AI Analysis & 3 Style Directions */}
          {analysis && !analysis.isRoomPhoto && (
            <section className="bg-amber-50 border border-amber-300 rounded-2xl p-6 shadow-sm space-y-3">
              <h2 className="text-lg font-serif font-bold text-amber-950">
                {isTa ? "சிறந்த புகைப்படம் தேவை" : "Clearer Room Photo Needed"}
              </h2>
              <p className="text-sm text-amber-900 leading-relaxed">
                {analysis.politeRetakeRequest || analysis.friendlyReply}
              </p>
              <button
                type="button"
                onClick={handleDeletePhoto}
                className="min-h-11 px-4 py-2 rounded-lg bg-[#5c3d2e] text-white text-xs font-bold hover:opacity-90 transition"
              >
                {isTa
                  ? "இந்தப் படத்தை நீக்கி புதிய புகைப்படம் பதிவேற்றுக"
                  : "Remove & Upload Another Photo"}
              </button>
            </section>
          )}

          {analysis && analysis.isRoomPhoto && (
            <>
              <section className="bg-white border border-[#e7e0d8] rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#b8860b]">
                      {isTa ? "2. காட்சி ஆய்வு முடிவு" : "2. Room Visual Observations"}
                    </span>
                    <h2 className="text-xl font-serif font-bold text-[#1c1917]">
                      {analysis.roomTypeLabel}
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    {isTa ? PRELIMINARY_DESIGN_LABEL_TA : PRELIMINARY_DESIGN_LABEL}
                  </span>
                </div>

                <p className="text-sm text-stone-800 bg-[#fdfaf6] p-4 rounded-xl border border-[#e7e0d8] leading-relaxed">
                  {analysis.friendlyReply}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="font-bold text-[#5c3d2e] uppercase block text-[10px]">
                      {isTa ? "அமைப்பு (பார்வை)" : "Visual Layout"}
                    </span>
                    <p className="text-stone-700 leading-relaxed">
                      {analysis.observations.approximateLayout}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="font-bold text-[#5c3d2e] uppercase block text-[10px]">
                      {isTa ? "வெளிச்சம்" : "Lighting"}
                    </span>
                    <p className="text-stone-700 leading-relaxed">
                      {analysis.observations.lightingCondition}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="font-bold text-[#5c3d2e] uppercase block text-[10px]">
                      {isTa ? "சுவர் & மேற்கூரை" : "Walls & Ceiling"}
                    </span>
                    <p className="text-stone-700 leading-relaxed">
                      {analysis.observations.wallAndCeilingCondition}
                    </p>
                  </div>
                </div>

                {analysis.observations.opportunities.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      {isTa ? "பரிந்துரைக்கப்படும் வாய்ப்புகள்" : "Design & Woodwork Opportunities"}
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-800">
                      {analysis.observations.opportunities.map((opp, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50/40 border border-amber-200/70"
                        >
                          <span className="text-[#b8860b] font-bold">&bull;</span>
                          <span>{opp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[11px] text-amber-900 bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <strong>{isTa ? "முக்கிய குறிப்பு:" : "Safety & Measurement Notice:"}</strong>{" "}
                  {analysis.safetyNotice}
                </p>
              </section>

              {/* 3 Style Directions */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-serif font-bold text-[#5c3d2e]">
                    {isTa
                      ? "3. உங்களுக்கான 3 ஸ்டைல் யோசனைகள் (ஒன்றைத் தேர்ந்தெடுக்கவும்)"
                      : "3. Pick a Preliminary Style Direction"}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analysis.styleDirections.map((style) => {
                    const isSelected = selectedStyleId === style.id;
                    return (
                      <div
                        key={style.id}
                        className={cn(
                          "rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition bg-white",
                          isSelected
                            ? "border-[#5c3d2e] ring-2 ring-[#5c3d2e]/20 shadow-md"
                            : "border-[#e7e0d8] hover:border-[#b8860b]"
                        )}
                      >
                        <div className="space-y-3">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                            {style.label}
                          </span>

                          <div>
                            <h3 className="font-serif font-bold text-base text-[#1c1917]">
                              {isTa ? style.titleTa : style.title}
                            </h3>
                            <p className="text-xs text-[#78716c] mt-1 leading-relaxed">
                              {style.description}
                            </p>
                          </div>

                          {/* Colour Palette Hex Swatches */}
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-bold uppercase text-stone-500">
                              {isTa ? "வண்ணத் தட்டு" : "Colour Palette"}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {style.colourPalette.map((swatch, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-1.5 text-[11px] bg-stone-50 p-1.5 rounded border border-stone-200"
                                >
                                  <span
                                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: swatch.hex }}
                                  />
                                  <div className="truncate">
                                    <span className="font-medium text-stone-800 block truncate">
                                      {swatch.name}
                                    </span>
                                    <span className="font-mono text-[9px] text-stone-500">
                                      {swatch.hex}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Materials */}
                          <div className="space-y-1 text-xs">
                            <span className="text-[10px] font-bold uppercase text-stone-500 block">
                              {isTa ? "பொருட்கள் (Materials)" : "Suggested Materials"}
                            </span>
                            <ul className="space-y-1 text-stone-700 text-[11px]">
                              {style.materials.map((m, i) => (
                                <li key={i}>&bull; {m}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Lighting */}
                          <div className="space-y-1 text-xs">
                            <span className="text-[10px] font-bold uppercase text-stone-500 block">
                              {isTa ? "விளக்குகள் (Lighting)" : "Lighting Ideas"}
                            </span>
                            <ul className="space-y-1 text-stone-700 text-[11px]">
                              {style.lightingIdeas.map((l, i) => (
                                <li key={i}>&bull; {l}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedStyleId(style.id)}
                          className={cn(
                            "w-full min-h-11 py-2 px-3 rounded-xl text-xs font-bold transition",
                            isSelected
                              ? "bg-[#5c3d2e] text-white shadow-xs"
                              : "bg-[#f5f0ea] text-[#5c3d2e] hover:bg-[#e7e0d8]"
                          )}
                        >
                          {isSelected
                            ? isTa
                              ? "✓ தேர்ந்தெடுக்கப்பட்டது"
                              : "✓ Style Selected"
                            : isTa
                              ? "இந்த ஸ்டைலைத் தேர்ந்தெடுக்கவும்"
                              : "Select This Style Direction"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Follow-up Details & Share with Kavi's Team Enquiry Form */}
              <section className="bg-white border border-[#e7e0d8] rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#b8860b]">
                    {isTa ? "4. கவி குழுவிற்கு அனுப்பவும்" : "4. Share with Kavi's Team"}
                  </span>
                  <h2 className="text-xl font-serif font-bold text-[#1c1917]">
                    {isTa
                      ? "நேரடி தள அளவீடு & வடிவமைப்பு ஆலோசனை பெறுங்கள்"
                      : "Send Your Photo & Chosen Style to Our Senior Designer"}
                  </h2>
                  <p className="text-xs text-[#78716c]">
                    {isTa
                      ? "உங்கள் அறை புகைப்படம், AI யோசனை சுருக்கம் மற்றும் தேர்ந்தெடுத்த ஸ்டைல் ஆகியவை கவி இன்டீரியர் குழுவிற்கு அனுப்பப்படும்."
                      : "We will bundle your room photo, preliminary AI notes, and selected style into a priority enquiry for physical measurement."}
                  </p>
                </div>

                {/* Follow-up Questions Context */}
                {analysis.followUpQuestions.length > 0 && (
                  <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-1.5 text-xs text-stone-700">
                    <span className="font-bold text-[#5c3d2e] block">
                      {isTa
                        ? "வடிவமைப்பாளருக்கு உதவும் கூடுதல் தகவல்கள்:"
                        : "Helpful questions from Quanta before our designer calls:"}
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {analysis.followUpQuestions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <form onSubmit={handleShareWithTeam} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label
                        htmlFor={dimensionsId}
                        className="text-xs font-semibold text-stone-700"
                      >
                        {isTa ? "தோராய அளவு (தெரிந்தால்)" : "Rough Room Size (if known)"}
                      </label>
                      <input
                        id={dimensionsId}
                        type="text"
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                        placeholder="e.g. 12 ft x 10 ft"
                        className="w-full h-11 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor={budgetId} className="text-xs font-semibold text-stone-700">
                        {isTa ? "மெட்டீரியல் / பட்ஜெட் விருப்பம்" : "Preferred Material / Budget Tier"}
                      </label>
                      <select
                        id={budgetId}
                        value={budgetPreference}
                        onChange={(e) => setBudgetPreference(e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      >
                        <option value="Basic (Commercial Plywood / Laminate)">
                          Basic (Commercial Ply + Laminate)
                        </option>
                        <option value="Standard (Waterproof Marine Ply)">
                          Standard (Waterproof Marine Ply)
                        </option>
                        <option value="Premium (Acrylic / Veneer + Soft-close)">
                          Premium (Acrylic / Teak Veneer)
                        </option>
                        <option value="Flexible — Advise after site visit">
                          Flexible — Advise after site visit
                        </option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor={notesId} className="text-xs font-semibold text-stone-700">
                        {isTa ? "குறிப்புகள்" : "Special Notes"}
                      </label>
                      <input
                        id={notesId}
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          isTa ? "உதாரணம்: TV unit + false ceiling" : "e.g. Need loft + TV wall unit"
                        }
                        className="w-full h-11 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-stone-100">
                    <div className="space-y-1">
                      <label htmlFor={nameId} className="text-xs font-bold text-stone-800">
                        {isTa ? "உங்கள் பெயர் *" : "Your Name *"}
                      </label>
                      <input
                        id={nameId}
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Karthikeyan"
                        className="w-full h-12 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor={phoneId} className="text-xs font-bold text-stone-800">
                        {isTa ? "மொபைல் / WhatsApp எண் *" : "Mobile / WhatsApp Number *"}
                      </label>
                      <input
                        id={phoneId}
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full h-12 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor={cityId} className="text-xs font-bold text-stone-800">
                        {isTa ? "நகரம் / மாவட்டம் *" : "City / District *"}
                      </label>
                      <input
                        id={cityId}
                        type="text"
                        required
                        list="tn-cities-list"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Chennai, Coimbatore, Madurai"
                        className="w-full h-12 px-3 rounded-lg border border-stone-300 text-sm bg-white focus:ring-2 focus:ring-[#5c3d2e]/40 focus:outline-none"
                      />
                      <datalist id="tn-cities-list">
                        {siteConfig.coverage.keyDistricts.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingEnquiry}
                    className="w-full min-h-12 py-3 px-6 rounded-xl bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-bold text-sm shadow-md transition disabled:opacity-50"
                  >
                    {isSubmittingEnquiry
                      ? isTa
                        ? "அனுப்புகிறது..."
                        : "Sharing with Kavi's Team..."
                      : isTa
                        ? "கவி குழுவுடன் பகிரவும் (Share with Kavi's Team)"
                        : "Share with Kavi's Team"}
                  </button>
                </form>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
