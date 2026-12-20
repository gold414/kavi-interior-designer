export type RenderMode = "A" | "B" | "C";

export type KitchenLayoutId = "straight" | "l-shape" | "u-shape" | "island";

export type KitchenSizePreset = "compact" | "medium" | "large";

export interface CabinetFinishOption {
  id: string;
  name: string;
  nameTa: string;
  hex: string;
  trimHex: string;
  roughness: number;
  metalness: number;
  recommendedTier: "basic" | "standard" | "premium";
  tierLabel: string;
}

export interface CountertopOption {
  id: string;
  name: string;
  nameTa: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export interface KitchenConceptSelection {
  layout: KitchenLayoutId;
  cabinetFinishId: string;
  countertopId: string;
  sizePreset: KitchenSizePreset;
}

export const KITCHEN_3D_CONCEPT_NOTICE = "Concept only, final design after site measurement";

export const KITCHEN_3D_CONCEPT_NOTICE_TA =
  "மாதிரி கருத்து மட்டுமே — நேரில் அளவீடு செய்த பின்பே இறுதி வடிவமைப்பு உறுதி செய்யப்படும்";

export const MODE_BUDGETS: Record<
  RenderMode,
  {
    label: string;
    labelTa: string;
    description: string;
    maxTriangles: number;
    maxDownloadKb: number;
    dprCap: number;
    shadows: boolean;
  }
> = {
  A: {
    label: "Mode A (High 3D)",
    labelTa: "உயர் தரம் (Mode A)",
    description: "Soft shadows, richer studio lighting, crisp pixel ratio up to 2x.",
    maxTriangles: 45000,
    maxDownloadKb: 3072,
    dprCap: 2,
    shadows: true,
  },
  B: {
    label: "Mode B (Balanced 3D)",
    labelTa: "சமநிலை (Mode B)",
    description: "Simplified geometry, real-time shadows disabled, pixel ratio capped at 1.5x.",
    maxTriangles: 15000,
    maxDownloadKb: 1200,
    dprCap: 1.5,
    shadows: false,
  },
  C: {
    label: "Mode C (Lite 2D)",
    labelTa: "எளிய 2D முறை (Mode C)",
    description:
      "Zero WebGL load. Interactive architectural 2D planner optimized for budget Android & 4G.",
    maxTriangles: 0,
    maxDownloadKb: 120,
    dprCap: 1,
    shadows: false,
  },
};

export const KITCHEN_LAYOUTS: Array<{
  id: KitchenLayoutId;
  name: string;
  nameTa: string;
  subtitle: string;
  estimatorLayout: "straight" | "l-shape" | "u-shape" | "parallel";
}> = [
  {
    id: "l-shape",
    name: "L-Shape",
    nameTa: "L-வடிவம்",
    subtitle: "Corner triangle workflow",
    estimatorLayout: "l-shape",
  },
  {
    id: "u-shape",
    name: "U-Shape",
    nameTa: "U-வடிவம்",
    subtitle: "Maximum storage & counter",
    estimatorLayout: "u-shape",
  },
  {
    id: "straight",
    name: "Straight Wall",
    nameTa: "நேர் சுவர்",
    subtitle: "Compact single-wall layout",
    estimatorLayout: "straight",
  },
  {
    id: "island",
    name: "Island Extension",
    nameTa: "ஐலேண்ட் கிச்சன்",
    subtitle: "L-Wall + center breakfast island",
    estimatorLayout: "l-shape",
  },
];

export const CABINET_FINISHES: CabinetFinishOption[] = [
  {
    id: "teak-grain",
    name: "Natural Teak Matte",
    nameTa: "இயற்கை தேக்கு",
    hex: "#6F4E37",
    trimHex: "#B8860B",
    roughness: 0.62,
    metalness: 0.08,
    recommendedTier: "standard",
    tierLabel: "Standard BWP Marine Ply + Laminate",
  },
  {
    id: "ivory-cream",
    name: "Warm Ivory Matte",
    nameTa: "வார்ம் ஐவரி",
    hex: "#EDE4D3",
    trimHex: "#8C6208",
    roughness: 0.45,
    metalness: 0.05,
    recommendedTier: "standard",
    tierLabel: "Standard BWP Marine Ply + Laminate",
  },
  {
    id: "sage-olive",
    name: "Tamil Craft Sage",
    nameTa: "சேஜ் கிரீன்",
    hex: "#4B6E58",
    trimHex: "#C7A252",
    roughness: 0.52,
    metalness: 0.06,
    recommendedTier: "standard",
    tierLabel: "Standard Matte Laminate",
  },
  {
    id: "dark-walnut",
    name: "Deep Walnut Veneer",
    nameTa: "டார்க் வால்நட்",
    hex: "#3E2920",
    trimHex: "#C59B27",
    roughness: 0.48,
    metalness: 0.1,
    recommendedTier: "premium",
    tierLabel: "Premium Acrylic / Veneer",
  },
  {
    id: "champagne-gloss",
    name: "Champagne Acrylic",
    nameTa: "ஷாம்பெயின் அக்ரிலிக்",
    hex: "#DDD3C3",
    trimHex: "#5C3D2E",
    roughness: 0.18,
    metalness: 0.14,
    recommendedTier: "premium",
    tierLabel: "Premium High-Gloss Acrylic",
  },
];

export const COUNTERTOP_COLOURS: CountertopOption[] = [
  {
    id: "black-galaxy",
    name: "Black Galaxy Granite",
    nameTa: "பிளாக் கேலக்ஸி கிரானைட்",
    hex: "#1E1F24",
    roughness: 0.22,
    metalness: 0.18,
  },
  {
    id: "kashmir-white",
    name: "Kashmir White Quartz",
    nameTa: "காஷ்மீர் ஒயிட் குவார்ட்ஸ்",
    hex: "#F1EFEA",
    roughness: 0.28,
    metalness: 0.06,
  },
  {
    id: "travertine-beige",
    name: "Sandstone Cream",
    nameTa: "மணல் கிரீம்",
    hex: "#D5C7B2",
    roughness: 0.36,
    metalness: 0.05,
  },
  {
    id: "charcoal-slate",
    name: "Charcoal Slate",
    nameTa: "கிரே ஸ்லேட்",
    hex: "#46484C",
    roughness: 0.34,
    metalness: 0.1,
  },
];

export const SIZE_PRESET_DIMS: Record<
  KitchenSizePreset,
  { label: string; wallA: number; wallB: number; wallC: number }
> = {
  compact: { label: "Compact (~8×8 ft)", wallA: 8, wallB: 8, wallC: 6 },
  medium: { label: "Medium (~10×8 ft)", wallA: 10, wallB: 8, wallC: 8 },
  large: { label: "Large (~12×10 ft)", wallA: 12, wallB: 10, wallC: 10 },
};
