import assert from "node:assert/strict";
import {
  calculateAreaSqft,
  calculateEstimate,
  convertToFeet,
  convertSqMToSqFt,
  findMatchingRule,
  roundEstimate,
  ESTIMATE_DISCLAIMER,
} from "../lib/pricing/calculate";
import { DEFAULT_PRICE_RULES } from "../lib/pricing/default-rules";
import { EstimateRequestItem, MaterialTier, PriceRule } from "../lib/pricing/types";

console.log("Running Pure Pricing Calculation Unit Tests...");

// ==========================================
// 1. Unit Conversion Tests
// ==========================================
{
  assert.equal(convertToFeet(0, "ft"), 0);
  assert.equal(convertToFeet(-5, "ft"), 0);
  assert.equal(convertToFeet(10, "ft"), 10);
  // 10 metres = 32.8084 feet
  const mToFt = convertToFeet(10, "m");
  assert.ok(Math.abs(mToFt - 32.8084) < 0.01);

  assert.equal(convertSqMToSqFt(0, "ft"), 0);
  assert.equal(convertSqMToSqFt(-10, "ft"), 0);
  assert.equal(convertSqMToSqFt(100, "ft"), 100);
  // 10 sq.m = 107.639 sq.ft
  const sqmToSqft = convertSqMToSqFt(10, "m");
  assert.ok(Math.abs(sqmToSqft - 107.639) < 0.01);
  console.log("✓ Unit conversions (m -> ft, sq.m -> sq.ft) verified");
}

// ==========================================
// 2. Monetary Rounding Tests
// ==========================================
{
  assert.equal(roundEstimate(0), 0);
  assert.equal(roundEstimate(-500), 0);
  assert.equal(roundEstimate(Number.NaN), 0);

  // < 25,000 -> nearest 100
  assert.equal(roundEstimate(14230), 14200);
  assert.equal(roundEstimate(14270), 14300);
  assert.equal(roundEstimate(24949), 24900);
  assert.equal(roundEstimate(24950), 25000);

  // >= 25,000 -> nearest 1000
  assert.equal(roundEstimate(25400), 25000);
  assert.equal(roundEstimate(25600), 26000);
  assert.equal(roundEstimate(148720), 149000);
  assert.equal(roundEstimate(148300), 148000);
  console.log("✓ Rounding to nearest ₹100 (< ₹25k) and ₹1,000 (>= ₹25k) verified");
}

// ==========================================
// 3. Dimensional Area Calculation Tests
// ==========================================
{
  // Modular Kitchen Presets & Layouts
  assert.equal(calculateAreaSqft("modular-kitchen", { kitchenPreset: "compact" }).area, 45);
  assert.equal(calculateAreaSqft("modular-kitchen", { kitchenPreset: "medium" }).area, 65);
  assert.equal(calculateAreaSqft("modular-kitchen", { kitchenPreset: "large" }).area, 90);

  // Straight layout: 10 ft running * 5.5 = 55 sq.ft
  const straight = calculateAreaSqft("modular-kitchen", { kitchenLayout: "straight", wallA: 10 });
  assert.equal(straight.area, 55);

  // L-Shape layout: 10 ft + 8 ft - 2 ft corner = 16 ft running * 5.5 = 88 sq.ft
  const lShape = calculateAreaSqft("modular-kitchen", {
    kitchenLayout: "l-shape",
    wallA: 10,
    wallB: 8,
  });
  assert.equal(lShape.area, 88);

  // U-Shape layout: 10 + 8 + 8 - 4 corner = 22 ft running * 5.5 = 121 sq.ft
  const uShape = calculateAreaSqft("modular-kitchen", {
    kitchenLayout: "u-shape",
    wallA: 10,
    wallB: 8,
    wallC: 8,
  });
  assert.equal(uShape.area, 121);

  // Parallel layout: 10 + 10 = 20 ft running * 5.5 = 110 sq.ft
  const parallel = calculateAreaSqft("modular-kitchen", {
    kitchenLayout: "parallel",
    wallA: 10,
    wallB: 10,
  });
  assert.equal(parallel.area, 110);

  // Wardrobes
  assert.equal(calculateAreaSqft("wardrobes", { wardrobePreset: "2-door" }).area, 28);
  assert.equal(calculateAreaSqft("wardrobes", { wardrobePreset: "3-door" }).area, 42);
  assert.equal(calculateAreaSqft("wardrobes", { wardrobePreset: "4-door" }).area, 56);
  assert.equal(calculateAreaSqft("wardrobes", { wardrobePreset: "slider" }).area, 56);

  // Wardrobe W x H + loft: 6x7 = 42 + (6x2 loft = 12) = 54 sq.ft
  const wardrobeWithLoft = calculateAreaSqft("wardrobes", {
    wardrobeWidth: 6,
    wardrobeHeight: 7,
    hasLoft: true,
  });
  assert.equal(wardrobeWithLoft.area, 54);

  // TV Unit
  assert.equal(calculateAreaSqft("tv-unit", { tvPreset: "compact" }).area, 18);
  assert.equal(calculateAreaSqft("tv-unit", { tvPreset: "standard" }).area, 30);
  assert.equal(calculateAreaSqft("tv-unit", { tvPreset: "grand" }).area, 48);
  assert.equal(calculateAreaSqft("tv-unit", { tvWidth: 6, tvHeight: 5 }).area, 30);

  // False Ceiling
  assert.equal(calculateAreaSqft("false-ceiling", { ceilingPreset: "bedroom" }).area, 140);
  assert.equal(calculateAreaSqft("false-ceiling", { ceilingPreset: "living" }).area, 240);
  assert.equal(calculateAreaSqft("false-ceiling", { ceilingPreset: "full-home" }).area, 600);
  // Room L x W: 12x10 = 120 sq.ft
  assert.equal(calculateAreaSqft("false-ceiling", { roomLength: 12, roomWidth: 10 }).area, 120);
  // With cove lighting: 120 * 1.15 = 138 sq.ft
  assert.equal(
    calculateAreaSqft("false-ceiling", { roomLength: 12, roomWidth: 10, coveLighting: true }).area,
    138
  );

  // Painting
  assert.equal(calculateAreaSqft("painting", { paintingPreset: "1bhk" }).area, 500 * 3.5);
  assert.equal(calculateAreaSqft("painting", { paintingPreset: "2bhk" }).area, 900 * 3.5);
  assert.equal(
    calculateAreaSqft("painting", { carpetArea: 1000, paintType: "exterior" }).area,
    2000
  );
  assert.equal(calculateAreaSqft("painting", { carpetArea: 1000, paintType: "both" }).area, 5000);

  // Full Home Residential Presets
  assert.equal(calculateAreaSqft("residential", { bhkType: "1bhk" }).area, 550);
  assert.equal(calculateAreaSqft("residential", { bhkType: "2bhk" }).area, 950);
  assert.equal(calculateAreaSqft("residential", { bhkType: "3bhk" }).area, 1450);
  assert.equal(calculateAreaSqft("residential", { bhkType: "villa" }).area, 2400);

  // Commercial & Custom Area Override
  assert.equal(calculateAreaSqft("commercial", { areaSqft: 1200 }).area, 1200);
  assert.equal(calculateAreaSqft("modular-kitchen", { areaSqft: 75 }).area, 75);

  console.log("✓ Service-specific area calculations & presets verified");
}

// ==========================================
// 4. Estimation Engine & Hard Rules Tests
// ==========================================
{
  const kitchenReq: EstimateRequestItem = {
    serviceSlug: "modular-kitchen",
    tier: "standard",
    dimensions: { kitchenPreset: "medium" }, // 65 sq.ft
  };

  const result = calculateEstimate([kitchenReq], DEFAULT_PRICE_RULES);

  assert.equal(result.success, true);
  assert.equal(result.fallbackRequired, false);
  assert.equal(result.items.length, 1);
  assert.equal(result.disclaimer, ESTIMATE_DISCLAIMER);

  const item = result.items[0];
  assert.equal(item.serviceSlug, "modular-kitchen");
  assert.equal(item.serviceName, "Modular Kitchen");
  assert.equal(item.calculatedAreaSqft, 65);
  assert.equal(item.tier, "standard");

  // Standard kitchen rule: rate 1750 + labour 450 = 2200/sqft
  // Base cost = 65 * 2200 = 143,000
  assert.equal(item.baseCost, 143000);

  // Low (-10%): 143,000 * 0.9 = 128,700 -> round to 129,000
  // High (+15%): 143,000 * 1.15 = 164,450 -> round to 164,000
  assert.equal(item.lowEstimate, 129000);
  assert.equal(item.highEstimate, 164000);
  assert.ok(item.lowEstimate < item.highEstimate, "Estimate must always be a range");

  assert.equal(result.totalLow, 129000);
  assert.equal(result.totalHigh, 164000);
  assert.equal(result.ruleVersions.length, 1);
  assert.equal(result.ruleVersions[0].ruleId, "rule-kitchen-standard-v1");
  assert.equal(result.ruleVersions[0].version, 1);

  console.log("✓ Single item estimation calculation, range bounds, and version snapshot verified");
}

// ==========================================
// 5. Multi-Service Aggregation Tests
// ==========================================
{
  const multiItems: EstimateRequestItem[] = [
    { serviceSlug: "modular-kitchen", tier: "standard", dimensions: { kitchenPreset: "medium" } },
    { serviceSlug: "wardrobes", tier: "standard", dimensions: { wardrobePreset: "3-door" } },
    { serviceSlug: "tv-unit", tier: "standard", dimensions: { tvPreset: "standard" } },
  ];

  const multiResult = calculateEstimate(multiItems, DEFAULT_PRICE_RULES);
  assert.equal(multiResult.success, true);
  assert.equal(multiResult.items.length, 3);
  assert.equal(multiResult.ruleVersions.length, 3);

  const expectedTotalLow = multiResult.items.reduce((sum, it) => sum + it.lowEstimate, 0);
  const expectedTotalHigh = multiResult.items.reduce((sum, it) => sum + it.highEstimate, 0);

  assert.equal(multiResult.totalLow, expectedTotalLow);
  assert.equal(multiResult.totalHigh, expectedTotalHigh);
  assert.ok(multiResult.totalLow < multiResult.totalHigh);

  console.log("✓ Multi-service composite estimation and aggregate totals verified");
}

// ==========================================
// 6. Minimum Charge Threshold Tests
// ==========================================
{
  // Test tiny wardrobe: 2x2 = 4 sqft
  // Standard wardrobe rate: 1550 + 400 = 1950. 4 * 1950 = 7,800.
  // Standard minCharge is 35,000!
  const tinyReq: EstimateRequestItem = {
    serviceSlug: "wardrobes",
    tier: "standard",
    dimensions: { wardrobeWidth: 2, wardrobeHeight: 2 },
  };

  const minChargeResult = calculateEstimate([tinyReq], DEFAULT_PRICE_RULES);
  assert.equal(minChargeResult.success, true);
  const item = minChargeResult.items[0];
  assert.equal(item.baseCost, 35000, "Base cost must clamp to minCharge (35,000)");
  assert.ok(item.lowEstimate > 0);
  assert.ok(item.highEstimate > item.lowEstimate);

  console.log("✓ Minimum charge threshold enforcement verified");
}

// ==========================================
// 7. Edge Cases & Fallback Gating Tests
// ==========================================
{
  // Empty items
  const emptyRes = calculateEstimate([], DEFAULT_PRICE_RULES);
  assert.equal(emptyRes.success, false);
  assert.equal(emptyRes.fallbackRequired, true);

  // Zero dimensions
  const zeroDimRes = calculateEstimate(
    [{ serviceSlug: "modular-kitchen", tier: "standard", dimensions: { wallA: 0 } }],
    DEFAULT_PRICE_RULES
  );
  assert.equal(zeroDimRes.success, false);
  assert.equal(zeroDimRes.fallbackRequired, true);

  // Missing rule for combination (e.g. unknown tier)
  const missingRuleRes = calculateEstimate(
    [
      {
        serviceSlug: "modular-kitchen",
        tier: "ultra-luxury" as unknown as MaterialTier,
        dimensions: { kitchenPreset: "compact" },
      },
    ],
    DEFAULT_PRICE_RULES
  );
  assert.equal(missingRuleRes.success, false);
  assert.equal(missingRuleRes.fallbackRequired, true);
  assert.match(missingRuleRes.fallbackMessage || "", /contact us for an estimate/i);

  // Astronomical dimensions (> 100,000 sqft)
  const hugeRes = calculateEstimate(
    [{ serviceSlug: "commercial", tier: "standard", dimensions: { areaSqft: 200000 } }],
    DEFAULT_PRICE_RULES
  );
  assert.equal(hugeRes.success, false);
  assert.equal(hugeRes.fallbackRequired, true);
  assert.match(hugeRes.fallbackMessage || "", /larger than 100,000 sq\.ft/i);

  // Missing rule in lookup helper
  const notFoundRule = findMatchingRule(
    DEFAULT_PRICE_RULES,
    "modular-kitchen",
    "non-existent-tier"
  );
  assert.equal(notFoundRule, undefined);

  console.log("✓ Edge cases (empty, zero dimensions, huge values, missing rule fallback) verified");
}

// ==========================================
// 8. Custom Price Rule & Dynamic Updates Test
// ==========================================
{
  // Changing a rate in memory immediately changes next estimate
  const customRules: PriceRule[] = [
    {
      id: "rule-custom-1",
      serviceSlug: "modular-kitchen",
      tier: "standard",
      ratePerSqft: 3000, // Doubled from 1750
      labourPerSqft: 500,
      minCharge: 50000,
      rangeWidthLowPercent: 5,
      rangeWidthHighPercent: 10,
      version: 2,
      effectiveFrom: "2026-11-23T00:00:00.000Z",
      active: true,
      createdAt: "2026-11-23T00:00:00.000Z",
    },
  ];

  const updatedResult = calculateEstimate(
    [{ serviceSlug: "modular-kitchen", tier: "standard", dimensions: { kitchenPreset: "medium" } }],
    customRules
  );

  assert.equal(updatedResult.success, true);
  assert.equal(updatedResult.ruleVersions[0].version, 2);
  assert.equal(updatedResult.items[0].baseCost, 65 * 3500); // 227,500
  console.log("✓ Dynamic rate rule updates verified without redeployment");
}

console.log("\n🎉 ALL PRICING CALCULATION UNIT TESTS PASSED SUCCESSFULLY! (8/8 Suites)\n");
