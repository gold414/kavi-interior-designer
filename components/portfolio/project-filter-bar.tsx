"use client";

import { useState } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ProjectFilterBarProps = {
  locale: string;
  totalResults: number;
};

const SERVICE_OPTIONS = [
  { value: "all", labelEn: "All Services", labelTa: "அனைத்து சேவைகள்" },
  { value: "modular-kitchen", labelEn: "Modular Kitchen", labelTa: "மாடுலர் கிச்சன்" },
  { value: "wardrobes", labelEn: "Wardrobes & Lofts", labelTa: "வார்ட்ரோப்" },
  { value: "tv-unit", labelEn: "TV Unit & Showcase", labelTa: "டிவி ஷோகேஸ்" },
  { value: "false-ceiling", labelEn: "False Ceiling", labelTa: "சீலிங்" },
  { value: "residential", labelEn: "Residential", labelTa: "குடியிருப்பு" },
  { value: "commercial", labelEn: "Commercial", labelTa: "வணிகம்" },
  { value: "painting", labelEn: "Painting", labelTa: "பெயிண்டிங்" },
];

const PROPERTY_OPTIONS = [
  { value: "all", labelEn: "All Properties", labelTa: "அனைத்து இடங்கள்" },
  { value: "house", labelEn: "Independent House", labelTa: "தனி வீடு" },
  { value: "apartment", labelEn: "Apartment / Flat", labelTa: "பிளாட்" },
  { value: "office", labelEn: "Office", labelTa: "அலுவலகம்" },
  { value: "showroom", labelEn: "Showroom", labelTa: "ஷோரூம்" },
  { value: "shop", labelEn: "Retail Shop", labelTa: "கடை" },
];

const CITY_OPTIONS = [
  { value: "all", labelEn: "All Cities", labelTa: "அனைத்து ஊர்கள்" },
  { value: "chennai", labelEn: "Chennai", labelTa: "சென்னை" },
  { value: "coimbatore", labelEn: "Coimbatore", labelTa: "கோயம்புத்தூர்" },
  { value: "madurai", labelEn: "Madurai", labelTa: "மதுரை" },
  { value: "salem", labelEn: "Salem", labelTa: "சேலம்" },
  { value: "tiruchirappalli", labelEn: "Tiruchirappalli", labelTa: "திருச்சி" },
  { value: "erode", labelEn: "Erode", labelTa: "ஈரோடு" },
];

export function ProjectFilterBar({ locale, totalResults }: ProjectFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const currentService = searchParams.get("service") || "all";
  const currentPropertyType = searchParams.get("propertyType") || "all";
  const currentCity = searchParams.get("city") || "all";

  const isTa = locale === "ta";

  // Count active non-default filters
  const activeFiltersCount =
    (currentService !== "all" ? 1 : 0) +
    (currentPropertyType !== "all" ? 1 : 0) +
    (currentCity !== "all" ? 1 : 0);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    // Reset page to 1 whenever filters change
    params.delete("page");

    router.push(`${pathname}?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push(pathname);
    setIsMobileDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Desktop Filters Bar (Hidden on small screens) */}
      <div className="hidden lg:flex items-center justify-between gap-4 p-4 rounded-xl border border-border bg-surface shadow-xs">
        {/* Service Pills */}
        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          <span className="text-xs font-semibold text-text-muted mr-1">
            {isTa ? "சேவை:" : "Service:"}
          </span>
          {SERVICE_OPTIONS.map((opt) => {
            const isActive = currentService === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateFilter("service", opt.value)}
                className={cn(
                  "min-h-9 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer",
                  isActive
                    ? "bg-primary text-white font-semibold shadow-2xs"
                    : "bg-surface-muted text-text-muted hover:text-text hover:bg-border/60"
                )}
              >
                {isTa ? opt.labelTa : opt.labelEn}
              </button>
            );
          })}
        </div>

        {/* Dropdowns for Property Type & City */}
        <div className="flex items-center gap-3 shrink-0 border-l border-border pl-4">
          {/* Property Dropdown */}
          <select
            value={currentPropertyType}
            onChange={(e) => updateFilter("propertyType", e.target.value)}
            className="min-h-10 text-xs rounded-lg border border-border bg-surface px-3 py-2 text-text focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label={isTa ? "இட வகை" : "Property Type"}
          >
            {PROPERTY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isTa ? opt.labelTa : opt.labelEn}
              </option>
            ))}
          </select>

          {/* City Dropdown */}
          <select
            value={currentCity}
            onChange={(e) => updateFilter("city", e.target.value)}
            className="min-h-10 text-xs rounded-lg border border-border bg-surface px-3 py-2 text-text focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label={isTa ? "ஊர்" : "City"}
          >
            {CITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isTa ? opt.labelTa : opt.labelEn}
              </option>
            ))}
          </select>

          {/* Clear button if filters are active */}
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-medium text-error hover:underline px-2 py-1"
            >
              {isTa ? "அனைத்தையும் நீக்கு" : "Reset"}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Filter Trigger Bar (Visible on mobile & tablet) */}
      <div className="lg:hidden flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-surface shadow-xs">
        <Button
          type="button"
          variant="secondary"
          size="md"
          fullWidth
          onClick={() => setIsMobileDrawerOpen(true)}
          className="justify-between"
        >
          <span className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
            <span>{isTa ? "வடிகட்டிகள் (Filters)" : "Filter Projects"}</span>
          </span>
          {activeFiltersCount > 0 ? (
            <Badge variant="accent">{activeFiltersCount} Active</Badge>
          ) : (
            <span className="text-xs text-text-muted">{totalResults} Projects</span>
          )}
        </Button>

        {activeFiltersCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={clearAllFilters}
            className="text-xs text-error shrink-0"
          >
            {isTa ? "நீக்கு" : "Reset"}
          </Button>
        )}
      </div>

      {/* Mobile Bottom-Sheet Filter Drawer */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs transition-opacity duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filter-title"
          onClick={() => setIsMobileDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-2xl border-t border-border bg-surface p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <h3 id="mobile-filter-title" className="text-lg font-bold font-serif text-primary">
                  {isTa ? "திட்டங்களை வடிகட்டுங்கள்" : "Filter Projects"}
                </h3>
                {activeFiltersCount > 0 && (
                  <Badge variant="accent">{activeFiltersCount} active</Badge>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-2 text-text-muted hover:text-text rounded-full hover:bg-surface-muted"
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>

            {/* Service Options */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-text-muted block">
                {isTa ? "சேவை (Service)" : "Interior Service"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SERVICE_OPTIONS.map((opt) => {
                  const isActive = currentService === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateFilter("service", opt.value)}
                      className={cn(
                        "min-h-12 px-3 py-2 rounded-lg text-xs font-medium text-left border transition-colors",
                        isActive
                          ? "bg-primary text-white border-primary font-semibold shadow-2xs"
                          : "bg-surface border-border text-text hover:bg-surface-muted"
                      )}
                    >
                      {isTa ? opt.labelTa : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Property Type Options */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-text-muted block">
                {isTa ? "இட வகை (Property Type)" : "Property Type"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PROPERTY_OPTIONS.map((opt) => {
                  const isActive = currentPropertyType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateFilter("propertyType", opt.value)}
                      className={cn(
                        "min-h-12 px-3 py-2 rounded-lg text-xs font-medium text-left border transition-colors",
                        isActive
                          ? "bg-primary text-white border-primary font-semibold shadow-2xs"
                          : "bg-surface border-border text-text hover:bg-surface-muted"
                      )}
                    >
                      {isTa ? opt.labelTa : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* City Options */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-text-muted block">
                {isTa ? "ஊர் / நகரம் (City)" : "City / Region"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CITY_OPTIONS.map((opt) => {
                  const isActive = currentCity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateFilter("city", opt.value)}
                      className={cn(
                        "min-h-12 px-3 py-2 rounded-lg text-xs font-medium text-left border transition-colors",
                        isActive
                          ? "bg-primary text-white border-primary font-semibold shadow-2xs"
                          : "bg-surface border-border text-text hover:bg-surface-muted"
                      )}
                    >
                      {isTa ? opt.labelTa : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="pt-3 border-t border-border flex items-center gap-3">
              {activeFiltersCount > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={clearAllFilters}
                  className="flex-1"
                >
                  {isTa ? "அனைத்தையும் நீக்கு" : "Reset"}
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="flex-1"
              >
                {isTa ? "முடிவுகளைக் காண்க" : `View ${totalResults} Results`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
