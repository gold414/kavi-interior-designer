"use client";

import React from "react";
import {
  CabinetFinishOption,
  CountertopOption,
  KitchenLayoutId,
  KITCHEN_3D_CONCEPT_NOTICE,
  KITCHEN_3D_CONCEPT_NOTICE_TA,
} from "@/lib/kitchen-3d/config";

interface Kitchen2DViewProps {
  layout: KitchenLayoutId;
  finish: CabinetFinishOption;
  countertop: CountertopOption;
  locale: "en" | "ta";
  fallbackReason?: string;
}

/**
 * Mode C: Lightweight 2D Interactive Elevation & Floorplan Visualizer.
 * Zero WebGL, zero Three.js downloads, instant mobile rendering.
 * Dynamically reflects all chosen layout styles, cabinet finishes, and countertop colours.
 */
export function Kitchen2DView({
  layout,
  finish,
  countertop,
  locale,
  fallbackReason,
}: Kitchen2DViewProps) {
  const isTa = locale === "ta";

  return (
    <div className="w-full h-full flex flex-col justify-between bg-[#fdfaf6] p-4 sm:p-6 select-none">
      {/* Mode Badge Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-200/80 text-stone-800 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          {isTa ? "எளிய 2D முறை (Mode C • Zero WebGL)" : "Lite 2D Architectural View (Mode C)"}
        </span>
        {fallbackReason && (
          <span className="text-stone-500 font-mono text-[10px]">
            Mode Reason: {fallbackReason}
          </span>
        )}
      </div>

      {/* Interactive Dual Architectural View (Elevation + Top Floorplan) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center my-auto py-4">
        {/* Main Elevation Illustration */}
        <div className="sm:col-span-7 bg-white rounded-xl border border-[#e7e0d8] p-4 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-2">
            {isTa
              ? "முன்பக்க தோற்றம் (Elevation Concept)"
              : "Front Elevation Preview (Placeholder Geometry)"}
          </span>
          <svg
            viewBox="0 0 320 190"
            className="w-full h-auto"
            aria-label="2D modular kitchen elevation"
          >
            {/* Back Wall */}
            <rect x="10" y="10" width="300" height="165" rx="4" fill="#F6F2EB" stroke="#E2D9CE" />
            {/* Backsplash */}
            <rect x="20" y="80" width="280" height="32" fill="#FFFFFF" stroke="#E5E7EB" />

            {/* Overhead Loft Row */}
            <g fill={finish.hex} stroke={finish.trimHex} strokeWidth="1.2">
              <rect x="20" y="18" width="54" height="22" rx="1" opacity="0.92" />
              <rect x="76" y="18" width="54" height="22" rx="1" opacity="0.92" />
              <rect x="132" y="18" width="56" height="22" rx="1" opacity="0.92" />
              <rect x="190" y="18" width="54" height="22" rx="1" opacity="0.92" />
              <rect x="246" y="18" width="54" height="22" rx="1" opacity="0.92" />
            </g>

            {/* Upper Wall Cabinets + Chimney Hood Gap */}
            <g fill={finish.hex} stroke={finish.trimHex} strokeWidth="1.2">
              <rect x="20" y="42" width="54" height="36" rx="1" />
              <rect x="76" y="42" width="54" height="36" rx="1" />
              <rect x="190" y="42" width="54" height="36" rx="1" />
              <rect x="246" y="42" width="54" height="36" rx="1" />
            </g>

            {/* Chimney Hood */}
            <path d="M150 42 L170 42 L182 68 L138 68 Z" fill="#292524" />
            <rect x="155" y="18" width="10" height="24" fill="#44403C" />

            {/* Countertop Slab */}
            <rect x="18" y="112" width="284" height="8" rx="1" fill={countertop.hex} />

            {/* Base Cabinets */}
            <g fill={finish.hex} stroke={finish.trimHex} strokeWidth="1.2">
              <rect x="20" y="120" width="54" height="46" rx="1" />
              <rect x="76" y="120" width="54" height="46" rx="1" />
              <rect x="132" y="120" width="56" height="46" rx="1" />
              <rect x="190" y="120" width="54" height="46" rx="1" />
              <rect x="246" y="120" width="54" height="46" rx="1" />
            </g>

            {/* Skirting Plinth */}
            <rect x="20" y="166" width="280" height="7" fill="#292524" opacity="0.85" />

            {/* Side Return Indicator for L-Shape / U-Shape */}
            {(layout === "l-shape" || layout === "u-shape" || layout === "island") && (
              <rect
                x="20"
                y="112"
                width="24"
                height="61"
                fill={countertop.hex}
                opacity="0.3"
                stroke={finish.trimHex}
                strokeDasharray="3 2"
              />
            )}
            {layout === "u-shape" && (
              <rect
                x="276"
                y="112"
                width="24"
                height="61"
                fill={countertop.hex}
                opacity="0.3"
                stroke={finish.trimHex}
                strokeDasharray="3 2"
              />
            )}
          </svg>
        </div>

        {/* Top-Down Layout Blueprint */}
        <div className="sm:col-span-5 bg-white rounded-xl border border-[#e7e0d8] p-4 shadow-xs space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
            {isTa ? "மேற்புற தள அமைப்பு (Top Plan)" : "Floorplan Footprint"}
          </span>
          <svg viewBox="0 0 180 140" className="w-full h-auto" aria-label="2D modular kitchen plan">
            <rect x="10" y="10" width="160" height="120" fill="#FAF8F5" stroke="#D6CFC7" rx="4" />
            {/* Main Back Run (all layouts) */}
            <rect
              x="22"
              y="18"
              width="136"
              height="28"
              fill={countertop.hex}
              stroke={finish.hex}
              strokeWidth="2.5"
              rx="2"
            />
            {/* Left Return Wing (L-Shape, U-Shape, Island) */}
            {(layout === "l-shape" || layout === "u-shape" || layout === "island") && (
              <rect
                x="22"
                y="18"
                width="28"
                height="92"
                fill={countertop.hex}
                stroke={finish.hex}
                strokeWidth="2.5"
                rx="2"
              />
            )}
            {/* Right Return Wing (U-Shape) */}
            {layout === "u-shape" && (
              <rect
                x="130"
                y="18"
                width="28"
                height="92"
                fill={countertop.hex}
                stroke={finish.hex}
                strokeWidth="2.5"
                rx="2"
              />
            )}
            {/* Center Breakfast Island */}
            {layout === "island" && (
              <rect
                x="74"
                y="74"
                width="76"
                height="28"
                fill={countertop.hex}
                stroke={finish.hex}
                strokeWidth="2.5"
                rx="2"
              />
            )}
            {/* Labels */}
            <text
              x="90"
              y="36"
              textAnchor="middle"
              fontSize="9"
              fill="#FFFFFF"
              fontFamily="monospace"
            >
              HOB + HOOD
            </text>
          </svg>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
            <div className="flex items-center gap-1.5">
              <span
                className="w-4 h-4 rounded border border-black/15 shrink-0"
                style={{ backgroundColor: finish.hex }}
              />
              <span className="truncate font-medium text-stone-700">{finish.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-4 h-4 rounded border border-black/15 shrink-0"
                style={{ backgroundColor: countertop.hex }}
              />
              <span className="truncate font-medium text-stone-700">{countertop.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Concept Disclaimer */}
      <p className="text-[11px] text-center text-amber-900 bg-amber-50 border border-amber-200 rounded-lg py-1.5 px-3 font-medium">
        {isTa ? KITCHEN_3D_CONCEPT_NOTICE_TA : KITCHEN_3D_CONCEPT_NOTICE}
      </p>
    </div>
  );
}
