/**
 * Enquiry Status State Machine & Transition Validator.
 *
 * Confirmed enquiry status enum:
 * 1. new
 * 2. contacted
 * 3. site_visit_scheduled
 * 4. measurement_done
 * 5. quotation_sent
 * 6. follow_up
 * 7. approved
 * 8. project_started
 * 9. completed
 * 10. lost
 *
 * Rules:
 * - Direct forward flow reflecting real-world site visits and quotations.
 * - Any active status may transition to 'lost', BUT a non-empty `lost_reason` is strictly mandatory.
 * - Transitions backwards to 'new' are forbidden.
 * - Terminal states ('completed', 'lost') cannot transition further without explicit supervisor reopen.
 */

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "site_visit_scheduled",
  "measurement_done",
  "quotation_sent",
  "follow_up",
  "approved",
  "project_started",
  "completed",
  "lost",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, { en: string; ta: string }> = {
  new: { en: "New Enquiry", ta: "புதிய விசாரணை" },
  contacted: { en: "Initial Call Made", ta: "தொடர்பு கொள்ளப்பட்டது" },
  site_visit_scheduled: { en: "Site Visit Scheduled", ta: "தள ஆய்வு திட்டமிடப்பட்டது" },
  measurement_done: { en: "Site Measurement Done", ta: "தள அளவீடு முடிந்தது" },
  quotation_sent: { en: "Itemized Quote Sent", ta: "விலைப்பட்டியல் அனுப்பப்பட்டது" },
  follow_up: { en: "Under Follow-up", ta: "தொடர் உரையாடல்" },
  approved: { en: "Quote Approved", ta: "வாடிக்கையாளர் ஒப்புதல்" },
  project_started: { en: "Execution Started", ta: "பணிகள் தொடங்கின" },
  completed: { en: "Project Handed Over", ta: "பணி நிறைவு & ஒப்படைப்பு" },
  lost: { en: "Lost / Dropped", ta: "கைவிடப்பட்டது" },
};

/**
 * Valid forward transition map.
 * Any non-terminal status can also move to 'lost' (handled conditionally).
 */
const ALLOWED_FORWARD_TRANSITIONS: Record<EnquiryStatus, EnquiryStatus[]> = {
  new: ["contacted"],
  contacted: ["site_visit_scheduled", "follow_up"],
  site_visit_scheduled: ["measurement_done", "contacted"], // Can reschedule
  measurement_done: ["quotation_sent"],
  quotation_sent: ["follow_up", "approved"],
  follow_up: ["quotation_sent", "site_visit_scheduled", "approved"], // Can revise quote or re-measure
  approved: ["project_started"],
  project_started: ["completed"],
  completed: [], // Terminal
  lost: [], // Terminal
};

export type TransitionValidationResult = {
  isValid: boolean;
  error?: string;
};

/**
 * Validates whether a transition from currentStatus to nextStatus is permitted by business rules.
 *
 * @param currentStatus - Current active status of the enquiry.
 * @param nextStatus - Proposed new status.
 * @param lostReason - Required when transitioning to 'lost'.
 */
export function validateStatusTransition(
  currentStatus: EnquiryStatus,
  nextStatus: EnquiryStatus,
  lostReason?: string | null
): TransitionValidationResult {
  // 1. Same status is a no-op
  if (currentStatus === nextStatus) {
    return { isValid: true };
  }

  // 2. Terminal states cannot move anywhere
  if (currentStatus === "completed" || currentStatus === "lost") {
    return {
      isValid: false,
      error: `Cannot transition from terminal state '${currentStatus}'. Reopening requires supervisor authorization.`,
    };
  }

  // 3. Any active status may transition to 'lost', but lost_reason is MANDATORY
  if (nextStatus === "lost") {
    if (!lostReason || lostReason.trim().length < 3) {
      return {
        isValid: false,
        error:
          "A valid, detailed lost_reason (min 3 chars) is strictly required when marking an enquiry as 'lost'.",
      };
    }
    return { isValid: true };
  }

  // 4. Moving back to 'new' is not allowed once touched
  if (nextStatus === "new") {
    return {
      isValid: false,
      error: "Cannot move an active enquiry back to 'new' status.",
    };
  }

  // 5. Check allowed standard forward transitions
  const allowedNext = ALLOWED_FORWARD_TRANSITIONS[currentStatus];
  if (!allowedNext || !allowedNext.includes(nextStatus)) {
    return {
      isValid: false,
      error: `Invalid status transition: '${currentStatus}' cannot move directly to '${nextStatus}'. Expected one of: ${allowedNext.join(", ")}, or 'lost'.`,
    };
  }

  return { isValid: true };
}
