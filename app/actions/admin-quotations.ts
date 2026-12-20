"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/permissions";
import {
  AdminQuotationItem,
  createRevisionQuotation,
  QuotationStatus,
  saveAdminQuotation,
  updateQuotationStatus,
} from "@/lib/db/admin-quotations";

/**
 * Server action to save or update an itemized quotation (Owner/Manager).
 */
export async function saveQuotationAction(formData: FormData) {
  const user = await requireAuth(["owner", "manager"]);

  const id = formData.get("id")?.toString() || undefined;
  const quotationNumber =
    formData.get("quotationNumber")?.toString() || `QT-2026-${Date.now().toString().slice(-4)}`;
  const leadId = formData.get("leadId")?.toString() || undefined;
  const customerName = formData.get("customerName")?.toString() || "Customer";
  const phone = formData.get("phone")?.toString() || "";
  const city = formData.get("city")?.toString() || "Tamil Nadu";
  const propertyType = formData.get("propertyType")?.toString() || "House / Apartment";
  const status = (formData.get("status")?.toString() as QuotationStatus) || "draft";
  const version = parseInt(formData.get("version")?.toString() || "1", 10);
  const validUntil =
    formData.get("validUntil")?.toString() || new Date(Date.now() + 30 * 86400000).toISOString();
  const subtotal = parseFloat(formData.get("subtotal")?.toString() || "0");
  const labourCost = parseFloat(formData.get("labourCost")?.toString() || "0");
  const discount = parseFloat(formData.get("discount")?.toString() || "0");
  const gstRatePercent = parseFloat(formData.get("gstRatePercent")?.toString() || "0");
  const gstAmount = parseFloat(formData.get("gstAmount")?.toString() || "0");
  const grandTotal = parseFloat(formData.get("grandTotal")?.toString() || "0");
  const notes = formData.get("notes")?.toString() || "";
  const itemsJson = formData.get("itemsJson")?.toString() || "[]";
  const paymentTermsJson = formData.get("paymentTermsJson")?.toString() || "[]";

  let items: AdminQuotationItem[] = [];
  let paymentTerms: string[] = [];

  try {
    items = JSON.parse(itemsJson);
  } catch {
    items = [];
  }

  try {
    paymentTerms = JSON.parse(paymentTermsJson);
  } catch {
    paymentTerms = [
      "50% Advance upon quotation confirmation & work order sign-off",
      "40% on material delivery at site & framework commencement",
      "10% on final inspection, deep cleaning, and project handover",
    ];
  }

  const saved = saveAdminQuotation(
    {
      id,
      quotationNumber,
      leadId,
      customerName,
      phone,
      city,
      propertyType,
      status,
      version,
      validUntil,
      subtotal,
      labourCost,
      discount,
      gstRatePercent,
      gstAmount,
      grandTotal,
      items,
      notes,
      paymentTerms,
    },
    user
  );

  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${saved.id}`);
  if (leadId) {
    revalidatePath(`/admin/leads/${leadId}`);
  }

  return { success: true, quotation: saved };
}

/**
 * Server action to update quotation status (draft -> sent -> approved -> rejected).
 */
export async function updateQuotationStatusAction(formData: FormData) {
  const user = await requireAuth(["owner", "manager"]);

  const quotationId = formData.get("quotationId")?.toString();
  const status = formData.get("status")?.toString() as QuotationStatus;

  if (!quotationId || !status) {
    return { success: false, error: "Missing required parameters" };
  }

  const updated = updateQuotationStatus(quotationId, status, user);
  if (!updated) {
    return { success: false, error: "Quotation not found" };
  }

  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${quotationId}`);

  return { success: true, quotation: updated };
}

/**
 * Server action to create a revised version of a quotation (e.g. Rev 2).
 */
export async function createQuotationRevisionAction(formData: FormData) {
  const user = await requireAuth(["owner", "manager"]);
  const quotationId = formData.get("quotationId")?.toString();

  if (!quotationId) {
    return { success: false, error: "Missing quotation ID" };
  }

  const revision = createRevisionQuotation(quotationId, user);
  if (!revision) {
    return { success: false, error: "Quotation not found" };
  }

  revalidatePath("/admin/quotations");
  redirect(`/admin/quotations/${revision.id}`);
}
