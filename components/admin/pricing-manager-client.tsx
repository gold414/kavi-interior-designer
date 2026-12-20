"use client";

import { useState, useTransition } from "react";
import {
  PriceRule,
  ServiceSlug,
  MaterialTier,
  CalculationResult,
  EstimateRequestItem,
} from "@/lib/pricing/types";
import {
  updatePriceRuleAction,
  importPriceRulesCsvAction,
  previewEstimateAction,
} from "@/app/actions/admin-pricing";

interface PricingManagerClientProps {
  initialActiveRules: PriceRule[];
  initialHistory: PriceRule[];
}

export function PricingManagerClient({
  initialActiveRules,
  initialHistory,
}: PricingManagerClientProps) {
  const [activeTab, setActiveTab] = useState<"rules" | "preview" | "csv" | "history">("rules");
  const [activeRules, setActiveRules] = useState<PriceRule[]>(initialActiveRules);
  const [history, setHistory] = useState<PriceRule[]>(initialHistory);
  const [editingRule, setEditingRule] = useState<PriceRule | null>(null);
  const [isPending, startTransition] = useTransition();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Preview calculator state
  const [previewService, setPreviewService] = useState<ServiceSlug>("modular-kitchen");
  const [previewTier, setPreviewTier] = useState<MaterialTier>("standard");
  const [previewPreset, setPreviewPreset] = useState<string>("medium");
  const [previewResult, setPreviewResult] = useState<CalculationResult | null>(null);

  // CSV state
  const [csvStatus, setCsvStatus] = useState<{ message: string; isError?: boolean } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const servicesList: { slug: ServiceSlug; label: string }[] = [
    { slug: "modular-kitchen", label: "Modular Kitchen" },
    { slug: "wardrobes", label: "Wardrobes & Storage" },
    { slug: "tv-unit", label: "TV Unit & Showcase" },
    { slug: "false-ceiling", label: "False Ceiling & Lighting" },
    { slug: "painting", label: "Painting & Finishes" },
    { slug: "residential", label: "Complete Home Interiors" },
    { slug: "commercial", label: "Commercial Interiors" },
  ];

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updatePriceRuleAction(formData);
      if (res.success && res.rule) {
        showToast(`Rule updated to Version ${res.rule.version} successfully!`);
        // Update local active rules
        setActiveRules((prev) => {
          const filtered = prev.filter(
            (r) => !(r.serviceSlug === res.rule.serviceSlug && r.tier === res.rule.tier)
          );
          return [res.rule, ...filtered];
        });
        setHistory((prev) => [res.rule, ...prev]);
        setEditingRule(null);
      } else {
        alert(res.error || "Failed to update price rule");
      }
    });
  };

  const handleRunPreview = async () => {
    startTransition(async () => {
      const item: EstimateRequestItem = {
        serviceSlug: previewService,
        tier: previewTier,
        dimensions: {},
      };

      if (previewService === "modular-kitchen") {
        item.dimensions = { kitchenPreset: previewPreset as "compact" | "medium" | "large" };
      } else if (previewService === "wardrobes") {
        item.dimensions = {
          wardrobePreset: previewPreset as "2-door" | "3-door" | "4-door" | "slider",
        };
      } else if (previewService === "tv-unit") {
        item.dimensions = { tvPreset: previewPreset as "compact" | "standard" | "grand" };
      } else if (previewService === "false-ceiling") {
        item.dimensions = { ceilingPreset: previewPreset as "bedroom" | "living" | "full-home" };
      } else if (previewService === "painting") {
        item.dimensions = { paintingPreset: previewPreset as "1bhk" | "2bhk" | "3bhk" };
      } else if (previewService === "residential") {
        item.dimensions = { bhkType: previewPreset as "1bhk" | "2bhk" | "3bhk" | "villa" };
      } else {
        item.dimensions = { areaSqft: 1000 };
      }

      const res = await previewEstimateAction(item);
      setPreviewResult(res);
    });
  };

  const handleCsvExport = () => {
    const headers = [
      "serviceSlug",
      "tier",
      "ratePerSqft",
      "labourPerSqft",
      "minCharge",
      "rangeWidthLowPercent",
      "rangeWidthHighPercent",
      "materialSummary",
    ];

    const rows = activeRules.map((r) => [
      r.serviceSlug,
      r.tier,
      r.ratePerSqft,
      r.labourPerSqft,
      r.minCharge,
      r.rangeWidthLowPercent,
      r.rangeWidthHighPercent,
      `"${(r.materialSummary || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `kavi-interiors-price-rules-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCsvImportSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await importPriceRulesCsvAction(formData);
      if (res.success) {
        setCsvStatus({
          message: `Successfully imported ${res.importedCount} price rules!`,
        });
        showToast(`Imported ${res.importedCount} price rules successfully`);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setCsvStatus({
          message: res.error || (res.errors && res.errors.join("; ")) || "CSV Import failed",
          isError: true,
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1c1917] text-white px-5 py-3 rounded-lg shadow-xl border border-amber-500/30 flex items-center gap-3 animate-fade-in text-sm font-medium">
          <span className="text-amber-400">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex border-b border-stone-200 bg-white rounded-t-xl px-4 pt-2 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("rules")}
          className={`py-3 px-4 text-sm font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "rules"
              ? "border-[#5c3d2e] text-[#5c3d2e] font-semibold"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          Active Rules ({activeRules.length})
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`py-3 px-4 text-sm font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "preview"
              ? "border-[#5c3d2e] text-[#5c3d2e] font-semibold"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          Preview & Test Calculator
        </button>
        <button
          onClick={() => setActiveTab("csv")}
          className={`py-3 px-4 text-sm font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "csv"
              ? "border-[#5c3d2e] text-[#5c3d2e] font-semibold"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          CSV Import / Export
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`py-3 px-4 text-sm font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "history"
              ? "border-[#5c3d2e] text-[#5c3d2e] font-semibold"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          Version History ({history.length})
        </button>
      </div>

      {/* TAB 1: ACTIVE RULES */}
      {activeTab === "rules" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50/70 border border-amber-200/60 p-4 rounded-xl">
            <div>
              <h2 className="text-sm font-semibold text-amber-950">
                Live Price Rules (Owner Only Access)
              </h2>
              <p className="text-xs text-amber-800 mt-0.5">
                Modifications automatically bump rule versions and apply instantly to the customer
                estimator without redeployment.
              </p>
            </div>
            <button
              onClick={handleCsvExport}
              className="text-xs font-semibold px-3 py-2 bg-white border border-stone-300 rounded-md shadow-sm text-stone-800 hover:bg-stone-50 transition flex items-center justify-center gap-1.5 self-start sm:self-auto"
            >
              <span>Download Rate Sheet (CSV)</span>
            </button>
          </div>

          <div className="space-y-6">
            {servicesList.map((service) => {
              const serviceRules = activeRules.filter((r) => r.serviceSlug === service.slug);
              if (serviceRules.length === 0) return null;

              return (
                <div
                  key={service.slug}
                  className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm"
                >
                  <div className="bg-stone-50/80 px-4 py-3 border-b border-stone-200 flex items-center justify-between">
                    <h3 className="font-serif font-bold text-stone-900 text-sm md:text-base">
                      {service.label}
                    </h3>
                    <span className="text-xs text-stone-500 font-mono">slug: {service.slug}</span>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {serviceRules.map((rule) => {
                      const effectiveTotal = rule.ratePerSqft + rule.labourPerSqft;
                      return (
                        <div
                          key={rule.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                  rule.tier === "premium"
                                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                                    : rule.tier === "standard"
                                      ? "bg-blue-100 text-blue-900 border border-blue-300"
                                      : "bg-stone-100 text-stone-800 border border-stone-300"
                                }`}
                              >
                                {rule.tier} Tier
                              </span>
                              <span className="text-xs font-mono text-stone-400">
                                v{rule.version}
                              </span>
                              <span className="text-xs text-stone-500">
                                Active since{" "}
                                {new Date(rule.effectiveFrom).toLocaleDateString("en-IN")}
                              </span>
                            </div>

                            <p className="text-xs text-stone-600 line-clamp-2">
                              {rule.materialSummary || "Standard materials configured"}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-700 pt-1">
                              <span>
                                Material:{" "}
                                <strong className="text-stone-900">
                                  ₹{rule.ratePerSqft.toLocaleString("en-IN")}/sq.ft
                                </strong>
                              </span>
                              <span>•</span>
                              <span>
                                Labour:{" "}
                                <strong className="text-stone-900">
                                  ₹{rule.labourPerSqft.toLocaleString("en-IN")}/sq.ft
                                </strong>
                              </span>
                              <span>•</span>
                              <span className="text-emerald-700 font-semibold">
                                Total Base: ₹{effectiveTotal.toLocaleString("en-IN")}/sq.ft
                              </span>
                              {rule.minCharge > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-stone-500">
                                    Min: ₹{rule.minCharge.toLocaleString("en-IN")}
                                  </span>
                                </>
                              )}
                              <span>•</span>
                              <span className="text-stone-500 font-mono">
                                Range: -{rule.rangeWidthLowPercent}% / +{rule.rangeWidthHighPercent}
                                %
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end md:self-center">
                            <button
                              onClick={() => setEditingRule(rule)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 shadow-sm transition"
                            >
                              Edit Rate
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingRule && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Update Price Rule: {editingRule.serviceSlug} ({editingRule.tier})
                </h3>
                <p className="text-xs text-stone-500">
                  Current Version: v{editingRule.version} → Will bump to v{editingRule.version + 1}
                </p>
              </div>
              <button
                onClick={() => setEditingRule(null)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input type="hidden" name="serviceSlug" value={editingRule.serviceSlug} />
              <input type="hidden" name="tier" value={editingRule.tier} />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Material Rate / sq.ft (₹) *
                  </label>
                  <input
                    type="number"
                    name="ratePerSqft"
                    defaultValue={editingRule.ratePerSqft}
                    required
                    min="0"
                    step="1"
                    className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Labour Charge / sq.ft (₹) *
                  </label>
                  <input
                    type="number"
                    name="labourPerSqft"
                    defaultValue={editingRule.labourPerSqft}
                    required
                    min="0"
                    step="1"
                    className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Minimum Job Charge (₹)
                </label>
                <input
                  type="number"
                  name="minCharge"
                  defaultValue={editingRule.minCharge}
                  min="0"
                  step="100"
                  className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                />
                <span className="text-[11px] text-stone-500">
                  Base cost will never drop below this minimum threshold.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Low Range Width (-%)
                  </label>
                  <input
                    type="number"
                    name="rangeWidthLowPercent"
                    defaultValue={editingRule.rangeWidthLowPercent}
                    min="0"
                    max="50"
                    className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                  />
                  <span className="text-[11px] text-stone-500">e.g. 10 = Base minus 10%</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    High Range Width (+%)
                  </label>
                  <input
                    type="number"
                    name="rangeWidthHighPercent"
                    defaultValue={editingRule.rangeWidthHighPercent}
                    min="0"
                    max="50"
                    className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                  />
                  <span className="text-[11px] text-stone-500">e.g. 15 = Base plus 15%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Material Description / Brand Summary
                </label>
                <textarea
                  name="materialSummary"
                  defaultValue={editingRule.materialSummary || ""}
                  rows={2}
                  className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                  placeholder="e.g. BWP Marine Grade Plywood (IS 710) + 1mm Anti-Scratch Mica..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Audit Note / Reason for Update
                </label>
                <input
                  type="text"
                  name="notes"
                  placeholder="e.g. Updated for Q1 plywood supplier rate hike"
                  className="w-full text-sm px-3 py-2 border rounded-md focus:ring-2 focus:ring-[#5c3d2e] outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-md border border-stone-300 text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 text-xs font-semibold rounded-md bg-[#5c3d2e] text-white hover:bg-[#4a3124] disabled:opacity-50"
                >
                  {isPending ? "Saving Version..." : "Save New Version"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: PREVIEW ESTIMATE */}
      {activeTab === "preview" && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-6">
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base">
              Test & Preview Cost Estimate
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              Verify how your active price rules calculate customer estimates without having to
              submit a live enquiry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-200">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Service</label>
              <select
                value={previewService}
                onChange={(e) => {
                  setPreviewService(e.target.value as ServiceSlug);
                  setPreviewResult(null);
                }}
                className="w-full text-sm px-3 py-2 border rounded-md bg-white focus:ring-2 focus:ring-[#5c3d2e]"
              >
                {servicesList.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Material Tier</label>
              <select
                value={previewTier}
                onChange={(e) => {
                  setPreviewTier(e.target.value as MaterialTier);
                  setPreviewResult(null);
                }}
                className="w-full text-sm px-3 py-2 border rounded-md bg-white focus:ring-2 focus:ring-[#5c3d2e]"
              >
                <option value="basic">Basic Tier</option>
                <option value="standard">Standard Tier</option>
                <option value="premium">Premium Tier</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Scope / Preset</label>
              <select
                value={previewPreset}
                onChange={(e) => {
                  setPreviewPreset(e.target.value);
                  setPreviewResult(null);
                }}
                className="w-full text-sm px-3 py-2 border rounded-md bg-white focus:ring-2 focus:ring-[#5c3d2e]"
              >
                {previewService === "modular-kitchen" && (
                  <>
                    <option value="compact">Compact Kitchen (approx 45 sq.ft)</option>
                    <option value="medium">Medium Kitchen (approx 65 sq.ft)</option>
                    <option value="large">Large Kitchen (approx 90 sq.ft)</option>
                  </>
                )}
                {previewService === "wardrobes" && (
                  <>
                    <option value="2-door">2-Door Wardrobe (approx 28 sq.ft)</option>
                    <option value="3-door">3-Door Wardrobe (approx 42 sq.ft)</option>
                    <option value="4-door">4-Door / Slider (approx 56 sq.ft)</option>
                  </>
                )}
                {previewService === "tv-unit" && (
                  <>
                    <option value="compact">Compact TV Console (approx 18 sq.ft)</option>
                    <option value="standard">Standard Feature Wall (approx 30 sq.ft)</option>
                    <option value="grand">Grand Showcase (approx 48 sq.ft)</option>
                  </>
                )}
                {previewService === "false-ceiling" && (
                  <>
                    <option value="bedroom">Single Bedroom (approx 140 sq.ft)</option>
                    <option value="living">Living & Dining (approx 240 sq.ft)</option>
                    <option value="full-home">Full Home (approx 600 sq.ft)</option>
                  </>
                )}
                {previewService === "painting" && (
                  <>
                    <option value="1bhk">1BHK Apartment (approx 1,750 sq.ft surface)</option>
                    <option value="2bhk">2BHK Apartment (approx 3,150 sq.ft surface)</option>
                    <option value="3bhk">3BHK Apartment (approx 4,900 sq.ft surface)</option>
                  </>
                )}
                {previewService === "residential" && (
                  <>
                    <option value="1bhk">1BHK Full Home (550 sq.ft)</option>
                    <option value="2bhk">2BHK Full Home (950 sq.ft)</option>
                    <option value="3bhk">3BHK Full Home (1,450 sq.ft)</option>
                    <option value="villa">Independent Villa (2,400 sq.ft)</option>
                  </>
                )}
                {previewService === "commercial" && (
                  <option value="custom">Standard Commercial Floor (1,000 sq.ft)</option>
                )}
              </select>
            </div>
          </div>

          <button
            onClick={handleRunPreview}
            disabled={isPending}
            className="px-6 py-2.5 text-xs font-bold rounded-md bg-[#5c3d2e] text-white hover:bg-[#4a3124] transition shadow-sm"
          >
            {isPending ? "Calculating..." : "Calculate Test Estimate"}
          </button>

          {previewResult && (
            <div className="bg-amber-50/60 border border-amber-200/80 p-5 rounded-xl space-y-4 animate-fade-in">
              {previewResult.success ? (
                <>
                  <div className="flex items-center justify-between border-b border-amber-200/60 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Calculated Estimate Range
                      </span>
                      <div className="text-xl md:text-2xl font-bold font-serif text-[#5c3d2e] mt-0.5">
                        ₹{previewResult.totalLow.toLocaleString("en-IN")} — ₹
                        {previewResult.totalHigh.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 bg-white border border-amber-300 rounded font-mono text-amber-800">
                      Rule Version: v{previewResult.ruleVersions[0]?.version}
                    </span>
                  </div>

                  <div className="text-xs text-stone-700 space-y-1">
                    <p>
                      <strong>Area Calculated:</strong> {previewResult.items[0]?.calculatedAreaSqft}{" "}
                      sq.ft
                    </p>
                    <p>
                      <strong>Internal Base Cost:</strong> ₹
                      {previewResult.items[0]?.baseCost.toLocaleString("en-IN")} (Hidden from
                      public)
                    </p>
                    <p>
                      <strong>Mandatory Public Disclaimer:</strong>{" "}
                      <em>&ldquo;{previewResult.disclaimer}&rdquo;</em>
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-red-700 text-xs font-medium">
                  {previewResult.fallbackMessage}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CSV IMPORT / EXPORT */}
      {activeTab === "csv" && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-6">
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base">
              Spreadsheet Import & Export
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              Download your current rate sheet to Excel/Sheets, update rates per sq.ft, and
              re-import directly without manual form typing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Export Box */}
            <div className="p-5 border border-stone-200 rounded-xl space-y-3 bg-stone-50/50">
              <h4 className="text-sm font-bold text-stone-900">Step 1: Export Current Rates</h4>
              <p className="text-xs text-stone-600">
                Downloads all active price rules into a clean CSV spreadsheet with headers and
                formatting.
              </p>
              <button
                onClick={handleCsvExport}
                className="w-full py-2.5 text-xs font-bold rounded-md bg-stone-800 text-white hover:bg-stone-900 transition flex items-center justify-center gap-2"
              >
                <span>Download Active Rules (CSV)</span>
              </button>
            </div>

            {/* Import Box */}
            <div className="p-5 border border-stone-200 rounded-xl space-y-3 bg-stone-50/50">
              <h4 className="text-sm font-bold text-stone-900">Step 2: Upload Updated CSV</h4>
              <p className="text-xs text-stone-600">
                Upload your edited CSV file to bump versions and activate new rates immediately.
              </p>

              <form onSubmit={handleCsvImportSubmit} className="space-y-3">
                <input
                  type="file"
                  name="csvFile"
                  accept=".csv,text/csv"
                  className="w-full text-xs text-stone-700 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border file:border-stone-300 file:text-xs file:font-semibold file:bg-white hover:file:bg-stone-50"
                />

                <div className="text-[11px] text-stone-500 font-mono bg-white p-2 border rounded">
                  Format: serviceSlug, tier, ratePerSqft, labourPerSqft, minCharge, rangeLowPct,
                  rangeHighPct, materialSummary
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-2.5 text-xs font-bold rounded-md bg-[#5c3d2e] text-white hover:bg-[#4a3124] transition disabled:opacity-50"
                >
                  {isPending ? "Importing & Versioning..." : "Upload & Apply New Rates"}
                </button>
              </form>

              {csvStatus && (
                <div
                  className={`text-xs p-3 rounded border font-medium ${
                    csvStatus.isError
                      ? "bg-red-50 text-red-800 border-red-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200"
                  }`}
                >
                  {csvStatus.message}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VERSION HISTORY */}
      {activeTab === "history" && (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="bg-stone-50/80 px-4 py-3 border-b border-stone-200">
            <h3 className="font-serif font-bold text-stone-900 text-sm md:text-base">
              Price Rule Version Audit Log
            </h3>
            <p className="text-xs text-stone-500">
              Every past price rule version is preserved for reproducibility of past customer
              estimates and quotes.
            </p>
          </div>

          <div className="divide-y divide-stone-100 overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Rate / sq.ft</th>
                  <th className="px-4 py-3">Labour / sq.ft</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Effective Date</th>
                  <th className="px-4 py-3">Audit Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {history.map((rule) => (
                  <tr key={rule.id} className="hover:bg-stone-50/50">
                    <td className="px-4 py-3 font-mono font-bold text-stone-900">
                      v{rule.version}
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-900">{rule.serviceSlug}</td>
                    <td className="px-4 py-3 uppercase font-semibold text-[11px]">{rule.tier}</td>
                    <td className="px-4 py-3 font-mono">
                      ₹{rule.ratePerSqft.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      ₹{rule.labourPerSqft.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      {rule.active ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                          RETIRED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-500">
                      {new Date(rule.effectiveFrom).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-stone-500 max-w-xs truncate">
                      {rule.notes || rule.materialSummary || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
