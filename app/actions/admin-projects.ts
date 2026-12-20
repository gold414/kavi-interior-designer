"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { assertRolePermission } from "@/lib/auth/permissions";
import {
  createProjectFromLead,
  addProjectProgressUpdate,
  generateProjectTrackingToken,
  revokeProjectTrackingToken,
  setProjectPublication,
  updateProjectImages,
  attachProjectDocument,
  recordProjectTestimonial,
  updateProjectCompletionChecklist,
  updateProjectContractValue,
  type ProgressMediaItem,
  type AdminCompletionChecklist,
} from "@/lib/db/admin-projects";
import type { PropertyType, ProjectImage } from "@/db/schema/projects";

/**
 * Creates an operational project directly from an approved lead.
 */
export async function createProjectFromLeadAction(formData: FormData) {
  const user = await requireAuth(["owner", "manager"]);

  const leadId = formData.get("leadId")?.toString() || "";
  const customerName = formData.get("customerName")?.toString() || "";
  const customerPhone = formData.get("customerPhone")?.toString() || "";
  const city = formData.get("city")?.toString() || "";
  const propertyType = (formData.get("propertyType")?.toString() || "house") as PropertyType;
  const serviceId = formData.get("serviceId")?.toString() || "modular-kitchen";
  const title = formData.get("title")?.toString() || `${customerName} — ${serviceId}`;
  const teamLead = formData.get("teamLead")?.toString() || "Murugan (Lead Carpenter)";
  const targetEndDate = formData.get("targetEndDate")?.toString() || undefined;

  const project = createProjectFromLead({
    leadId,
    customerName,
    customerPhone,
    city,
    propertyType,
    serviceId,
    title,
    teamLead,
    targetEndDate,
    actorName: user.name,
  });

  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${project.id}`);
  redirect(`/admin/projects/${project.id}`);
}

/**
 * Posts a progress update with photos/videos and WhatsApp text formatting.
 */
export async function addProjectProgressAction(
  projectId: string,
  data: {
    title: string;
    body: string;
    visibleToCustomer: boolean;
    media: ProgressMediaItem[];
  }
) {
  const user = await requireAuth(["owner", "manager", "team"]);
  assertRolePermission(user, "projects", "update");

  const result = addProjectProgressUpdate(projectId, {
    title: data.title,
    body: data.body,
    visibleToCustomer: data.visibleToCustomer,
    media: data.media,
    postedBy: user.name,
  });

  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/projects");
  }

  return result;
}

/**
 * Generates an unguessable tracking token for customer progress viewing.
 */
export async function generateTrackingTokenAction(projectId: string, expiryDays = 45) {
  const user = await requireAuth(["owner", "manager"]);
  assertRolePermission(user, "projects", "update");

  const result = generateProjectTrackingToken(projectId, expiryDays);
  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
  }
  return result;
}

/**
 * Revokes a tracking token so it can no longer be used.
 */
export async function revokeTrackingTokenAction(projectId: string, tokenId: string) {
  const user = await requireAuth(["owner", "manager"]);
  assertRolePermission(user, "projects", "update");

  const result = revokeProjectTrackingToken(projectId, tokenId, user.name);
  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
  }
  return result;
}

/**
 * Reorders project photos and updates alt text.
 */
export async function updateProjectImagesAction(projectId: string, images: ProjectImage[]) {
  const user = await requireAuth(["owner", "manager", "team"]);
  assertRolePermission(user, "projects", "update");

  const result = updateProjectImages(projectId, images);
  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/projects");
  }
  return result;
}

/**
 * Strictly enforces the Hard Rule: Client Permission must be true before publishing!
 */
export async function setProjectPublicationAction(
  projectId: string,
  params: {
    isPublished: boolean;
    hasClientPermission: boolean;
    permissionProofNote?: string;
  }
) {
  const user = await requireAuth(["owner", "manager"]);
  assertRolePermission(user, "projects", "update");

  const result = setProjectPublication(projectId, params);
  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
  }
  return result;
}

/**
 * Uploads an internal confidential document (staff only).
 */
export async function attachDocumentAction(
  projectId: string,
  doc: {
    title: string;
    documentType:
      | "sealed_quotation"
      | "site_measurement_sketch"
      | "floor_plan"
      | "approval_doc"
      | "handover_signoff"
      | "invoice";
    fileName: string;
    fileSize: number;
    mimeType: string;
    storageKey: string;
  }
) {
  const user = await requireAuth(["owner", "manager", "team"]);
  assertRolePermission(user, "projects", "update");

  const result = attachProjectDocument(projectId, {
    ...doc,
    uploadedBy: user.name,
  });

  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
  }
  return result;
}

/**
 * Records real client testimonial with approval gating.
 */
export async function recordTestimonialAction(
  projectId: string,
  data: {
    customerName: string;
    customerCity: string;
    message: string;
    messageTa?: string;
    hasCustomerPermission: boolean;
    permissionProofNote: string;
    isApprovedForPublic: boolean;
  }
) {
  const user = await requireAuth(["owner", "manager"]);
  assertRolePermission(user, "projects", "update");

  const result = recordProjectTestimonial(projectId, {
    ...data,
    approvedBy: data.isApprovedForPublic ? user.name : undefined,
  });

  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/projects");
  }
  return result;
}

/**
 * Updates project completion checklist.
 */
export async function updateChecklistAction(
  projectId: string,
  checklist: Partial<AdminCompletionChecklist>
) {
  const user = await requireAuth(["owner", "manager", "team"]);
  assertRolePermission(user, "projects", "update");

  const result = updateProjectCompletionChecklist(projectId, checklist);
  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
  }
  return result;
}

/**
 * Updates manually entered contract revenue (INR) on an approved project.
 */
export async function updateProjectContractValueAction(formData: FormData) {
  const user = await requireAuth(["owner", "manager"]);
  assertRolePermission(user, "projects", "update");

  const projectId = formData.get("projectId")?.toString() || "";
  const rawVal = Number(formData.get("contractValueInr")?.toString() || "0");
  const result = updateProjectContractValue(projectId, rawVal);

  if (result.success) {
    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath("/admin/analytics");
  }
}
