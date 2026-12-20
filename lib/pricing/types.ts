export type ServiceSlug =
  | "modular-kitchen"
  | "wardrobes"
  | "tv-unit"
  | "false-ceiling"
  | "painting"
  | "residential"
  | "commercial";

export type MaterialTier = "basic" | "standard" | "premium";

export interface PriceRule {
  id: string;
  serviceSlug: ServiceSlug;
  tier: MaterialTier;
  ratePerSqft: number;
  labourPerSqft: number;
  minCharge: number;
  rangeWidthLowPercent: number; // e.g. 10 means base - 10%
  rangeWidthHighPercent: number; // e.g. 15 means base + 15%
  version: number;
  effectiveFrom: string; // ISO date
  effectiveTo?: string | null;
  active: boolean;
  notes?: string;
  materialSummary?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DimensionInputs {
  unit?: "ft" | "m";
  // Modular Kitchen
  kitchenLayout?: "straight" | "l-shape" | "u-shape" | "parallel";
  wallA?: number;
  wallB?: number;
  wallC?: number;
  kitchenPreset?: "compact" | "medium" | "large";
  // Wardrobes
  wardrobeWidth?: number;
  wardrobeHeight?: number;
  hasLoft?: boolean;
  wardrobePreset?: "2-door" | "3-door" | "4-door" | "slider";
  // TV Unit
  tvWidth?: number;
  tvHeight?: number;
  tvPreset?: "compact" | "standard" | "grand";
  // False Ceiling
  roomLength?: number;
  roomWidth?: number;
  ceilingArea?: number;
  coveLighting?: boolean;
  ceilingPreset?: "bedroom" | "living" | "full-home";
  // Painting
  carpetArea?: number;
  paintType?: "interior" | "exterior" | "both";
  paintCondition?: "fresh" | "repaint";
  paintingPreset?: "1bhk" | "2bhk" | "3bhk";
  // Full Home / Residential
  bhkType?: "1bhk" | "2bhk" | "3bhk" | "villa";
  homeCarpetArea?: number;
  // Generic / Custom area override
  areaSqft?: number;
}

export interface EstimateRequestItem {
  serviceSlug: ServiceSlug;
  tier: MaterialTier;
  dimensions: DimensionInputs;
  extras?: { [key: string]: boolean | number };
}

export interface CalculatedItemEstimate {
  serviceSlug: ServiceSlug;
  serviceName: string;
  calculatedAreaSqft: number;
  tier: MaterialTier;
  baseCost: number; // Internal only, not displayed to public
  lowEstimate: number;
  highEstimate: number;
  matchedRuleId: string;
  matchedRuleVersion: number;
  breakdownNotes: string[];
}

export interface CalculationResult {
  success: boolean;
  fallbackRequired: boolean;
  fallbackMessage?: string;
  items: CalculatedItemEstimate[];
  totalLow: number;
  totalHigh: number;
  ruleVersions: { ruleId: string; version: number; serviceSlug: string; tier: string }[];
  disclaimer: string;
}
