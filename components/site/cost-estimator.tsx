"use client";

import { useState, useId } from "react";
import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { track } from "@/lib/analytics";

interface ServiceTier {
  id: string;
  name: string;
  nameTa: string;
  defaultSqft: number;
  minSqft: number;
  maxSqft: number;
  unit: string;
  unitTa: string;
  rates: {
    standard: { low: number; high: number; label: string; labelTa: string };
    premium: { low: number; high: number; label: string; labelTa: string };
    luxury: { low: number; high: number; label: string; labelTa: string };
  };
}

const ESTIMATION_DATA: ServiceTier[] = [
  {
    id: "modular-kitchen",
    name: "Modular Kitchen",
    nameTa: "மாடுலர் சமையலறை",
    defaultSqft: 120,
    minSqft: 40,
    maxSqft: 400,
    unit: "sq.ft. of woodwork",
    unitTa: "ச.அடி மரவேலை",
    rates: {
      standard: {
        low: 1100,
        high: 1400,
        label: "MR Ply + 0.8mm Laminate",
        labelTa: "MR பிளை + 0.8mm லேமினேட்",
      },
      premium: {
        low: 1450,
        high: 1850,
        label: "BWP Marine Ply + 1mm Laminate + Soft Close",
        labelTa: "BWP மெரைன் பிளை + சாஃப்ட் க்ளோஸ்",
      },
      luxury: {
        low: 1900,
        high: 2600,
        label: "BWP Ply + Acrylic / PU Finish + Hafele/Hettich",
        labelTa: "அக்ரிலிக் / PU ஃபினிஷ் + பிரீமியம் ஃபிட்டிங்ஸ்",
      },
    },
  },
  {
    id: "wardrobes",
    name: "Wardrobes & Lofts",
    nameTa: "வார்ட்ரோப் & லாஃப்ட்",
    defaultSqft: 100,
    minSqft: 30,
    maxSqft: 500,
    unit: "sq.ft. frontal area",
    unitTa: "ச.அடி பரப்பளவு",
    rates: {
      standard: {
        low: 950,
        high: 1250,
        label: "Commercial Ply + 0.8mm Laminate",
        labelTa: "கமர்ஷியல் பிளை + லேமினேட்",
      },
      premium: {
        low: 1300,
        high: 1650,
        label: "BWR/BWP Marine + 1mm Textured Laminate",
        labelTa: "BWR/BWP மெரைன் + 1mm லேமினேட்",
      },
      luxury: {
        low: 1750,
        high: 2400,
        label: "Floor-to-Ceiling Sliding + Glass/PU Accents",
        labelTa: "ஸ்லைடிங் கிளாஸ் / PU பூச்சு",
      },
    },
  },
  {
    id: "false-ceiling",
    name: "False Ceiling & Lighting",
    nameTa: "போலி கூரை & விளக்குகள்",
    defaultSqft: 250,
    minSqft: 80,
    maxSqft: 2000,
    unit: "sq.ft. ceiling area",
    unitTa: "ச.அடி கூரை பரப்பு",
    rates: {
      standard: {
        low: 110,
        high: 140,
        label: "Saint-Gobain Gyproc Gypsum + Standard Paint",
        labelTa: "ஜிப்சம் போர்டு + பெயிண்ட்",
      },
      premium: {
        low: 145,
        high: 190,
        label: "Gypsum + Cove Profiles + LED Strip Provision",
        labelTa: "கோவ் விளக்கு வடிவம் + எல்இடி",
      },
      luxury: {
        low: 195,
        high: 280,
        label: "Designer Wooden Rafters / CNC Panels + Architectural Lights",
        labelTa: "மர ராஃப்ட்டர் / சிஎன்சி பேனல்கள்",
      },
    },
  },
  {
    id: "tv-unit",
    name: "TV Unit & Showcase",
    nameTa: "டிவி யூனிட் & ஷோகேஸ்",
    defaultSqft: 60,
    minSqft: 25,
    maxSqft: 250,
    unit: "sq.ft. wall area",
    unitTa: "ச.அடி சுவர் பரப்பு",
    rates: {
      standard: {
        low: 850,
        high: 1200,
        label: "Base Floating Console + Cable Management",
        labelTa: "ஃப்ளோட்டிங் கன்சோல் + லேமினேட்",
      },
      premium: {
        low: 1250,
        high: 1700,
        label: "Fluted Panel Wall Backdrop + Tinted Glass Shelves",
        labelTa: "ஃப்ளூட்டட் பேனல் + கண்ணாடி அலமாரிகள்",
      },
      luxury: {
        low: 1800,
        high: 2500,
        label: "Veneer / PU Polish Finish + Profile Light Accents",
        labelTa: "வீனியர் / PU பாலிஷ் + புரொஃபைல் லைட்டிங்",
      },
    },
  },
  {
    id: "painting",
    name: "Interior & Exterior Painting",
    nameTa: "பெயிண்டிங் பணிகள்",
    defaultSqft: 1200,
    minSqft: 300,
    maxSqft: 6000,
    unit: "sq.ft. wall area",
    unitTa: "ச.அடி சுவர் பரப்பு",
    rates: {
      standard: {
        low: 22,
        high: 32,
        label: "2 Coats Putty + 2 Coats Tractor/Standard Emulsion",
        labelTa: "புட்டி + டிராக்டர் எமல்ஷன்",
      },
      premium: {
        low: 35,
        high: 48,
        label: "Premium Putty + Primer + Asian Paints Royale",
        labelTa: "ராயல் எமல்ஷன் + உயர் பளபளப்பு",
      },
      luxury: {
        low: 52,
        high: 85,
        label: "Royale Luxury Emulsion + Metallic Accent Wall Design",
        labelTa: "ராயல் லக்சுரி + டெக்சர் சுவர்",
      },
    },
  },
  {
    id: "residential-2bhk",
    name: "Complete 2BHK Home Interiors",
    nameTa: "முழு 2BHK இல்ல இன்டீரியர்",
    defaultSqft: 850,
    minSqft: 500,
    maxSqft: 1500,
    unit: "sq.ft. built-up area",
    unitTa: "ச.அடி கட்டட பரப்பு",
    rates: {
      standard: {
        low: 450,
        high: 600,
        label: "Essential Woodwork (Kitchen, 2 Wardrobes, TV Unit)",
        labelTa: "அடிப்படை மரவேலைகள் (கிச்சன், 2 வார்ட்ரோப், டிவி)",
      },
      premium: {
        low: 650,
        high: 900,
        label: "Complete Interiors + False Ceiling + Modular Fittings",
        labelTa: "முழு இன்டீரியர் + சீலிங் + எல்இடி விளக்குகள்",
      },
      luxury: {
        low: 950,
        high: 1400,
        label: "End-to-End Turnkey + Premium Hardware + Wall Styling",
        labelTa: "உயர்ரக ஃபினிஷ் + முழு டர்ன்கீ தீர்வு",
      },
    },
  },
];

interface CostEstimatorProps {
  locale?: "en" | "ta";
}

export function CostEstimator({ locale = "en" }: CostEstimatorProps) {
  const isTa = locale === "ta";
  const [selectedServiceId, setSelectedServiceId] = useState<string>("modular-kitchen");
  const [area, setArea] = useState<number>(120);
  const [finishGrade, setFinishGrade] = useState<"standard" | "premium" | "luxury">("premium");
  const [roomPhoto, setRoomPhoto] = useState<string | null>(null);
  const fileInputId = useId();

  const currentService =
    ESTIMATION_DATA.find((s) => s.id === selectedServiceId) || ESTIMATION_DATA[0];

  const handleServiceChange = (id: string) => {
    const s = ESTIMATION_DATA.find((item) => item.id === id);
    if (s) {
      setSelectedServiceId(id);
      setArea(s.defaultSqft);
    }
  };

  const currentRates = currentService.rates[finishGrade];
  const lowTotal = Math.round(area * currentRates.low);
  const highTotal = Math.round(area * currentRates.high);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setRoomPhoto(event.target?.result as string);
        track("upload_room_photo_estimate", { service: selectedServiceId });
      };
      reader.readAsDataURL(file);
    }
  };

  const whatsappText = isTa
    ? `வணக்கம் கவி இன்டீரியர் டிசைனர்,\nநான் இணையதள மதிப்பீட்டுக் கருவி மூலம் கணக்கிட்டுள்ளேன்:\n- சேவை: ${currentService.nameTa}\n- அளவு: ${area} ${currentService.unitTa}\n- தரம்: ${currentRates.labelTa}\n- உத்தேச வரவுசெலவு: ${formatINR(lowTotal)} முதல் ${formatINR(highTotal)}\n\nஎங்கள் இடத்திற்கு நேரில் வந்து துல்லியமாக அளவெடுத்து அதிகாரப்பூர்வ மதிப்பீடு வழங்க இயலுமா?`
    : `Hi Kavi Interior Designer,\nI used your online cost estimator:\n- Service: ${currentService.name}\n- Area/Size: ${area} ${currentService.unit}\n- Material Grade: ${currentRates.label}\n- Estimated Range: ${formatINR(lowTotal)} - ${formatINR(highTotal)}\n\nCould you schedule a site visit to take measurements and confirm a formal quotation?`;

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <div className="bg-white border border-[#e7e0d8] rounded-2xl shadow-card overflow-hidden">
      {/* Sample Rates Disclaimer Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="text-amber-700 font-bold">ℹ️ [SAMPLE RATES FOR ESTIMATION]:</span>
          <span>
            Actual cost depends on physical site measurement, chosen materials, and labour.
          </span>
        </div>
        <span className="text-[11px] text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded border border-amber-200">
          30 Years Handcrafted Experience
        </span>
      </div>

      <div className="p-5 sm:p-8 space-y-6">
        {/* Step 1: Select Service / Room Type */}
        <div>
          <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2.5">
            1. {isTa ? "சேவை / அறையைத் தேர்வு செய்க" : "Select Service / Room Type"}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ESTIMATION_DATA.map((service) => {
              const isSelected = service.id === selectedServiceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => handleServiceChange(service.id)}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                    isSelected
                      ? "border-[#5c3d2e] bg-[#5c3d2e]/5 text-[#5c3d2e] ring-1 ring-[#5c3d2e]"
                      : "border-stone-200 hover:border-stone-300 text-stone-700 bg-stone-50/50"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold line-clamp-1">
                    {isTa ? service.nameTa : service.name}
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">
                    {service.defaultSqft} {isTa ? service.unitTa : service.unit}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Dimensions / Area Slider */}
        <div className="bg-stone-50 p-4 sm:p-5 rounded-xl border border-stone-200">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider">
              2. {isTa ? "அளவு / பரப்பளவு" : "Approximate Dimensions / Area"}
            </label>
            <div className="text-sm font-bold text-[#5c3d2e] bg-white px-3 py-1 rounded-md border border-stone-200">
              {area}{" "}
              <span className="text-xs text-stone-500 font-normal">
                {isTa ? currentService.unitTa : currentService.unit}
              </span>
            </div>
          </div>

          <input
            type="range"
            min={currentService.minSqft}
            max={currentService.maxSqft}
            step={5}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="w-full accent-[#5c3d2e] cursor-pointer h-2 bg-stone-200 rounded-lg"
          />

          <div className="flex justify-between text-[11px] text-stone-400 mt-2">
            <span>Min: {currentService.minSqft} sq.ft.</span>
            <span className="italic">Designer will measure physical site for final quote</span>
            <span>Max: {currentService.maxSqft} sq.ft.</span>
          </div>
        </div>

        {/* Step 3: Material & Finish Grade */}
        <div>
          <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2.5">
            3. {isTa ? "பொருட்கள் மற்றும் ஃபினிஷ் தரம்" : "Material Quality & Finish Tier"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(["standard", "premium", "luxury"] as const).map((tier) => {
              const info = currentService.rates[tier];
              const isSelected = finishGrade === tier;
              const tierTitles = {
                standard: { en: "Standard Value", ta: "ஸ்டாண்டர்ட் தரம்" },
                premium: { en: "Premium (Popular)", ta: "பிரீமியம் (பரிந்துரை)" },
                luxury: { en: "Luxury Bespoke", ta: "லக்சுரி தரம்" },
              };

              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFinishGrade(tier)}
                  className={`p-3.5 rounded-xl border text-left transition ${
                    isSelected
                      ? "border-[#5c3d2e] bg-[#5c3d2e]/5 ring-1 ring-[#5c3d2e]"
                      : "border-stone-200 bg-white hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-900 uppercase">
                      {isTa ? tierTitles[tier].ta : tierTitles[tier].en}
                    </span>
                    {tier === "premium" && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                        Best Value
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-600 mt-1 leading-snug">
                    {isTa ? info.labelTa : info.label}
                  </div>
                  <div className="text-xs font-mono font-semibold text-[#5c3d2e] mt-2">
                    ₹{info.low} &ndash; ₹{info.high} / sq.ft.
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculated Result Display Card */}
        <div className="bg-stone-900 text-white rounded-xl p-5 sm:p-6 shadow-md border border-stone-800">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1">
                {isTa ? "உத்தேச செலவு மதிப்பீடு" : "Estimated Cost Range"}
              </span>
              <div className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                {formatINR(lowTotal)} &ndash; {formatINR(highTotal)}
              </div>
              <p className="text-xs text-stone-300 mt-1 max-w-md">
                {isTa
                  ? "மாதிரி மதிப்பீடு மட்டுமே. இறுதி விலையானது நேரடி தள அளவீடு, பொருட்கள் மற்றும் லேபர் செலவை உள்ளடக்கியது."
                  : "Approximate planning estimate. Final price is confirmed after designer site visit and exact material selection."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("estimate_whatsapp_click", { service: selectedServiceId })}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold rounded-lg transition shadow-xs min-h-[48px]"
              >
                <span>💬</span>
                <span>{isTa ? "வாட்ஸ்ஆப்பில் கேட்கவும்" : "Discuss on WhatsApp"}</span>
              </a>

              <a
                href={`tel:${siteConfig.contact.phoneTel}`}
                onClick={() => track("estimate_call_click", { service: selectedServiceId })}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold rounded-lg border border-stone-700 transition min-h-[48px]"
              >
                <span>📞</span>
                <span>{isTa ? "நேரடி அழைப்பு" : "Call Designer"}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Room Photo Upload with Design Suggestions (Client Questionnaire YES Feature) */}
        <div className="border border-dashed border-stone-300 rounded-xl p-4 sm:p-5 bg-stone-50/70">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <span>📸</span>
                <span>
                  {isTa
                    ? "உங்கள் அறையின் புகைப்படத்தை பதிவேற்றுங்கள்"
                    : "Upload Your Room Photo for Free Design Advice"}
                </span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {isTa
                  ? "உங்கள் தற்போதைய அறையின் புகைப்படத்தை அனுப்பினால், எங்கள் சீனியர் டிசைனர் சிறந்த வடிவமைப்பு ஆலோசனைகளை வழங்குவார்."
                  : "Share a snapshot of your empty or existing room. Our designer will review layout possibilities before the site visit."}
              </p>
            </div>

            <div>
              <label
                htmlFor={fileInputId}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-lg border border-stone-300 cursor-pointer transition shadow-xs min-h-[44px]"
              >
                <span>📤</span>
                <span>{isTa ? "புகைப்படம் தேர்வு செய்க" : "Choose Photo"}</span>
              </label>
              <input
                id={fileInputId}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          </div>

          {roomPhoto && (
            <div className="mt-4 pt-4 border-t border-stone-200 flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-stone-300 shrink-0">
                <Image src={roomPhoto} alt="Uploaded room preview" fill className="object-cover" />
              </div>
              <div className="text-xs space-y-1">
                <div className="font-bold text-emerald-800 flex items-center gap-1">
                  <span>✓</span> {isTa ? "புகைப்படம் தயாராக உள்ளது" : "Photo loaded successfully"}
                </div>
                <p className="text-stone-500">
                  {isTa
                    ? "கீழே உள்ள 'இலவச தள அளவீடு முன்பதிவு' படிவத்தில் இதை இணைக்கலாம் அல்லது வாட்ஸ்ஆப் மூலம் நேரடியாக பகிரலாம்."
                    : "You can send this photo directly to our designer via WhatsApp for immediate suggestions."}
                </p>
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
                    `${whatsappText}\n\n(I have also attached a photo of my room for design suggestions)`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#25D366] font-bold inline-block hover:underline"
                >
                  {isTa ? "வாட்ஸ்ஆப்பில் அனுப்பவும் &rarr;" : "Send photo with quote request &rarr;"}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
