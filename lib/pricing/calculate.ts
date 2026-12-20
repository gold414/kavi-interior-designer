import {
  CalculationResult,
  CalculatedItemEstimate,
  DimensionInputs,
  EstimateRequestItem,
  PriceRule,
  ServiceSlug,
} from "./types";

export const ESTIMATE_DISCLAIMER =
  "Approximate estimate. Final price depends on site measurement, materials and designer approval.";

/**
 * Friendly service display names for client-facing breakdown.
 */
const SERVICE_NAMES: Record<ServiceSlug, string> = {
  "modular-kitchen": "Modular Kitchen",
  wardrobes: "Wardrobes & Storage",
  "tv-unit": "TV Unit & Showcase",
  "false-ceiling": "False Ceiling & Lighting",
  painting: "Painting & Finishes",
  residential: "Complete Home Interiors",
  commercial: "Commercial & Office Interiors",
};

/**
 * Rounds monetary amounts:
 * - < ₹25,000: rounded to nearest ₹100
 * - >= ₹25,000: rounded to nearest ₹1,000
 */
export function roundEstimate(amount: number): number {
  if (amount <= 0 || !Number.isFinite(amount)) return 0;
  if (amount < 25000) {
    return Math.round(amount / 100) * 100;
  }
  return Math.round(amount / 1000) * 1000;
}

/**
 * Converts length or area based on unit.
 * 1 metre = 3.28084 feet
 * 1 sq.metre = 10.7639 sq.feet
 */
export function convertToFeet(val: number, unit?: "ft" | "m"): number {
  if (!val || val <= 0 || !Number.isFinite(val)) return 0;
  return unit === "m" ? val * 3.28084 : val;
}

export function convertSqMToSqFt(val: number, unit?: "ft" | "m"): number {
  if (!val || val <= 0 || !Number.isFinite(val)) return 0;
  return unit === "m" ? val * 10.7639 : val;
}

/**
 * Calculates effective surface area in sq.ft for a given service.
 */
export function calculateAreaSqft(
  serviceSlug: ServiceSlug,
  dim: DimensionInputs
): { area: number; notes: string[] } {
  const unit = dim.unit || "ft";
  const notes: string[] = [];

  // Direct manual area override
  if (dim.areaSqft && dim.areaSqft > 0) {
    const converted = unit === "m" ? convertSqMToSqFt(dim.areaSqft, unit) : dim.areaSqft;
    notes.push(`Specified area: ${Math.round(converted)} sq.ft`);
    return { area: Math.round(converted * 10) / 10, notes };
  }

  switch (serviceSlug) {
    case "modular-kitchen": {
      // Standard kitchen running feet to sqft conversion:
      // Base cabinets (approx 2.75 ft height) + Wall cabinets (approx 2.75 ft height) = 5.5 sq.ft per running foot
      if (dim.kitchenPreset) {
        if (dim.kitchenPreset === "compact") {
          notes.push("Compact Kitchen layout preset (approx 8x6 ft)");
          return { area: 45, notes };
        }
        if (dim.kitchenPreset === "medium") {
          notes.push("Medium Kitchen layout preset (approx 10x8 ft)");
          return { area: 65, notes };
        }
        if (dim.kitchenPreset === "large") {
          notes.push("Large Kitchen layout preset (approx 12x10 ft)");
          return { area: 90, notes };
        }
      }

      const wallA = convertToFeet(dim.wallA || 0, unit);
      const wallB = convertToFeet(dim.wallB || 0, unit);
      const wallC = convertToFeet(dim.wallC || 0, unit);
      let runningFeet = 0;

      switch (dim.kitchenLayout) {
        case "straight":
          runningFeet = wallA;
          notes.push(`Straight layout (${Math.round(wallA)} ft)`);
          break;
        case "l-shape":
          // Deduct 2 ft corner overlap
          runningFeet = Math.max(0, wallA + wallB - (wallA > 0 && wallB > 0 ? 2 : 0));
          notes.push(
            `L-Shape layout (${Math.round(wallA)} + ${Math.round(wallB)} ft, corner adjusted)`
          );
          break;
        case "u-shape":
          // Deduct two 2 ft corner overlaps (4 ft total)
          runningFeet = Math.max(0, wallA + wallB + wallC - 4);
          notes.push(
            `U-Shape layout (${Math.round(wallA)} + ${Math.round(wallB)} + ${Math.round(wallC)} ft, corners adjusted)`
          );
          break;
        case "parallel":
          runningFeet = wallA + wallB;
          notes.push(`Parallel layout (${Math.round(wallA)} + ${Math.round(wallB)} ft)`);
          break;
        default:
          runningFeet = wallA > 0 ? wallA : 0;
          if (runningFeet > 0) {
            notes.push(`Standard estimated run (${Math.round(runningFeet)} ft)`);
          }
      }

      const area = runningFeet * 5.5;
      return { area: Math.round(area * 10) / 10, notes };
    }

    case "wardrobes": {
      if (dim.wardrobePreset) {
        if (dim.wardrobePreset === "2-door") {
          notes.push("2-Door Wardrobe preset (approx 4x7 ft)");
          return { area: 28, notes };
        }
        if (dim.wardrobePreset === "3-door") {
          notes.push("3-Door Wardrobe preset (approx 6x7 ft)");
          return { area: 42, notes };
        }
        if (dim.wardrobePreset === "4-door" || dim.wardrobePreset === "slider") {
          notes.push("4-Door / Sliding Wardrobe preset (approx 8x7 ft)");
          return { area: 56, notes };
        }
      }

      const w = convertToFeet(dim.wardrobeWidth || 0, unit);
      const h = convertToFeet(dim.wardrobeHeight || 0, unit);
      const mainArea = w * h;
      let totalArea = mainArea;
      notes.push(`Wardrobe dimensions: ${Math.round(w)} ft wide x ${Math.round(h)} ft high`);

      if (dim.hasLoft && w > 0) {
        // Standard top loft is 2 ft height across the width
        const loftArea = w * 2;
        totalArea += loftArea;
        notes.push(`Top loft included (+${Math.round(loftArea)} sq.ft)`);
      }

      return { area: Math.max(0, Math.round(totalArea * 10) / 10), notes };
    }

    case "tv-unit": {
      if (dim.tvPreset) {
        if (dim.tvPreset === "compact") {
          notes.push("Compact TV unit preset (4.5x4 ft)");
          return { area: 18, notes };
        }
        if (dim.tvPreset === "standard") {
          notes.push("Standard TV unit with back panel (6x5 ft)");
          return { area: 30, notes };
        }
        if (dim.tvPreset === "grand") {
          notes.push("Grand Feature Wall TV showcase (8x6 ft)");
          return { area: 48, notes };
        }
      }

      const w = convertToFeet(dim.tvWidth || 0, unit);
      const h = convertToFeet(dim.tvHeight || 0, unit);
      const area = w * h;
      notes.push(`TV unit dimensions: ${Math.round(w)} ft wide x ${Math.round(h)} ft high`);
      return { area: Math.max(0, Math.round(area * 10) / 10), notes };
    }

    case "false-ceiling": {
      if (dim.ceilingPreset) {
        if (dim.ceilingPreset === "bedroom") {
          notes.push("Single Bedroom Ceiling preset (approx 140 sq.ft)");
          return { area: 140, notes };
        }
        if (dim.ceilingPreset === "living") {
          notes.push("Living & Dining Ceiling preset (approx 240 sq.ft)");
          return { area: 240, notes };
        }
        if (dim.ceilingPreset === "full-home") {
          notes.push("Full Home Ceilings preset (approx 600 sq.ft)");
          return { area: 600, notes };
        }
      }

      let area = 0;
      if (dim.ceilingArea && dim.ceilingArea > 0) {
        area = convertSqMToSqFt(dim.ceilingArea, unit);
        notes.push(`Ceiling area: ${Math.round(area)} sq.ft`);
      } else {
        const l = convertToFeet(dim.roomLength || 0, unit);
        const w = convertToFeet(dim.roomWidth || 0, unit);
        area = l * w;
        notes.push(`Room dimensions: ${Math.round(l)} ft x ${Math.round(w)} ft`);
      }

      if (dim.coveLighting && area > 0) {
        // Cove design adds ~15% surface area for indirect lighting troughs
        area *= 1.15;
        notes.push("Indirect cove lighting trough included (+15% perimeter detail)");
      }

      return { area: Math.max(0, Math.round(area * 10) / 10), notes };
    }

    case "painting": {
      let carpet = 0;
      if (dim.paintingPreset) {
        if (dim.paintingPreset === "1bhk") carpet = 500;
        else if (dim.paintingPreset === "2bhk") carpet = 900;
        else if (dim.paintingPreset === "3bhk") carpet = 1400;
        notes.push(`${dim.paintingPreset.toUpperCase()} Apartment painting preset`);
      } else if (dim.carpetArea && dim.carpetArea > 0) {
        carpet = convertSqMToSqFt(dim.carpetArea, unit);
        notes.push(`Carpet area: ${Math.round(carpet)} sq.ft`);
      }

      // Standard paint surface multiplier:
      // Interior wall surface = ~3.5x carpet area (4 walls + ceiling minus door/window openings)
      let multiplier = 3.5;
      if (dim.paintType === "exterior") multiplier = 2.0;
      else if (dim.paintType === "both") multiplier = 5.0;

      const area = carpet * multiplier;
      notes.push(`Estimated paintable surface: ${Math.round(area)} sq.ft`);
      return { area: Math.max(0, Math.round(area * 10) / 10), notes };
    }

    case "residential": {
      if (dim.bhkType) {
        if (dim.bhkType === "1bhk") {
          notes.push("1BHK Full Interior preset (approx 550 sq.ft scope)");
          return { area: 550, notes };
        }
        if (dim.bhkType === "2bhk") {
          notes.push("2BHK Full Interior preset (approx 950 sq.ft scope)");
          return { area: 950, notes };
        }
        if (dim.bhkType === "3bhk") {
          notes.push("3BHK Full Interior preset (approx 1,450 sq.ft scope)");
          return { area: 1450, notes };
        }
        if (dim.bhkType === "villa") {
          notes.push("Independent House / Villa preset (approx 2,400 sq.ft scope)");
          return { area: 2400, notes };
        }
      }

      const carpet = convertSqMToSqFt(dim.homeCarpetArea || 0, unit);
      notes.push(`Home carpet area: ${Math.round(carpet)} sq.ft`);
      return { area: Math.max(0, Math.round(carpet * 10) / 10), notes };
    }

    case "commercial": {
      const area = convertSqMToSqFt(dim.areaSqft || dim.carpetArea || 0, unit);
      notes.push(`Commercial space area: ${Math.round(area)} sq.ft`);
      return { area: Math.max(0, Math.round(area * 10) / 10), notes };
    }

    default:
      return { area: 0, notes };
  }
}

/**
 * Finds the currently active price rule for a given service and tier.
 */
export function findMatchingRule(
  rules: PriceRule[],
  serviceSlug: ServiceSlug,
  tier: string
): PriceRule | undefined {
  return rules.find(
    (r) => r.active && r.serviceSlug === serviceSlug && r.tier.toLowerCase() === tier.toLowerCase()
  );
}

/**
 * PURE PRICING CALCULATION ENGINE
 * Evaluates an estimate request against active price rules.
 *
 * HARD RULES:
 * 1. Never returns a single exact price; always returns a low and high range.
 * 2. Never exposes internal material rates, labour breakdown, or margins in public output.
 * 3. Mandatory disclaimer is always attached.
 * 4. If no rule is found, flags fallbackRequired: true so lead capture can handle it gracefully.
 */
export function calculateEstimate(
  items: EstimateRequestItem[],
  priceRules: PriceRule[]
): CalculationResult {
  if (!items || items.length === 0) {
    return {
      success: false,
      fallbackRequired: true,
      fallbackMessage: "Please select at least one service to get an estimate.",
      items: [],
      totalLow: 0,
      totalHigh: 0,
      ruleVersions: [],
      disclaimer: ESTIMATE_DISCLAIMER,
    };
  }

  const calculatedItems: CalculatedItemEstimate[] = [];
  const ruleVersions: { ruleId: string; version: number; serviceSlug: string; tier: string }[] = [];
  let totalLow = 0;
  let totalHigh = 0;

  for (const item of items) {
    const { area, notes } = calculateAreaSqft(item.serviceSlug, item.dimensions);

    // If dimensions resulted in 0 or invalid area
    if (area <= 0) {
      return {
        success: false,
        fallbackRequired: true,
        fallbackMessage:
          "Dimensions could not be calculated. Please enter room dimensions or choose a typical preset.",
        items: [],
        totalLow: 0,
        totalHigh: 0,
        ruleVersions: [],
        disclaimer: ESTIMATE_DISCLAIMER,
      };
    }

    // Safety guard against astronomical or overflow inputs
    if (area > 100000) {
      return {
        success: false,
        fallbackRequired: true,
        fallbackMessage:
          "For spaces larger than 100,000 sq.ft, our senior architect conducts direct site assessment. Please contact us directly.",
        items: [],
        totalLow: 0,
        totalHigh: 0,
        ruleVersions: [],
        disclaimer: ESTIMATE_DISCLAIMER,
      };
    }

    const matchedRule = findMatchingRule(priceRules, item.serviceSlug, item.tier);

    // If no rule exists for this combination, trigger fallback without guessing
    if (!matchedRule) {
      return {
        success: false,
        fallbackRequired: true,
        fallbackMessage: "Please contact us for an estimate for this custom combination.",
        items: [],
        totalLow: 0,
        totalHigh: 0,
        ruleVersions: [],
        disclaimer: ESTIMATE_DISCLAIMER,
      };
    }

    // Rate calculation (internal base cost)
    const effectiveRate = matchedRule.ratePerSqft + matchedRule.labourPerSqft;
    const rawCost = area * effectiveRate;
    const baseCost = Math.max(rawCost, matchedRule.minCharge);

    // Apply configurable percentage range width (e.g. -10% to +15%)
    const lowPct = matchedRule.rangeWidthLowPercent ?? 10;
    const highPct = matchedRule.rangeWidthHighPercent ?? 15;

    const rawLow = baseCost * (1 - lowPct / 100);
    const rawHigh = baseCost * (1 + highPct / 100);

    const lowEstimate = roundEstimate(rawLow);
    const highEstimate = roundEstimate(rawHigh);

    totalLow += lowEstimate;
    totalHigh += highEstimate;

    ruleVersions.push({
      ruleId: matchedRule.id,
      version: matchedRule.version,
      serviceSlug: matchedRule.serviceSlug,
      tier: matchedRule.tier,
    });

    calculatedItems.push({
      serviceSlug: item.serviceSlug,
      serviceName: SERVICE_NAMES[item.serviceSlug] || item.serviceSlug,
      calculatedAreaSqft: Math.round(area),
      tier: item.tier,
      baseCost,
      lowEstimate,
      highEstimate,
      matchedRuleId: matchedRule.id,
      matchedRuleVersion: matchedRule.version,
      breakdownNotes: notes,
    });
  }

  return {
    success: true,
    fallbackRequired: false,
    items: calculatedItems,
    totalLow,
    totalHigh,
    ruleVersions,
    disclaimer: ESTIMATE_DISCLAIMER,
  };
}
