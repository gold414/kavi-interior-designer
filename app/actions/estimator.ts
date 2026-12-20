"use server";

import { revalidatePath } from "next/cache";
import { getActivePriceRules } from "@/lib/db/admin-pricing";
import { calculateEstimate } from "@/lib/pricing/calculate";
import { CalculationResult, EstimateRequestItem } from "@/lib/pricing/types";
import { createPublicLead } from "@/lib/db/leads";
import { enquirySchema } from "@/lib/validation/enquiry";

/**
 * Public server action to calculate live cost estimate based on active price rules.
 * Never exposes internal rates or margins.
 */
export async function calculateEstimatePublicAction(
  items: EstimateRequestItem[]
): Promise<CalculationResult> {
  const activeRules = getActivePriceRules();
  const result = calculateEstimate(items, activeRules);
  return result;
}

export interface EstimateLeadSubmissionResult {
  success: boolean;
  leadId?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Public server action to submit customer details and attach the completed estimate.
 */
export async function submitEstimateLeadAction(
  formData: FormData
): Promise<EstimateLeadSubmissionResult> {
  const name = formData.get("name")?.toString() ?? "";
  const phone = formData.get("phone")?.toString() ?? "";
  const city = formData.get("city")?.toString() ?? "";
  const notes = formData.get("notes")?.toString() ?? "";
  const service = formData.get("service")?.toString() ?? "Interior Cost Estimate";
  const estimateJson = formData.get("estimateJson")?.toString() ?? "";

  // Validate contact info
  const validation = enquirySchema.safeParse({
    name,
    phone,
    service,
    city,
    message: notes,
  });

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0]?.toString();
      if (field && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return {
      success: false,
      error: "Please complete all required fields correctly.",
      fieldErrors,
    };
  }

  let estimatorResult: { low: number; high: number; summary: string } | undefined;
  let estimatorDetails: Record<string, unknown> | undefined = undefined;

  if (estimateJson) {
    try {
      const parsed = JSON.parse(estimateJson);
      estimatorResult = {
        low: parsed.totalLow || 0,
        high: parsed.totalHigh || 0,
        summary: `Estimated ₹${(parsed.totalLow || 0).toLocaleString("en-IN")} — ₹${(parsed.totalHigh || 0).toLocaleString("en-IN")}`,
      };
      estimatorDetails = parsed;
    } catch {
      // Ignore parse errors
    }
  }

  const createdLead = createPublicLead({
    customerName: validation.data.name,
    phone: validation.data.phone,
    service: validation.data.service,
    city: validation.data.city,
    message:
      validation.data.message ||
      (estimatorResult ? `Customer requested estimate follow-up: ${estimatorResult.summary}` : ""),
    source: "cost_estimator",
    utmSource: formData.get("utmSource")?.toString() || undefined,
    utmMedium: formData.get("utmMedium")?.toString() || undefined,
    utmCampaign: formData.get("utmCampaign")?.toString() || undefined,
    referrer: formData.get("referrer")?.toString() || undefined,
    landingPage: formData.get("landingPage")?.toString() || undefined,
    estimatorResult,
    estimatorDetails,
  });

  revalidatePath("/admin/leads");
  revalidatePath("/admin");

  return {
    success: true,
    leadId: createdLead.id,
  };
}
