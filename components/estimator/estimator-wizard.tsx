"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import {
  CalculationResult,
  DimensionInputs,
  EstimateRequestItem,
  MaterialTier,
  ServiceSlug,
} from "@/lib/pricing/types";
import { ESTIMATE_DISCLAIMER } from "@/lib/pricing/calculate";
import { getStoredAttribution, track } from "@/lib/analytics";
import { calculateEstimatePublicAction, submitEstimateLeadAction } from "@/app/actions/estimator";
import { siteConfig } from "@/lib/site-config";

interface EstimatorWizardProps {
  locale?: "en" | "ta";
}

const STORAGE_KEY = "kavi_estimator_progress_v2";

function getInitialDraft(): {
  selectedServices?: ServiceSlug[];
  dimensions?: Record<string, DimensionInputs>;
  selectedTier?: MaterialTier;
  unit?: "ft" | "m";
  kitchen3dConceptNote?: string;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function EstimatorWizard({ locale = "en" }: EstimatorWizardProps) {
  const isTa = locale === "ta";

  // Wizard Steps:
  // 1: Select Service(s)
  // 2: Space Details (Dimensions & Presets)
  // 3: Material Tier & Extras
  // 4: Estimated Range Result (With Mandatory Disclaimer)
  // 5: Connect / Lead Capture (Name, Phone, City)
  // 6: Success & WhatsApp Sharing
  const [step, setStep] = useState<number>(1);
  const [selectedServices, setSelectedServices] = useState<ServiceSlug[]>(
    () => getInitialDraft()?.selectedServices || ["modular-kitchen"]
  );
  const [unit, setUnit] = useState<"ft" | "m">(() => getInitialDraft()?.unit || "ft");
  const [dimensions, setDimensions] = useState<Record<string, DimensionInputs>>(() => ({
    "modular-kitchen": { kitchenPreset: "medium", kitchenLayout: "l-shape", wallA: 10, wallB: 8 },
    wardrobes: { wardrobePreset: "3-door", wardrobeWidth: 6, wardrobeHeight: 7, hasLoft: true },
    "tv-unit": { tvPreset: "standard", tvWidth: 6, tvHeight: 5 },
    "false-ceiling": {
      ceilingPreset: "bedroom",
      roomLength: 12,
      roomWidth: 10,
      coveLighting: true,
    },
    painting: { paintingPreset: "2bhk", paintType: "interior" },
    residential: { bhkType: "2bhk" },
    commercial: { areaSqft: 1000 },
    ...(getInitialDraft()?.dimensions || {}),
  }));
  const [selectedTier, setSelectedTier] = useState<MaterialTier>(
    () => getInitialDraft()?.selectedTier || "standard"
  );
  const [estimateResult, setEstimateResult] = useState<CalculationResult | null>(null);

  // Contact info
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("Chennai");
  const [customerNotes, setCustomerNotes] = useState(
    () => getInitialDraft()?.kitchen3dConceptNote || ""
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  // Save to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedServices,
          dimensions,
          selectedTier,
          unit,
          kitchen3dConceptNote: customerNotes || undefined,
        })
      );
    } catch {
      // Ignore
    }
  }, [selectedServices, dimensions, selectedTier, unit, customerNotes]);

  const toggleService = (slug: ServiceSlug) => {
    setSelectedServices((prev) => {
      if (prev.includes(slug)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((s) => s !== slug);
      } else {
        return [...prev, slug];
      }
    });
  };

  const updateServiceDimension = (
    slug: string,
    field: string,
    value: string | number | boolean
  ) => {
    setDimensions((prev) => ({
      ...prev,
      [slug]: {
        ...prev[slug],
        [field]: value,
      },
    }));
  };

  const calculateEstimateNow = () => {
    const items: EstimateRequestItem[] = selectedServices.map((slug) => ({
      serviceSlug: slug,
      tier: selectedTier,
      dimensions: {
        ...dimensions[slug],
        unit,
      },
    }));

    startTransition(async () => {
      const res = await calculateEstimatePublicAction(items);
      setEstimateResult(res);
      setStep(4);
      track("estimate_completed", {
        services: selectedServices.join(","),
        tier: selectedTier,
        low: res.totalLow,
        high: res.totalHigh,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const attr = getStoredAttribution();
    const formData = new FormData();
    formData.append("name", customerName);
    formData.append("phone", customerPhone);
    formData.append("city", customerCity);
    formData.append("notes", customerNotes);
    formData.append("service", selectedServices.join(", "));
    if (attr.utmSource) formData.append("utmSource", attr.utmSource);
    if (attr.utmMedium) formData.append("utmMedium", attr.utmMedium);
    if (attr.utmCampaign) formData.append("utmCampaign", attr.utmCampaign);
    if (attr.referrer) formData.append("referrer", attr.referrer);
    if (attr.landingPage) formData.append("landingPage", attr.landingPage);
    if (estimateResult) {
      formData.append("estimateJson", JSON.stringify(estimateResult));
    }

    startTransition(async () => {
      const res = await submitEstimateLeadAction(formData);
      if (res.success) {
        setSubmittedLeadId(res.leadId || "confirmed");
        track("enquiry_submitted", { source: "cost_estimator", city: customerCity });
        setStep(6);
        // Clear local draft
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {}
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setFormError(res.error || "Please verify your details.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      }
    });
  };

  const servicesConfig: {
    slug: ServiceSlug;
    name: string;
    nameTa: string;
    icon: string;
    desc: string;
  }[] = [
    {
      slug: "modular-kitchen",
      name: "Modular Kitchen",
      nameTa: "மாடுலர் சமையலறை",
      icon: "🍳",
      desc: "Base & wall cabinets, counter units, pull-out baskets",
    },
    {
      slug: "wardrobes",
      name: "Wardrobes & Lofts",
      nameTa: "வார்ட்ரோப் & அலமாரி",
      icon: "🚪",
      desc: "Bedrooms storage, sliding or hinged doors, top lofts",
    },
    {
      slug: "tv-unit",
      name: "TV Unit & Showcase",
      nameTa: "டிவி ஷோகேஸ்",
      icon: "📺",
      desc: "Feature wall paneling, floating consoles, decorative shelves",
    },
    {
      slug: "false-ceiling",
      name: "False Ceiling & Lighting",
      nameTa: "ஃபால்ஸ் சீலிங்",
      icon: "💡",
      desc: "Gypsum boards, indirect LED cove lighting, designer rafters",
    },
    {
      slug: "painting",
      name: "Painting & Finishes",
      nameTa: "வர்ணம் பூசுதல்",
      icon: "🎨",
      desc: "Smooth putty preparation, premium interior & exterior emulsion",
    },
    {
      slug: "residential",
      name: "Complete Home Interiors",
      nameTa: "முழுமையான இல்ல அலங்காரம்",
      icon: "🏡",
      desc: "Full comprehensive interior execution (1BHK, 2BHK, 3BHK, Villa)",
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-md overflow-hidden max-w-2xl mx-auto">
      {customerNotes.includes("3D Kitchen Configurator") && step < 6 && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950 flex items-center justify-between gap-2">
          <span>
            <strong>✓ Kitchen Concept Loaded:</strong> Layout, finish &amp; size pre-filled from
            your Kitchen Preview.
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-800 shrink-0">
            Concept only
          </span>
        </div>
      )}
      {/* Progress Bar Header */}
      <div className="bg-stone-50 border-b border-stone-200 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between text-xs font-semibold text-stone-600 mb-2">
          <span>
            {step === 1 && (isTa ? "படி 1/5: சேவையை தேர்வு செய்யவும்" : "Step 1/5: Select Service")}
            {step === 2 &&
              (isTa ? "படி 2/5: அளவுகள் மற்றும் அமைப்பு" : "Step 2/5: Space Details & Sizes")}
            {step === 3 && (isTa ? "படி 3/5: தரநிலை தேர்வு" : "Step 3/5: Choose Material Quality")}
            {step === 4 &&
              (isTa ? "படி 4/5: உத்தேச செலவு விவரம்" : "Step 4/5: Estimated Budget Range")}
            {step === 5 && (isTa ? "படி 5/5: தொடர்புக்கு பதிவு" : "Step 5/5: Site Visit Contact")}
            {step === 6 && (isTa ? "நிறைவு: உறுதி செய்யப்பட்டது" : "Completed: Confirmed")}
          </span>
          <span className="font-mono text-[#5c3d2e]">
            {Math.min(100, Math.round((step / 5) * 100))}%
          </span>
        </div>
        <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-[#5c3d2e] h-full transition-all duration-300"
            style={{ width: `${Math.min(100, (step / 5) * 100)}%` }}
          />
        </div>
      </div>

      <div className="p-5 sm:p-8">
        {/* ==========================================
            STEP 1: SELECT SERVICES
           ========================================== */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                {isTa
                  ? "எந்த இன்டீரியர் வேலைக்கு செலவு பார்க்க வேண்டும்?"
                  : "Which spaces would you like to estimate?"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                {isTa
                  ? "ஒன்று அல்லது அதற்கு மேற்பட்ட சேவைகளைத் தேர்ந்தெடுக்கலாம்."
                  : "Select one or more services to calculate your combined budget range."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {servicesConfig.map((srv) => {
                const isSelected = selectedServices.includes(srv.slug);
                return (
                  <button
                    key={srv.slug}
                    type="button"
                    onClick={() => toggleService(srv.slug)}
                    className={`p-4 rounded-xl border-2 text-left transition flex items-start gap-3 min-h-[76px] ${
                      isSelected
                        ? "border-[#5c3d2e] bg-[#fdfaf6] shadow-sm"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    <span className="text-2xl">{srv.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-stone-900">
                          {isTa ? srv.nameTa : srv.name}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                            isSelected
                              ? "bg-[#5c3d2e] border-[#5c3d2e] text-white"
                              : "border-stone-300 bg-white"
                          }`}
                        >
                          {isSelected && "✓"}
                        </div>
                      </div>
                      <p className="text-xs text-stone-500 mt-1 line-clamp-1">{srv.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={selectedServices.length === 0}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#5c3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#4a3124] transition shadow-md disabled:opacity-50 min-h-[48px]"
              >
                {isTa ? "அடுத்த படி: அளவுகள் →" : "Next: Space Details →"}
              </button>
            </div>
          </div>
        )}

        {/* ==========================================
            STEP 2: SPACE DETAILS & DIMENSIONS
           ========================================== */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                  {isTa ? "இடத்தின் அளவுகள் மற்றும் அமைப்பு" : "Enter Space Dimensions"}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                  {isTa
                    ? "துல்லியமான அளவு தெரியாவிட்டால் மாதிரி அளவை தேர்வு செய்யலாம்."
                    : "Choose a typical room preset, or type in rough measurements."}
                </p>
              </div>

              {/* Unit Toggle */}
              <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setUnit("ft")}
                  className={`px-3 py-1.5 rounded-md transition ${
                    unit === "ft" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
                  }`}
                >
                  Feet (அடி)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit("m")}
                  className={`px-3 py-1.5 rounded-md transition ${
                    unit === "m" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
                  }`}
                >
                  Metres
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {/* MODULAR KITCHEN INPUTS */}
              {selectedServices.includes("modular-kitchen") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🍳</span>
                    <h3 className="font-bold text-sm text-stone-900">
                      Modular Kitchen Configuration
                    </h3>
                  </div>

                  {/* Preset vs Custom */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "compact", label: "Compact (8x6 ft)" },
                      { key: "medium", label: "Medium (10x8 ft)" },
                      { key: "large", label: "Large (12x10 ft)" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() =>
                          updateServiceDimension("modular-kitchen", "kitchenPreset", p.key)
                        }
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["modular-kitchen"]?.kitchenPreset === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {/* Layout choices */}
                  <div className="pt-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Counter Layout
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {[
                        { id: "straight", name: "Straight" },
                        { id: "l-shape", name: "L-Shape" },
                        { id: "u-shape", name: "U-Shape" },
                        { id: "parallel", name: "Parallel" },
                      ].map((lay) => (
                        <button
                          key={lay.id}
                          type="button"
                          onClick={() =>
                            updateServiceDimension("modular-kitchen", "kitchenLayout", lay.id)
                          }
                          className={`py-2 px-3 rounded-lg border text-center transition ${
                            dimensions["modular-kitchen"]?.kitchenLayout === lay.id
                              ? "bg-[#5c3d2e] text-white border-[#5c3d2e] font-bold"
                              : "bg-white border-stone-200 text-stone-700"
                          }`}
                        >
                          {lay.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* WARDROBES INPUTS */}
              {selectedServices.includes("wardrobes") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🚪</span>
                    <h3 className="font-bold text-sm text-stone-900">Wardrobes & Storage Size</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "2-door", label: "2-Door (4x7 ft)" },
                      { key: "3-door", label: "3-Door (6x7 ft)" },
                      { key: "4-door", label: "4-Door / Slider (8x7 ft)" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => updateServiceDimension("wardrobes", "wardrobePreset", p.key)}
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["wardrobes"]?.wardrobePreset === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dimensions["wardrobes"]?.hasLoft ?? true}
                      onChange={(e) =>
                        updateServiceDimension("wardrobes", "hasLoft", e.target.checked)
                      }
                      className="w-4 h-4 rounded text-[#5c3d2e] focus:ring-[#5c3d2e]"
                    />
                    <span>Include Top Loft storage up to ceiling (+2 ft height)</span>
                  </label>
                </div>
              )}

              {/* TV UNIT INPUTS */}
              {selectedServices.includes("tv-unit") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📺</span>
                    <h3 className="font-bold text-sm text-stone-900">TV Unit Showcase Size</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "compact", label: "Compact (4.5x4 ft)" },
                      { key: "standard", label: "Standard Wall (6x5 ft)" },
                      { key: "grand", label: "Grand Feature (8x6 ft)" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => updateServiceDimension("tv-unit", "tvPreset", p.key)}
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["tv-unit"]?.tvPreset === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* FALSE CEILING INPUTS */}
              {selectedServices.includes("false-ceiling") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💡</span>
                    <h3 className="font-bold text-sm text-stone-900">False Ceiling Scope</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "bedroom", label: "1 Bedroom (140 sq.ft)" },
                      { key: "living", label: "Living Room (240 sq.ft)" },
                      { key: "full-home", label: "Full Home (600 sq.ft)" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() =>
                          updateServiceDimension("false-ceiling", "ceilingPreset", p.key)
                        }
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["false-ceiling"]?.ceilingPreset === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dimensions["false-ceiling"]?.coveLighting ?? true}
                      onChange={(e) =>
                        updateServiceDimension("false-ceiling", "coveLighting", e.target.checked)
                      }
                      className="w-4 h-4 rounded text-[#5c3d2e] focus:ring-[#5c3d2e]"
                    />
                    <span>Include indirect cove lighting profiles for LED strips</span>
                  </label>
                </div>
              )}

              {/* PAINTING INPUTS */}
              {selectedServices.includes("painting") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🎨</span>
                    <h3 className="font-bold text-sm text-stone-900">Painting Carpet Area</h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "1bhk", label: "1BHK (~500 sq.ft carpet)" },
                      { key: "2bhk", label: "2BHK (~900 sq.ft carpet)" },
                      { key: "3bhk", label: "3BHK (~1400 sq.ft carpet)" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => updateServiceDimension("painting", "paintingPreset", p.key)}
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["painting"]?.paintingPreset === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* RESIDENTIAL FULL HOME */}
              {selectedServices.includes("residential") && (
                <div className="p-4 bg-stone-50/80 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🏡</span>
                    <h3 className="font-bold text-sm text-stone-900">Home Configuration</h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      { key: "1bhk", label: "1BHK Flat" },
                      { key: "2bhk", label: "2BHK Flat" },
                      { key: "3bhk", label: "3BHK Flat" },
                      { key: "villa", label: "Independent Villa" },
                    ].map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => updateServiceDimension("residential", "bhkType", p.key)}
                        className={`p-2.5 rounded-lg border text-center font-medium transition ${
                          dimensions["residential"]?.bhkType === p.key
                            ? "bg-white border-[#5c3d2e] text-[#5c3d2e] font-bold shadow-sm"
                            : "bg-white/70 border-stone-200 text-stone-600 hover:bg-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 min-h-[48px]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-8 py-3.5 bg-[#5c3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#4a3124] transition shadow-md min-h-[48px]"
              >
                {isTa ? "அடுத்த படி: தரம் →" : "Next: Material Quality →"}
              </button>
            </div>
          </div>
        )}

        {/* ==========================================
            STEP 3: MATERIAL TIER
           ========================================== */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                {isTa ? "மெட்டீரியல் தரநிலையை தேர்வு செய்யவும்" : "Choose Your Material Quality Tier"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                {isTa
                  ? "நேரடியான எளிய விளக்கம். எந்த ரகசிய வர்த்தக குறியீடுகளும் இல்லை."
                  : "Transparent, plain-language specifications with zero confusing trade jargon."}
              </p>
            </div>

            <div className="space-y-3">
              {/* Basic Card */}
              <div
                onClick={() => setSelectedTier("basic")}
                className={`p-4 sm:p-5 rounded-xl border-2 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selectedTier === "basic"
                    ? "border-[#5c3d2e] bg-[#fdfaf6] shadow-sm"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm sm:text-base">
                      {isTa ? "அடிப்படைத் தரம் (Basic)" : "Basic Tier — Value & Durability"}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700 border">
                      Sensible Budget
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    Commercial MR Grade Plywood (IS 303) with 0.8mm smooth matte mica. Reliable
                    everyday hardware and precision edge-banding.
                  </p>
                  <p className="text-[11px] text-stone-500 font-medium">
                    Ideal for: Rental apartments, utility storage, secondary bedrooms.
                  </p>
                </div>
                <div className="self-end sm:self-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                      selectedTier === "basic"
                        ? "bg-[#5c3d2e] border-[#5c3d2e] text-white"
                        : "border-stone-300"
                    }`}
                  >
                    {selectedTier === "basic" && "✓"}
                  </div>
                </div>
              </div>

              {/* Standard Card */}
              <div
                onClick={() => setSelectedTier("standard")}
                className={`p-4 sm:p-5 rounded-xl border-2 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative ${
                  selectedTier === "standard"
                    ? "border-[#5c3d2e] bg-[#fdfaf6] shadow-sm"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <div className="absolute top-2 right-3 text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                  Most Popular in Tamil Nadu
                </div>

                <div className="space-y-1 flex-1 pt-3 sm:pt-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm sm:text-base">
                      {isTa ? "சிறப்புத் தரம் (Standard)" : "Standard Tier — Waterproof & Soft-Close"}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                      Recommended
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    BWP Marine Grade Plywood (IS 710) for sink and wet areas, 1mm scratch-resistant
                    textured mica, and soft-close telescopic drawer channels and hinges.
                  </p>
                  <p className="text-[11px] text-stone-500 font-medium">
                    Ideal for: Master bedrooms, modern family kitchens, primary residences.
                  </p>
                </div>
                <div className="self-end sm:self-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                      selectedTier === "standard"
                        ? "bg-[#5c3d2e] border-[#5c3d2e] text-white"
                        : "border-stone-300"
                    }`}
                  >
                    {selectedTier === "standard" && "✓"}
                  </div>
                </div>
              </div>

              {/* Premium Card */}
              <div
                onClick={() => setSelectedTier("premium")}
                className={`p-4 sm:p-5 rounded-xl border-2 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selectedTier === "premium"
                    ? "border-[#5c3d2e] bg-[#fdfaf6] shadow-sm"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm sm:text-base">
                      {isTa ? "ஆடம்பரத் தரம் (Premium)" : "Premium Tier — Acrylic & Architectural"}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300">
                      Luxury Finish
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    High-density HDHMR board / Calibrated BWP, high-gloss anti-scratch acrylic or PU
                    finish, imported Blum/Hafele hardware, and integrated LED profile lighting.
                  </p>
                  <p className="text-[11px] text-stone-500 font-medium">
                    Ideal for: Luxury apartments, villas, high-traffic commercial showrooms.
                  </p>
                </div>
                <div className="self-end sm:self-center">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                      selectedTier === "premium"
                        ? "bg-[#5c3d2e] border-[#5c3d2e] text-white"
                        : "border-stone-300"
                    }`}
                  >
                    {selectedTier === "premium" && "✓"}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-3 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 min-h-[48px]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={calculateEstimateNow}
                disabled={isPending}
                className="px-8 py-3.5 bg-[#5c3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#4a3124] transition shadow-md disabled:opacity-50 min-h-[48px]"
              >
                {isPending
                  ? "Calculating..."
                  : isTa
                    ? "மதிப்பீட்டை பார்க்கவும் →"
                    : "Calculate My Estimate Range →"}
              </button>
            </div>
          </div>
        )}

        {/* ==========================================
            STEP 4: ESTIMATED RANGE RESULT (MANDATORY DISCLAIMER)
           ========================================== */}
        {step === 4 && estimateResult && (
          <div className="space-y-6 animate-fade-in">
            {estimateResult.success ? (
              <>
                <div className="text-center space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5c3d2e] bg-[#5c3d2e]/10 px-3 py-1 rounded-full">
                    {isTa ? "உத்தேச வரவுசெலவு மதிப்பீடு" : "Estimated Budget Range"}
                  </span>
                  <div className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">
                    ₹{estimateResult.totalLow.toLocaleString("en-IN")} — ₹
                    {estimateResult.totalHigh.toLocaleString("en-IN")}
                  </div>
                  <p className="text-xs text-stone-500">
                    Calculated for {estimateResult.items.length} selected space(s) at{" "}
                    {selectedTier.toUpperCase()} quality.
                  </p>
                </div>

                {/* MANDATORY DISCLAIMER BOX — HARD RULE */}
                <div className="bg-amber-50/80 border-2 border-amber-300/80 p-4 rounded-xl space-y-1.5 text-xs text-amber-950">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <span>⚠️</span>
                    <span>Important Estimation Notice:</span>
                  </div>
                  <p className="font-semibold leading-relaxed">
                    &ldquo;{ESTIMATE_DISCLAIMER}&rdquo;
                  </p>
                  <p className="text-[11px] text-amber-800">
                    This is an indicative cost range based on standard room dimensions. We never
                    present single exact figures without an on-site physical measurement by our
                    designer.
                  </p>
                </div>

                {/* Breakdown by Service */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Space-by-Space Estimated Breakdown:
                  </h3>
                  <div className="divide-y divide-stone-100 bg-stone-50 rounded-xl border border-stone-200 overflow-hidden">
                    {estimateResult.items.map((item, idx) => (
                      <div key={idx} className="p-3.5 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-stone-900 block">{item.serviceName}</span>
                          <span className="text-stone-500">
                            {item.calculatedAreaSqft} sq.ft scope • {item.breakdownNotes[0]}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-stone-900 block">
                            ₹{item.lowEstimate.toLocaleString("en-IN")} — ₹
                            {item.highEstimate.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[10px] text-stone-400 font-mono">
                            rule v{item.matchedRuleVersion}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-3 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 min-h-[48px]"
                  >
                    ← Edit Quality / Sizes
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="flex-1 py-3.5 bg-[#5c3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#4a3124] transition shadow-md min-h-[48px] text-center"
                  >
                    {isTa ? "இலவச தள அளவீட்டுக்கு பதிவு செய்க →" : "Book Free Site Measurement →"}
                  </button>
                </div>
              </>
            ) : (
              <div className="p-6 bg-red-50 text-red-800 rounded-xl text-xs space-y-3">
                <p className="font-bold">Estimation Note:</p>
                <p>
                  {estimateResult.fallbackMessage ||
                    "Please contact our team for a custom estimate."}
                </p>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 bg-red-800 text-white rounded text-xs font-bold"
                >
                  Restart Selection
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            STEP 5: LEAD CAPTURE (AFTER SHOWING RANGE)
           ========================================== */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                {isTa
                  ? "இலவச தள பார்வைக்கு பதிவு செய்யுங்கள்"
                  : "Save Your Estimate & Schedule Free Site Visit"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                {isTa
                  ? "எங்கள் சீனியர் டிசைனர் உங்கள் இடத்திற்கு நேரில் வந்து துல்லியமாக அளவெடுத்து இறுதி விவரங்களை வழங்குவார்."
                  : "Our designer will travel to your site anywhere in Tamil Nadu to take physical measurements and prepare your formal documentation."}
              </p>
            </div>

            {estimateResult && (
              <div className="bg-[#fdfaf6] p-3.5 rounded-xl border border-stone-200 text-xs flex items-center justify-between">
                <div>
                  <span className="text-stone-500 block">Your Calculated Estimate:</span>
                  <span className="font-bold text-[#5c3d2e] text-sm">
                    ₹{estimateResult.totalLow.toLocaleString("en-IN")} — ₹
                    {estimateResult.totalHigh.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-stone-500 font-medium">
                  {estimateResult.items.length} service(s)
                </span>
              </div>
            )}

            {formError && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Anand Kumar"
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#5c3d2e] outline-none min-h-[48px]"
                />
                {fieldErrors.name && (
                  <span className="text-xs text-red-600 font-medium mt-0.5 block">
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Mobile Number (WhatsApp Preferred) *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 98765 43210"
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#5c3d2e] outline-none min-h-[48px]"
                />
                <span className="text-[11px] text-stone-500 mt-1 block">
                  We use this exclusively to coordinate your designer visit. No spam calls.
                </span>
                {fieldErrors.phone && (
                  <span className="text-xs text-red-600 font-medium mt-0.5 block">
                    {fieldErrors.phone}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Project City / District in Tamil Nadu *
                </label>
                <select
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl bg-white focus:ring-2 focus:ring-[#5c3d2e] outline-none min-h-[48px]"
                >
                  {siteConfig.coverage.keyDistricts.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                  <option value="Other Tamil Nadu District">Other Tamil Nadu District</option>
                  <option value="Other State (Interstate)">Other State (Interstate Project)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Specific Area or Notes (Optional)
                </label>
                <textarea
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. Anna Nagar West, handover expected next month..."
                  className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-5 py-3 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 min-h-[48px]"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 py-3.5 bg-[#5c3d2e] text-white rounded-xl font-bold text-sm hover:bg-[#4a3124] transition shadow-md disabled:opacity-50 min-h-[48px]"
                >
                  {isPending
                    ? "Submitting..."
                    : isTa
                      ? "விவரங்களை பதிவு செய்க"
                      : "Submit & Schedule Visit"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==========================================
            STEP 6: SUCCESS & WHATSAPP
           ========================================== */}
        {step === 6 && (
          <div className="text-center space-y-5 py-4 animate-fade-in">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-2xl font-bold mx-auto border border-emerald-300">
              ✓
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold text-stone-900">
                {isTa ? "நன்றி! உங்கள் பதிவு பெறப்பட்டது." : "Thank You! Your Estimate is Saved."}
              </h2>
              {submittedLeadId && (
                <span className="text-[11px] font-mono text-stone-400 block">
                  Reference: {submittedLeadId}
                </span>
              )}
              <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
                {isTa
                  ? `வணக்கம் ${customerName}, எங்கள் தலைமை வடிவமைப்பாளர் விரைவில் ${customerPhone} எண்ணில் தொடர்பு கொண்டு அளவீடு நேரத்தை உறுதி செய்வார்.`
                  : `Hello ${customerName}, our senior design team has received your enquiry. We will contact you at ${customerPhone} to arrange your site visit.`}
              </p>
            </div>

            {estimateResult && (
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 max-w-sm mx-auto text-xs text-left space-y-1">
                <span className="text-stone-500 block">Saved Estimate Range:</span>
                <span className="text-base font-bold text-[#5c3d2e] font-serif block">
                  ₹{estimateResult.totalLow.toLocaleString("en-IN")} — ₹
                  {estimateResult.totalHigh.toLocaleString("en-IN")}
                </span>
                <span className="text-stone-600 text-[11px] block">Location: {customerCity}</span>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`tel:${siteConfig.contact.phone.replace(/[^0-9+]/g, "")}`}
                className="w-full sm:w-auto px-6 py-3 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-black transition flex items-center justify-center gap-2 min-h-[48px]"
              >
                <span>📞 Call Designer Directly</span>
              </a>

              {estimateResult && (
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Hello Kavi Interior Designer! My name is ${customerName} from ${customerCity}. I used your online estimator for ${selectedServices.join(", ")} and got an estimated range of ₹${estimateResult.totalLow.toLocaleString("en-IN")} to ₹${estimateResult.totalHigh.toLocaleString("en-IN")}. I would like to schedule a site measurement visit.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 bg-[#25D366] text-white rounded-xl text-xs font-bold hover:bg-[#20b858] transition flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <span>💬 Share on WhatsApp</span>
                </a>
              )}
            </div>

            <div className="pt-4 border-t">
              <Link href="/projects" className="text-xs text-[#5c3d2e] font-bold hover:underline">
                Browse Completed Projects in Tamil Nadu →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
