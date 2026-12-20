"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/permissions";
import {
  exportPriceRulesToCsv,
  getActivePriceRules,
  importPriceRulesFromCsv,
  updatePriceRule,
  UpdatePriceRuleInput,
} from "@/lib/db/admin-pricing";
import { calculateEstimate } from "@/lib/pricing/calculate";
import { EstimateRequestItem, MaterialTier, ServiceSlug } from "@/lib/pricing/types";

/**
 * Server action to update an individual price rule (Owner only).
 */
export async function updatePriceRuleAction(formData: FormData) {
  const user = await requireAuth(["owner"]);

  const serviceSlug = formData.get("serviceSlug") as ServiceSlug;
  const tier = formData.get("tier") as MaterialTier;
  const ratePerSqft = parseFloat(formData.get("ratePerSqft") as string);
  const labourPerSqft = parseFloat((formData.get("labourPerSqft") as string) || "0");
  const minCharge = parseFloat((formData.get("minCharge") as string) || "0");
  const rangeWidthLowPercent = parseInt(
    (formData.get("rangeWidthLowPercent") as string) || "10",
    10
  );
  const rangeWidthHighPercent = parseInt(
    (formData.get("rangeWidthHighPercent") as string) || "15",
    10
  );
  const materialSummary = (formData.get("materialSummary") as string) || "";
  const notes = (formData.get("notes") as string) || "";

  if (!serviceSlug || !tier || isNaN(ratePerSqft)) {
    return { success: false, error: "Missing or invalid required fields" };
  }

  const input: UpdatePriceRuleInput = {
    serviceSlug,
    tier,
    ratePerSqft,
    labourPerSqft,
    minCharge,
    rangeWidthLowPercent,
    rangeWidthHighPercent,
    materialSummary,
    notes,
  };

  const updated = updatePriceRule(input, user);

  revalidatePath("/admin/pricing");
  revalidatePath("/estimator");
  revalidatePath("/estimate");

  return { success: true, rule: updated };
}

/**
 * Server action to import price rules from a CSV file or text (Owner only).
 */
export async function importPriceRulesCsvAction(formData: FormData) {
  const user = await requireAuth(["owner"]);

  const csvFile = formData.get("csvFile") as File | null;
  const csvText = formData.get("csvText") as string | null;

  let content = "";
  if (csvFile && typeof csvFile.text === "function") {
    content = await csvFile.text();
  } else if (csvText) {
    content = csvText;
  }

  if (!content.trim()) {
    return { success: false, error: "No CSV content provided" };
  }

  const result = importPriceRulesFromCsv(content, user);

  revalidatePath("/admin/pricing");
  revalidatePath("/estimator");
  revalidatePath("/estimate");

  return {
    success: true,
    importedCount: result.importedCount,
    errors: result.errors,
  };
}

/**
 * Server action to export active price rules as CSV (Owner only).
 */
export async function exportPriceRulesCsvAction() {
  await requireAuth(["owner"]);
  const csv = exportPriceRulesToCsv();
  return { success: true, csv };
}

/**
 * Server action to test a preview estimate using currently active rules.
 */
export async function previewEstimateAction(item: EstimateRequestItem) {
  await requireAuth(["owner"]);
  const activeRules = getActivePriceRules();
  const result = calculateEstimate([item], activeRules);
  return result;
}
