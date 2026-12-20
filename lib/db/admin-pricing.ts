import { DEFAULT_PRICE_RULES } from "@/lib/pricing/default-rules";
import { MaterialTier, PriceRule, ServiceSlug } from "@/lib/pricing/types";
import { SessionUser } from "@/lib/auth/types";

// In-memory versioned store initialized with default sample price rules
const priceRulesStore: PriceRule[] = [...DEFAULT_PRICE_RULES];

let ruleCounter = 100;
function getNextRuleId(slug: string, tier: string, ver: number): string {
  ruleCounter++;
  return `rule-${slug}-${tier}-v${ver}-${ruleCounter}`;
}

/**
 * Returns all currently active price rules.
 */
export function getActivePriceRules(): PriceRule[] {
  return priceRulesStore.filter((r) => r.active);
}

/**
 * Returns the complete version history of price rules.
 */
export function getAllPriceRulesHistory(): PriceRule[] {
  return [...priceRulesStore].sort((a, b) => {
    if (a.serviceSlug !== b.serviceSlug) {
      return a.serviceSlug.localeCompare(b.serviceSlug);
    }
    if (a.tier !== b.tier) {
      return a.tier.localeCompare(b.tier);
    }
    return b.version - a.version;
  });
}

/**
 * Finds active rule by ID.
 */
export function getPriceRuleById(id: string): PriceRule | undefined {
  return priceRulesStore.find((r) => r.id === id);
}

export interface UpdatePriceRuleInput {
  serviceSlug: ServiceSlug;
  tier: MaterialTier;
  ratePerSqft: number;
  labourPerSqft: number;
  minCharge: number;
  rangeWidthLowPercent?: number;
  rangeWidthHighPercent?: number;
  materialSummary?: string;
  notes?: string;
}

/**
 * Updates a price rule by creating a new version.
 * Old version is archived with effectiveTo timestamp, ensuring immutable audit history.
 */
export function updatePriceRule(input: UpdatePriceRuleInput, user: SessionUser): PriceRule {
  const now = new Date().toISOString();

  // Find existing active rule
  const existingIndex = priceRulesStore.findIndex(
    (r) => r.active && r.serviceSlug === input.serviceSlug && r.tier === input.tier
  );

  let newVersion = 1;

  if (existingIndex !== -1) {
    const existing = priceRulesStore[existingIndex];
    newVersion = existing.version + 1;
    // Archive old rule
    priceRulesStore[existingIndex] = {
      ...existing,
      active: false,
      effectiveTo: now,
      updatedAt: now,
    };
  }

  const newRule: PriceRule = {
    id: getNextRuleId(input.serviceSlug, input.tier, newVersion),
    serviceSlug: input.serviceSlug,
    tier: input.tier,
    ratePerSqft: Math.max(0, input.ratePerSqft),
    labourPerSqft: Math.max(0, input.labourPerSqft),
    minCharge: Math.max(0, input.minCharge),
    rangeWidthLowPercent: Math.max(0, Math.min(50, input.rangeWidthLowPercent ?? 10)),
    rangeWidthHighPercent: Math.max(0, Math.min(50, input.rangeWidthHighPercent ?? 15)),
    version: newVersion,
    effectiveFrom: now,
    active: true,
    materialSummary: input.materialSummary || "Updated via Admin Price Manager",
    notes: input.notes || `Updated by ${user.name} (${user.role})`,
    createdAt: now,
  };

  priceRulesStore.unshift(newRule);
  return newRule;
}

/**
 * Exports current active rules to CSV format.
 */
export function exportPriceRulesToCsv(): string {
  const headers = [
    "serviceSlug",
    "tier",
    "ratePerSqft",
    "labourPerSqft",
    "minCharge",
    "rangeWidthLowPercent",
    "rangeWidthHighPercent",
    "version",
    "effectiveFrom",
    "materialSummary",
  ];

  const rows = getActivePriceRules().map((r) => [
    r.serviceSlug,
    r.tier,
    r.ratePerSqft.toString(),
    r.labourPerSqft.toString(),
    r.minCharge.toString(),
    r.rangeWidthLowPercent.toString(),
    r.rangeWidthHighPercent.toString(),
    r.version.toString(),
    r.effectiveFrom,
    `"${(r.materialSummary || "").replace(/"/g, '""')}"`,
  ]);

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

/**
 * Imports price rules from CSV string.
 */
export function importPriceRulesFromCsv(
  csvContent: string,
  user: SessionUser
): { importedCount: number; errors: string[] } {
  const lines = csvContent.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { importedCount: 0, errors: ["CSV file is empty or missing headers"] };
  }

  const errors: string[] = [];
  let importedCount = 0;

  // Process rows
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Simple CSV row parser handling quotes
    const values: string[] = [];
    let insideQuote = false;
    let current = "";

    for (let charIdx = 0; charIdx < line.length; charIdx++) {
      const char = line[charIdx];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === "," && !insideQuote) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    if (values.length < 5) {
      errors.push(`Row ${i + 1}: Insufficient columns`);
      continue;
    }

    const [
      serviceSlug,
      tier,
      rateStr,
      labourStr,
      minChargeStr,
      lowPctStr,
      highPctStr,
      ,
      ,
      matSummary,
    ] = values;

    const ratePerSqft = parseFloat(rateStr);
    const labourPerSqft = parseFloat(labourStr || "0");
    const minCharge = parseFloat(minChargeStr || "0");
    const rangeLow = lowPctStr ? parseInt(lowPctStr, 10) : 10;
    const rangeHigh = highPctStr ? parseInt(highPctStr, 10) : 15;

    if (isNaN(ratePerSqft) || ratePerSqft < 0) {
      errors.push(`Row ${i + 1}: Invalid rate per sqft`);
      continue;
    }

    try {
      updatePriceRule(
        {
          serviceSlug: serviceSlug as ServiceSlug,
          tier: tier as MaterialTier,
          ratePerSqft,
          labourPerSqft: isNaN(labourPerSqft) ? 0 : labourPerSqft,
          minCharge: isNaN(minCharge) ? 0 : minCharge,
          rangeWidthLowPercent: isNaN(rangeLow) ? 10 : rangeLow,
          rangeWidthHighPercent: isNaN(rangeHigh) ? 15 : rangeHigh,
          materialSummary: matSummary || undefined,
          notes: `Imported via CSV by ${user.name}`,
        },
        user
      );
      importedCount++;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to import";
      errors.push(`Row ${i + 1}: ${msg}`);
    }
  }

  return { importedCount, errors };
}
