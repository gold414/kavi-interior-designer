"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";

// Strictly zero 3D dependencies imported in initial page JS bundle.
// KitchenConfigurator loads dynamically ONLY after explicit user tap.
const KitchenConfiguratorDynamic = dynamic(
  () => import("./kitchen-configurator").then((mod) => mod.KitchenConfigurator),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white border border-[#e7e0d8] rounded-2xl p-8 text-center space-y-3 shadow-sm">
        <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 animate-pulse" />
        <p className="text-sm font-semibold text-[#5c3d2e]">
          Loading Interactive Kitchen Configurator...
        </p>
      </div>
    ),
  }
);

interface KitchenLauncherProps {
  locale?: "en" | "ta";
  defaultOpen?: boolean;
}

export function KitchenLauncher({ locale = "en", defaultOpen = false }: KitchenLauncherProps) {
  const [activated, setActivated] = useState(defaultOpen);
  const isTa = locale === "ta";

  if (activated) {
    return (
      <KitchenConfiguratorDynamic
        locale={locale}
        onClose={defaultOpen ? undefined : () => setActivated(false)}
      />
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#fdfaf6] to-[#f5f0ea] border border-[#e7e0d8] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="space-y-2 max-w-xl">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-[#5c3d2e] border border-amber-300">
          <span>🧊</span>
          <span>
            {isTa
              ? "3D & 2D மாடுலர் கிச்சன் மாதிரி"
              : "Interactive Kitchen Preview (Zero Initial Load)"}
          </span>
        </div>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1c1917]">
          {isTa
            ? "உங்கள் சமையலறை அமைப்பு & நிறங்களை நேரில் பார்த்துத் தேர்ந்தெடுக்கவும்"
            : "Visualize Your Modular Kitchen Layout & Colours"}
        </h3>
        <p className="text-sm text-[#78716c] leading-relaxed">
          {isTa
            ? "L-Shape, U-Shape, Straight அல்லது Island வடிவமைப்புகளையும் தேக்கு, ஐவரி, சேஜ் நிறங்களையும் உங்கள் மொபைலுக்கு ஏற்ற வேகத்தில் சோதித்துப் பாருங்கள்."
            : "Switch between L-Shape, U-Shape, Straight, and Island layouts with cabinet finishes and countertop stones. Automatically switches to lightweight 2D mode on budget phones and slower connections."}
        </p>
      </div>

      <div className="shrink-0 w-full md:w-auto">
        <button
          type="button"
          onClick={() => setActivated(true)}
          className="w-full md:w-auto min-h-12 px-6 py-3.5 rounded-xl bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>✨</span>
          <span>{isTa ? "3D சமையலறையை முயற்சிக்கவும்" : "Try the 3D kitchen"}</span>
        </button>
      </div>
    </div>
  );
}
