"use server";

import { enquirySchema } from "@/lib/validation/enquiry";
import { createPublicLead } from "@/lib/db/leads";

export type EnquiryActionResult = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

/**
 * Server Action: Process incoming enquiry from home or contact pages.
 * Supports both JS client submissions and progressive-enhancement <form action="...">.
 */
export async function submitEnquiryAction(
  _prevState: EnquiryActionResult | null,
  formData: FormData
): Promise<EnquiryActionResult> {
  const rawData = {
    name: formData.get("name")?.toString() ?? "",
    phone: formData.get("phone")?.toString() ?? "",
    service: formData.get("service")?.toString() ?? "",
    city: formData.get("city")?.toString() ?? "",
    message: formData.get("message")?.toString() ?? "",
  };

  const validation = enquirySchema.safeParse(rawData);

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
      message: "Please correct the errors in the form.",
      fieldErrors,
    };
  }

  const validData = validation.data;

  // Create lead in the system store (displayed in Admin Dashboard & Leads list)
  createPublicLead({
    customerName: validData.name,
    phone: validData.phone,
    service: validData.service,
    city: validData.city,
    message: validData.message,
    source: "website_form",
    utmSource: formData.get("utmSource")?.toString() || undefined,
    utmMedium: formData.get("utmMedium")?.toString() || undefined,
    utmCampaign: formData.get("utmCampaign")?.toString() || undefined,
    referrer: formData.get("referrer")?.toString() || undefined,
    landingPage: formData.get("landingPage")?.toString() || undefined,
  });

  if (process.env.NODE_ENV !== "production") {
    // Log strictly non-PII operational metadata (never log customer name, phone, or message content)
    console.log("[DEV ENQUIRY RECEIVED]", {
      service: validData.service,
      city: validData.city,
      timestamp: new Date().toISOString(),
    });
  }

  return {
    success: true,
    message: "Thank you! We will contact you shortly.",
  };
}
