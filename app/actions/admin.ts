"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut, getSession } from "@/lib/auth";
import { assertRolePermission } from "@/lib/auth/permissions";
import type { EnquiryStatus } from "@/lib/enquiry-status";
import {
  updateAdminLeadStatus,
  addAdminLeadNote,
  logAdminLeadCall,
  scheduleAdminSiteVisit,
  scheduleAdminFollowUp,
} from "@/lib/db/leads";

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export async function adminLoginAction(
  _prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; error?: string; lockoutRemainingSeconds?: number }> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const parsed = LoginSchema.safeParse({ email: rawEmail, password: rawPassword });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid credentials provided.",
    };
  }

  const result = await signIn(parsed.data.email, parsed.data.password);
  if (!result.success) {
    return {
      success: false,
      error: result.error,
      lockoutRemainingSeconds: result.lockoutRemainingSeconds,
    };
  }

  redirect("/admin");
}

export async function adminLogoutAction(): Promise<void> {
  await signOut();
  redirect("/admin/login");
}

/**
 * Server guard: asserts authenticated session and validates role permissions.
 */
async function assertAdminPermission(resource: "leads", action: "view" | "create" | "update") {
  const session = await getSession();
  return assertRolePermission(session?.user, resource, action);
}

export async function updateLeadStatusAction(
  leadId: string,
  newStatus: EnquiryStatus,
  lostReason?: string | null
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await assertAdminPermission("leads", "update");
    const result = updateAdminLeadStatus(leadId, newStatus, lostReason, user.name);

    if (result.success) {
      revalidatePath(`/admin/leads/${leadId}`);
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update status.";
    return { success: false, error: msg };
  }
}

export async function addLeadNoteAction(
  leadId: string,
  body: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await assertAdminPermission("leads", "update");
    const result = addAdminLeadNote(leadId, body, user.name);

    if (result.success) {
      revalidatePath(`/admin/leads/${leadId}`);
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to add note.";
    return { success: false, error: msg };
  }
}

export async function logLeadCallAction(
  leadId: string,
  outcome: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await assertAdminPermission("leads", "update");
    const result = logAdminLeadCall(leadId, outcome, notes, user.name);

    if (result.success) {
      revalidatePath(`/admin/leads/${leadId}`);
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to log call.";
    return { success: false, error: msg };
  }
}

export async function scheduleSiteVisitAction(
  leadId: string,
  visitDate: string,
  supervisorName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await assertAdminPermission("leads", "update");
    const result = scheduleAdminSiteVisit(leadId, visitDate, supervisorName, user.name);

    if (result.success) {
      revalidatePath(`/admin/leads/${leadId}`);
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to schedule site visit.";
    return { success: false, error: msg };
  }
}

export async function scheduleFollowUpAction(
  leadId: string,
  dueAt: string,
  type: "call" | "whatsapp" | "quote_review"
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await assertAdminPermission("leads", "update");
    const result = scheduleAdminFollowUp(leadId, dueAt, type, user.name);

    if (result.success) {
      revalidatePath(`/admin/leads/${leadId}`);
      revalidatePath("/admin/leads");
      revalidatePath("/admin");
    }

    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to schedule follow-up.";
    return { success: false, error: msg };
  }
}
