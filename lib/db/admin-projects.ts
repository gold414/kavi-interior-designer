import { SEED_PROJECTS } from "@/lib/seed-projects";
import type { ProjectImage, PropertyType } from "@/db/schema/projects";
import crypto from "node:crypto";

export interface TeamMember {
  name: string;
  role: string;
  phone?: string;
}

export interface ProgressMediaItem {
  id: string;
  url: string;
  posterUrl?: string;
  mediaType: "photo" | "video";
  caption?: string;
  storageKey?: string;
  isPrivateOriginal?: boolean;
}

export interface AdminProgressUpdate {
  id: string;
  projectId: string;
  postedBy: string;
  postedAt: string;
  title: string;
  body: string;
  visibleToCustomer: boolean;
  media: ProgressMediaItem[];
  whatsappFormattedText: string;
}

export interface AdminTrackingToken {
  id: string;
  projectId: string;
  token: string;
  createdAt: string;
  expiresAt: string;
  isRevoked: boolean;
  revokedAt?: string;
  revokedBy?: string;
}

export interface AdminDocument {
  id: string;
  projectId: string;
  title: string;
  documentType:
    | "sealed_quotation"
    | "site_measurement_sketch"
    | "floor_plan"
    | "approval_doc"
    | "handover_signoff"
    | "invoice";
  storageKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string;
  uploadedAt: string;
  isPrivateToStaff: boolean;
}

export interface AdminTestimonial {
  id: string;
  projectId: string;
  customerName: string;
  customerCity: string;
  message: string;
  messageTa?: string;
  hasCustomerPermission: boolean;
  permissionProofNote: string;
  isApprovedForPublic: boolean;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface AdminCompletionChecklist {
  siteMeasurementVerified: boolean;
  carpentryCompleted: boolean;
  electricalFittingsTested: boolean;
  finalCleaningDone: boolean;
  finalPhotosTaken: boolean;
  reviewRequested: boolean;
  clientPermissionRecorded: boolean;
  handoverSignoffDone: boolean;
  portfolioDecision: "published" | "intentionally_private" | "pending";
}

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  titleTa: string;
  description: string;
  descriptionTa: string;
  city: string;
  cityTa: string;
  areaOrLocality: string;
  areaOrLocalityTa: string;
  propertyType: PropertyType;
  serviceIds: string[];
  customerName: string;
  customerPhone: string;
  sourceEnquiryId?: string;
  /** Manually entered approved work order / contract value in INR (Revenue KPI) */
  contractValueInr?: number;
  status: "planning" | "in_progress" | "site_work" | "finishing" | "completed" | "on_hold";
  startDate: string;
  targetEndDate?: string;
  completedDate?: string;
  assignedTeamLead: string;
  teamMembers: TeamMember[];
  isPublished: boolean;
  hasClientPermission: boolean;
  permissionProofNote?: string;
  permissionRecordedAt?: string;
  isPlaceholder: boolean;
  images: ProjectImage[];
  coverImage: ProjectImage;
  workDoneList: string[];
  workDoneListTa: string[];
  materialsUsed: string[];
  materialsUsedTa: string[];
  progressUpdates: AdminProgressUpdate[];
  trackingTokens: AdminTrackingToken[];
  documents: AdminDocument[];
  testimonial?: AdminTestimonial | null;
  completionChecklist: AdminCompletionChecklist;
  createdAt: string;
  updatedAt: string;
}

// =========================================================================
// In-Memory Seed Storage for Admin Projects
// =========================================================================

const adminProjectsStore: AdminProject[] = SEED_PROJECTS.map((sp, idx) => {
  const teamLead = `Murugan (Senior Carpenter Team ${String.fromCharCode(65 + (idx % 4))})`;
  const customerNames = [
    "Karthik Subramanian",
    "Priya Rajendran",
    "Senthil Nathan",
    "Anand Natarajan",
    "Dr. Kavitha Mohan",
    "Meenakshi Sundaram",
  ];
  const customerPhone = "+91 98765 43210";
  const customer = customerNames[idx % customerNames.length];
  const now = new Date().toISOString();
  const tokenString = `kavi_trk_${crypto.randomBytes(12).toString("hex")}`;
  const expiryDate = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(); // 45 days

  return {
    ...sp,
    customerName: customer,
    customerPhone: customerPhone,
    status: idx === 0 ? "in_progress" : "completed",
    startDate: "2024-01-10T09:00:00Z",
    targetEndDate: "2024-03-30T18:00:00Z",
    completedDate: idx === 0 ? undefined : "2024-03-25T18:00:00Z",
    assignedTeamLead: teamLead,
    teamMembers: [
      { name: teamLead, role: "Team Lead & Carpentry" },
      { name: "P. Vignesh", role: "Site Supervisor" },
      { name: "M. Kumar", role: "Modular Assembly" },
    ],
    materialsUsed: sp.materialsUsed || [],
    materialsUsedTa: sp.materialsUsedTa || [],
    progressUpdates: [
      {
        id: `upd-${sp.id}-1`,
        projectId: sp.id,
        postedBy: "P. Vignesh (Site Supervisor)",
        postedAt: "2024-02-15T16:30:00Z",
        title: "Plywood Carcase Framework Completed",
        body: "All base modules and pantry frame have been assembled and leveled with laser leveling. Anti-moisture aluminium under-sink plate installed.",
        visibleToCustomer: true,
        media: [
          {
            id: `med-${sp.id}-1`,
            url: sp.images[0]?.url || "/images/projects/chennai-kitchen-1.webp",
            mediaType: "photo",
            caption: "Base carcase structure inspected on site",
          },
        ],
        whatsappFormattedText: `*Kavi Interior Designer — Progress Update*\nProject: ${sp.title}\nStatus: Plywood Carcase Framework Completed\nNote: All base modules assembled and leveled. Regular updates via WhatsApp.`,
      },
      {
        id: `upd-${sp.id}-2`,
        projectId: sp.id,
        postedBy: "Murugan (Lead Carpenter)",
        postedAt: "2024-03-01T17:00:00Z",
        title: "Acrylic Shutters & Soft-Close Fitting",
        body: "Shutters aligned with SS304 soft-close hinges. Drawer tandems tested for smooth gliding under 40kg load.",
        visibleToCustomer: true,
        media: [
          {
            id: `med-${sp.id}-2`,
            url: sp.images[1]?.url || "/images/projects/chennai-kitchen-2.webp",
            mediaType: "photo",
            caption: "Shutter alignment & hardware check",
          },
        ],
        whatsappFormattedText: `*Kavi Interior Designer — Progress Update*\nProject: ${sp.title}\nStatus: Acrylic Shutters & Hardware Fitting\nNote: SS304 hinges & tandem drawers tested.`,
      },
    ],
    trackingTokens: [
      {
        id: `tok-${sp.id}-1`,
        projectId: sp.id,
        token: tokenString,
        createdAt: "2024-01-15T10:00:00Z",
        expiresAt: expiryDate,
        isRevoked: false,
      },
    ],
    documents: [
      {
        id: `doc-${sp.id}-1`,
        projectId: sp.id,
        title: "Sealed Itemized Quotation (Approved)",
        documentType: "sealed_quotation",
        storageKey: `docs/${sp.id}/quotation-signed.pdf`,
        fileName: "QT-2024-089-Sealed.pdf",
        fileSize: 482000,
        mimeType: "application/pdf",
        uploadedBy: "Kavi (Proprietor)",
        uploadedAt: "2024-01-12T11:00:00Z",
        isPrivateToStaff: true,
      },
      {
        id: `doc-${sp.id}-2`,
        projectId: sp.id,
        title: "Physical Site Measurement Sketch",
        documentType: "site_measurement_sketch",
        storageKey: `docs/${sp.id}/measurement-sketch.png`,
        fileName: "Site-Measurements-Room.png",
        fileSize: 1240000,
        mimeType: "image/png",
        uploadedBy: "P. Vignesh",
        uploadedAt: "2024-01-10T14:30:00Z",
        isPrivateToStaff: true,
      },
    ],
    testimonial:
      idx !== 0
        ? {
            id: `test-${sp.id}-1`,
            projectId: sp.id,
            customerName: customer,
            customerCity: sp.city,
            message:
              "Very neat woodwork. The team took physical measurements and the quote had no hidden costs. Regular photos on WhatsApp kept us reassured throughout.",
            messageTa:
              "மிகவும் நேர்த்தியான மரவேலைகள். தளத்தை நேரில் அளவெடுத்து கொடுத்த கொட்டேஷனில் எவ்வித மறைமுக கட்டணங்களும் இல்லை.",
            hasCustomerPermission: true,
            permissionProofNote: "Confirmed via WhatsApp message dated 28 March 2024",
            isApprovedForPublic: true,
            approvedBy: "Kavi (Owner)",
            approvedAt: "2024-03-29T10:00:00Z",
            createdAt: "2024-03-28T18:00:00Z",
          }
        : null,
    completionChecklist: {
      siteMeasurementVerified: true,
      carpentryCompleted: idx !== 0,
      electricalFittingsTested: idx !== 0,
      finalCleaningDone: idx !== 0,
      finalPhotosTaken: idx !== 0,
      reviewRequested: idx !== 0,
      clientPermissionRecorded: sp.hasClientPermission,
      handoverSignoffDone: idx !== 0,
      portfolioDecision: sp.isPublished ? "published" : "pending",
    },
    updatedAt: now,
  };
});

// =========================================================================
// Data Store Operations
// =========================================================================

export function getAdminProjectsList(): AdminProject[] {
  return [...adminProjectsStore];
}

export function getAdminProjectById(projectId: string): AdminProject | null {
  return adminProjectsStore.find((p) => p.id === projectId) || null;
}

export function getAdminProjectBySlug(slug: string): AdminProject | null {
  return adminProjectsStore.find((p) => p.slug === slug) || null;
}

/**
 * Creates an internal project directly from an approved lead / enquiry.
 */
export function createProjectFromLead(params: {
  leadId: string;
  customerName: string;
  customerPhone: string;
  city: string;
  propertyType: PropertyType;
  serviceId: string;
  title: string;
  teamLead: string;
  targetEndDate?: string;
  actorName: string;
}): AdminProject {
  const newId = `proj-${Date.now()}`;
  const now = new Date().toISOString();
  const slug = `${params.city.toLowerCase()}-${params.serviceId}-${Date.now().toString().slice(-4)}`;
  const initialToken = `kavi_trk_${crypto.randomBytes(12).toString("hex")}`;
  const defaultExpiry = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();

  const newProject: AdminProject = {
    id: newId,
    slug,
    title: params.title,
    titleTa: params.title,
    description: `Custom interior execution for ${params.customerName} in ${params.city}. Dedicated project team assigned.`,
    descriptionTa: `${params.city} பகுதியில் ${params.customerName} அவர்களுக்காக செயல்படுத்தப்படும் இன்டீரியர் பணி.`,
    city: params.city.toLowerCase(),
    cityTa: params.city,
    areaOrLocality: params.city,
    areaOrLocalityTa: params.city,
    propertyType: params.propertyType,
    serviceIds: [params.serviceId],
    customerName: params.customerName,
    customerPhone: params.customerPhone,
    sourceEnquiryId: params.leadId,
    status: "in_progress",
    startDate: now,
    targetEndDate: params.targetEndDate,
    assignedTeamLead: params.teamLead,
    teamMembers: [
      { name: params.teamLead, role: "Team Lead & Carpentry" },
      { name: params.actorName, role: "Project Manager" },
    ],
    isPublished: false, // Hard rule: always starts as private draft
    hasClientPermission: false, // Hard rule: requires explicit consent before publish
    isPlaceholder: true,
    images: [],
    coverImage: {
      id: `img-placeholder`,
      projectId: newId,
      url: "/images/hero-interior.jpg",
      altText: "Sample project (placeholder)",
      caption: "Initial site setup",
      captionTa: "துவக்க தள அமைப்பு",
      orderIndex: 0,
      isCover: true,
      isBeforeAfter: false,
    },
    workDoneList: [`Initial site measurements and layout verification`],
    workDoneListTa: [`நேரடி தள அளவீடு மற்றும் வடிவமைப்பு சரிபார்த்தல்`],
    materialsUsed: [],
    materialsUsedTa: [],
    progressUpdates: [
      {
        id: `upd-${Date.now()}`,
        projectId: newId,
        postedBy: params.actorName,
        postedAt: now,
        title: "Project Initialized from Approved Enquiry",
        body: `Project initiated for ${params.customerName}. Team assigned: ${params.teamLead}. Site inspection scheduled.`,
        visibleToCustomer: true,
        media: [],
        whatsappFormattedText: `*Kavi Interior Designer — Project Initiated*\nCustomer: ${params.customerName}\nService: ${params.serviceId}\nTeam Lead: ${params.teamLead}\nWe have officially scheduled your site execution.`,
      },
    ],
    trackingTokens: [
      {
        id: `tok-${Date.now()}`,
        projectId: newId,
        token: initialToken,
        createdAt: now,
        expiresAt: defaultExpiry,
        isRevoked: false,
      },
    ],
    documents: [],
    testimonial: null,
    completionChecklist: {
      siteMeasurementVerified: true,
      carpentryCompleted: false,
      electricalFittingsTested: false,
      finalCleaningDone: false,
      finalPhotosTaken: false,
      reviewRequested: false,
      clientPermissionRecorded: false,
      handoverSignoffDone: false,
      portfolioDecision: "pending",
    },
    createdAt: now,
    updatedAt: now,
  };

  adminProjectsStore.unshift(newProject);
  return newProject;
}

/**
 * Adds a progress update to the project timeline.
 */
export function addProjectProgressUpdate(
  projectId: string,
  update: {
    title: string;
    body: string;
    visibleToCustomer: boolean;
    media: ProgressMediaItem[];
    postedBy: string;
  }
): { success: boolean; update?: AdminProgressUpdate; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  const now = new Date().toISOString();
  const mediaCount = update.media.length;
  const mediaSuffix = mediaCount > 0 ? ` (${mediaCount} photo(s) attached)` : "";

  const whatsappText = `*Kavi Interior Designer — Progress Update*\nProject: ${project.title}\n*${update.title}*\n${update.body}${mediaSuffix}\n\n_Updates sent directly from your allocated project team._`;

  const newUpdate: AdminProgressUpdate = {
    id: `upd-${Date.now()}`,
    projectId,
    postedBy: update.postedBy,
    postedAt: now,
    title: update.title,
    body: update.body,
    visibleToCustomer: update.visibleToCustomer,
    media: update.media,
    whatsappFormattedText: whatsappText,
  };

  project.progressUpdates.unshift(newUpdate);
  project.updatedAt = now;
  return { success: true, update: newUpdate };
}

/**
 * Generates an unguessable tracking token for customer progress viewing.
 */
export function generateProjectTrackingToken(
  projectId: string,
  expiryDays = 45
): { success: boolean; token?: AdminTrackingToken; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  const now = new Date().toISOString();
  const tokenString = `kavi_trk_${crypto.randomBytes(16).toString("hex")}`;
  const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000).toISOString();

  const newToken: AdminTrackingToken = {
    id: `tok-${Date.now()}`,
    projectId,
    token: tokenString,
    createdAt: now,
    expiresAt,
    isRevoked: false,
  };

  project.trackingTokens.unshift(newToken);
  project.updatedAt = now;
  return { success: true, token: newToken };
}

/**
 * Revokes a customer tracking token immediately.
 */
export function revokeProjectTrackingToken(
  projectId: string,
  tokenId: string,
  revokedBy = "Admin"
): { success: boolean; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  const token = project.trackingTokens.find((t) => t.id === tokenId);
  if (!token) return { success: false, error: "Token not found." };

  token.isRevoked = true;
  token.revokedAt = new Date().toISOString();
  token.revokedBy = revokedBy;
  project.updatedAt = new Date().toISOString();
  return { success: true };
}

/**
 * Resolves a customer tracking token for public viewing.
 * Returns null if token does not exist, is revoked, or is past expiry.
 */
export function getProjectByTrackingToken(tokenStr: string): {
  project: AdminProject;
  token: AdminTrackingToken;
} | null {
  for (const project of adminProjectsStore) {
    const matching = project.trackingTokens.find(
      (t) => t.token === tokenStr && !t.isRevoked && new Date(t.expiresAt) > new Date()
    );
    if (matching) {
      return { project, token: matching };
    }
  }
  return null;
}

/**
 * Reorders project images and updates alt text.
 */
export function updateProjectImages(
  projectId: string,
  images: ProjectImage[]
): { success: boolean; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  project.images = images.map((img, idx) => ({
    ...img,
    orderIndex: idx,
  }));
  if (images.length > 0) {
    project.coverImage = images[0];
  }
  project.updatedAt = new Date().toISOString();
  return { success: true };
}

/**
 * Updates single image alt text.
 */
export function updateProjectImageAltText(
  projectId: string,
  imageId: string,
  altText: string
): { success: boolean; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  const target = project.images.find((img) => img.id === imageId);
  if (!target) return { success: false, error: "Image not found." };

  target.altText = altText.trim();
  project.updatedAt = new Date().toISOString();
  return { success: true };
}

/**
 * HARD RULE: Portfolio Publishing Workflow.
 * Rejects publishing if:
 * 1. hasClientPermission is false
 * 2. Any image lacks required alt text
 * 3. No images attached
 */
export function setProjectPublication(
  projectId: string,
  params: {
    isPublished: boolean;
    hasClientPermission: boolean;
    permissionProofNote?: string;
  }
): { success: boolean; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  if (params.isPublished) {
    // 1. Client permission verification
    if (!params.hasClientPermission) {
      return {
        success: false,
        error:
          "Publishing Blocked: Strict client permission is required before publishing any project to the public portfolio.",
      };
    }

    // 2. Alt text verification for every public image
    if (project.images.length === 0) {
      return {
        success: false,
        error: "Publishing Blocked: At least one project photograph is required before publishing.",
      };
    }

    const missingAlt = project.images.find(
      (img) => !img.altText || img.altText.trim().length === 0
    );
    if (missingAlt) {
      return {
        success: false,
        error:
          "Publishing Blocked: Accessibility Hard Rule — every public project photo must have approved descriptive alt text.",
      };
    }
  }

  project.isPublished = params.isPublished;
  project.hasClientPermission = params.hasClientPermission;
  if (params.permissionProofNote) {
    project.permissionProofNote = params.permissionProofNote;
  }
  if (params.hasClientPermission && !project.permissionRecordedAt) {
    project.permissionRecordedAt = new Date().toISOString();
  }
  project.completionChecklist.clientPermissionRecorded = params.hasClientPermission;
  project.completionChecklist.portfolioDecision = params.isPublished
    ? "published"
    : "intentionally_private";
  project.updatedAt = new Date().toISOString();

  return { success: true };
}

/**
 * Uploads/attaches an internal document to the project (Staff only).
 */
export function attachProjectDocument(
  projectId: string,
  doc: Omit<AdminDocument, "id" | "projectId" | "uploadedAt" | "isPrivateToStaff">
): { success: boolean; document?: AdminDocument; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  const newDoc: AdminDocument = {
    id: `doc-${Date.now()}`,
    projectId,
    title: doc.title,
    documentType: doc.documentType,
    storageKey: doc.storageKey,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    mimeType: doc.mimeType,
    uploadedBy: doc.uploadedBy,
    uploadedAt: new Date().toISOString(),
    isPrivateToStaff: true, // Always restricted to staff
  };

  project.documents.unshift(newDoc);
  project.updatedAt = new Date().toISOString();
  return { success: true, document: newDoc };
}

/**
 * Records a client testimonial with approval gating.
 */
export function recordProjectTestimonial(
  projectId: string,
  data: {
    customerName: string;
    customerCity: string;
    message: string;
    messageTa?: string;
    hasCustomerPermission: boolean;
    permissionProofNote: string;
    isApprovedForPublic: boolean;
    approvedBy?: string;
  }
): { success: boolean; testimonial?: AdminTestimonial; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  // Hard Rule: Testimonial cannot be public unless hasCustomerPermission is explicitly true
  if (data.isApprovedForPublic && !data.hasCustomerPermission) {
    return {
      success: false,
      error:
        "Approval Blocked: Testimonials cannot be approved for public display without verified customer permission.",
    };
  }

  const now = new Date().toISOString();
  const testimonial: AdminTestimonial = {
    id: `test-${Date.now()}`,
    projectId,
    customerName: data.customerName,
    customerCity: data.customerCity,
    message: data.message,
    messageTa: data.messageTa,
    hasCustomerPermission: data.hasCustomerPermission,
    permissionProofNote: data.permissionProofNote,
    isApprovedForPublic: data.isApprovedForPublic,
    approvedBy: data.approvedBy,
    approvedAt: data.isApprovedForPublic ? now : undefined,
    createdAt: now,
  };

  project.testimonial = testimonial;
  project.completionChecklist.reviewRequested = true;
  project.updatedAt = now;
  return { success: true, testimonial };
}

/**
 * Updates completion checklist items.
 */
export function updateProjectCompletionChecklist(
  projectId: string,
  checklist: Partial<AdminCompletionChecklist>
): { success: boolean; checklist?: AdminCompletionChecklist; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };

  project.completionChecklist = {
    ...project.completionChecklist,
    ...checklist,
  };

  // If all critical tasks are done, set project status to completed
  if (
    project.completionChecklist.carpentryCompleted &&
    project.completionChecklist.electricalFittingsTested &&
    project.completionChecklist.finalCleaningDone &&
    project.completionChecklist.handoverSignoffDone
  ) {
    project.status = "completed";
    if (!project.completedDate) {
      project.completedDate = new Date().toISOString();
    }
  }

  project.updatedAt = new Date().toISOString();
  return { success: true, checklist: project.completionChecklist };
}

/**
 * Updates manually entered approved contract revenue (INR) on a project for business KPIs.
 */
export function updateProjectContractValue(
  projectId: string,
  contractValueInr: number
): { success: boolean; error?: string } {
  const project = adminProjectsStore.find((p) => p.id === projectId);
  if (!project) return { success: false, error: "Project not found." };
  if (!Number.isFinite(contractValueInr) || contractValueInr < 0) {
    return { success: false, error: "Contract value must be a valid non-negative number." };
  }
  project.contractValueInr = Math.round(contractValueInr);
  project.updatedAt = new Date().toISOString();
  return { success: true };
}
