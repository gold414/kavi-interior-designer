"use client";

import { useState, useTransition } from "react";
import { type EnquiryStatus, ENQUIRY_STATUSES, ENQUIRY_STATUS_LABELS } from "@/lib/enquiry-status";
import {
  updateLeadStatusAction,
  addLeadNoteAction,
  logLeadCallAction,
  scheduleSiteVisitAction,
  scheduleFollowUpAction,
} from "@/app/actions/admin";
import type { AdminLead } from "@/lib/db/leads";

interface LeadActionPanelsProps {
  lead: AdminLead;
}

export function LeadActionPanels({ lead }: LeadActionPanelsProps) {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"status" | "call" | "note" | "visit" | "followup">(
    "status"
  );

  // Status state
  const [selectedStatus, setSelectedStatus] = useState<EnquiryStatus>(lead.status);
  const [lostReason, setLostReason] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Call logger state
  const [callOutcome, setCallOutcome] = useState("Spoke with customer — discussed requirements");
  const [callNotes, setCallNotes] = useState("");

  // Note state
  const [noteBody, setNoteBody] = useState("");

  // Site visit state
  const [visitDate, setVisitDate] = useState("");
  const [supervisor, setSupervisor] = useState("Kavi (Proprietor)");
  const [visitMessageApproved, setVisitMessageApproved] = useState(false);

  // Follow-up state
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpType, setFollowUpType] = useState<"call" | "whatsapp" | "quote_review">("call");

  // Filter allowed forward statuses
  // Any active status can move to 'lost'
  const allowedNextStatuses: EnquiryStatus[] = ENQUIRY_STATUSES.filter((s) => {
    if (s === lead.status) return false;
    if (lead.status === "completed" || lead.status === "lost") return false;
    if (s === "lost") return true;

    const forwardMap: Record<EnquiryStatus, EnquiryStatus[]> = {
      new: ["contacted"],
      contacted: ["site_visit_scheduled", "follow_up"],
      site_visit_scheduled: ["measurement_done", "contacted"],
      measurement_done: ["quotation_sent"],
      quotation_sent: ["follow_up", "approved"],
      follow_up: ["quotation_sent", "site_visit_scheduled", "approved"],
      approved: ["project_started"],
      project_started: ["completed"],
      completed: [],
      lost: [],
    };

    return forwardMap[lead.status]?.includes(s);
  });

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (selectedStatus === "lost" && (!lostReason || lostReason.trim().length < 3)) {
      setStatusMessage({
        type: "error",
        text: "A clear, detailed reason (min 3 characters) is strictly mandatory when marking an enquiry as 'lost'.",
      });
      return;
    }

    startTransition(async () => {
      const res = await updateLeadStatusAction(lead.id, selectedStatus, lostReason);
      if (res.success) {
        setStatusMessage({
          type: "success",
          text: "Status successfully updated and recorded in audit log.",
        });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to update status." });
      }
    });
  };

  const handleCallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    startTransition(async () => {
      const res = await logLeadCallAction(lead.id, callOutcome, callNotes);
      if (res.success) {
        setCallNotes("");
        setStatusMessage({ type: "success", text: "Call record logged in timeline." });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to log call." });
      }
    });
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;

    startTransition(async () => {
      const res = await addLeadNoteAction(lead.id, noteBody);
      if (res.success) {
        setNoteBody("");
        setStatusMessage({ type: "success", text: "Internal note added to audit timeline." });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to add note." });
      }
    });
  };

  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitDate) {
      setStatusMessage({
        type: "error",
        text: "Please select a date and time for the site measurement visit.",
      });
      return;
    }

    startTransition(async () => {
      const res = await scheduleSiteVisitAction(lead.id, visitDate, supervisor);
      if (res.success) {
        setStatusMessage({
          type: "success",
          text: "Site measurement visit scheduled successfully.",
        });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to schedule site visit." });
      }
    });
  };

  const handleFollowUpPreset = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setFollowUpDate(d.toISOString().slice(0, 10));
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpDate) {
      setStatusMessage({ type: "error", text: "Please pick a follow-up due date." });
      return;
    }

    startTransition(async () => {
      const res = await scheduleFollowUpAction(
        lead.id,
        new Date(followUpDate).toISOString(),
        followUpType
      );
      if (res.success) {
        setStatusMessage({ type: "success", text: "Follow-up reminder set." });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to schedule follow-up." });
      }
    });
  };

  const formattedVisitMessage = visitDate
    ? `Vanakkam ${lead.customerName}, your site visit for measurements has been scheduled on ${new Date(
        visitDate
      ).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })} with Kavi Interior Designer (${supervisor}). Contact: +91 94432 00000.`
    : "";

  return (
    <div className="bg-white rounded-lg border border-[#e7e0d8] shadow-sm overflow-hidden">
      {/* Action Tabs */}
      <div className="flex border-b border-[#e7e0d8] bg-stone-50 overflow-x-auto text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("status")}
          className={`py-3 px-4 shrink-0 transition ${
            activeTab === "status"
              ? "border-b-2 border-[#5c3d2e] text-[#5c3d2e] bg-white"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          Update Status
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("call")}
          className={`py-3 px-4 shrink-0 transition ${
            activeTab === "call"
              ? "border-b-2 border-[#5c3d2e] text-[#5c3d2e] bg-white"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          Log Call
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("note")}
          className={`py-3 px-4 shrink-0 transition ${
            activeTab === "note"
              ? "border-b-2 border-[#5c3d2e] text-[#5c3d2e] bg-white"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          Add Note
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("visit")}
          className={`py-3 px-4 shrink-0 transition ${
            activeTab === "visit"
              ? "border-b-2 border-[#5c3d2e] text-[#5c3d2e] bg-white"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          Schedule Visit
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("followup")}
          className={`py-3 px-4 shrink-0 transition ${
            activeTab === "followup"
              ? "border-b-2 border-[#5c3d2e] text-[#5c3d2e] bg-white"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          Follow-Up
        </button>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          className={`p-3 text-xs font-medium border-b ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Tab Panels */}
      <div className="p-4">
        {/* 1. Status Panel */}
        {activeTab === "status" && (
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="nextStatus"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Advance Status (Current: {ENQUIRY_STATUS_LABELS[lead.status]?.en})
              </label>

              {allowedNextStatuses.length === 0 ? (
                <div className="p-3 bg-stone-100 rounded text-xs text-stone-600">
                  This enquiry is currently in a terminal state ({lead.status}). Re-opening requires
                  owner authorization.
                </div>
              ) : (
                <select
                  id="nextStatus"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as EnquiryStatus)}
                  className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
                >
                  <option value={lead.status}>-- Select Next Operational Stage --</option>
                  {allowedNextStatuses.map((s) => (
                    <option key={s} value={s}>
                      {ENQUIRY_STATUS_LABELS[s]?.en} ({ENQUIRY_STATUS_LABELS[s]?.ta})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Mandatory Lost Reason */}
            {selectedStatus === "lost" && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md space-y-2">
                <label htmlFor="lostReason" className="block text-xs font-bold text-red-900">
                  Mandatory Lost Reason *
                </label>
                <textarea
                  id="lostReason"
                  rows={2}
                  required
                  placeholder="Why was this lead lost? (e.g. Client opted for local relative, postponed project, over budget)"
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value)}
                  className="w-full p-2 border border-red-300 rounded text-xs text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <span className="text-[11px] text-red-700 block">
                  Auditable rule: Reason is mandatory to track business improvement.
                </span>
              </div>
            )}

            {allowedNextStatuses.length > 0 && selectedStatus !== lead.status && (
              <button
                type="submit"
                disabled={isPending}
                className="w-full h-11 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-medium text-sm rounded-md transition shadow flex items-center justify-center gap-2"
              >
                {isPending ? "Updating..." : "Confirm Status Change"}
              </button>
            )}
          </form>
        )}

        {/* 2. Call Logger Panel */}
        {activeTab === "call" && (
          <form onSubmit={handleCallSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="callOutcome"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Call Outcome
              </label>
              <select
                id="callOutcome"
                value={callOutcome}
                onChange={(e) => setCallOutcome(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              >
                <option value="Spoke with customer — discussed requirements">
                  Spoke with customer — discussed requirements
                </option>
                <option value="Customer requested callback later">
                  Customer requested callback later
                </option>
                <option value="Agreed on site measurement visit">
                  Agreed on site measurement visit
                </option>
                <option value="Answered quotation questions">Answered quotation questions</option>
                <option value="No answer / Switched off">No answer / Switched off</option>
                <option value="Budget mismatch / Not interested">
                  Budget mismatch / Not interested
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="callNotes"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Conversation Notes (Optional)
              </label>
              <textarea
                id="callNotes"
                rows={2}
                placeholder="Mention customer preferences, material choices, or timeline discussed..."
                value={callNotes}
                onChange={(e) => setCallNotes(e.target.value)}
                className="w-full p-2 border border-stone-300 rounded text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium text-sm rounded-md transition shadow flex items-center justify-center gap-2"
            >
              {isPending ? "Logging..." : "Log Phone Call"}
            </button>
          </form>
        )}

        {/* 3. Note Panel */}
        {activeTab === "note" && (
          <form onSubmit={handleNoteSubmit} className="space-y-3">
            <div>
              <label htmlFor="noteBody" className="block text-xs font-semibold text-stone-700 mb-1">
                Internal Team Note
              </label>
              <textarea
                id="noteBody"
                rows={3}
                required
                placeholder="Write internal observations, measurements note, or client specific requests..."
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                className="w-full p-2 border border-stone-300 rounded text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending || !noteBody.trim()}
              className="w-full h-11 bg-stone-800 hover:bg-stone-900 text-white font-medium text-sm rounded-md transition shadow flex items-center justify-center gap-2"
            >
              {isPending ? "Adding..." : "Add to Timeline"}
            </button>
          </form>
        )}

        {/* 4. Schedule Site Visit Panel */}
        {activeTab === "visit" && (
          <form onSubmit={handleVisitSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="visitDate"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Measurement Visit Date & Time *
              </label>
              <input
                id="visitDate"
                type="datetime-local"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label
                htmlFor="supervisor"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Assign Supervisor
              </label>
              <select
                id="supervisor"
                value={supervisor}
                onChange={(e) => setSupervisor(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              >
                <option value="Kavi (Proprietor)">Kavi (Proprietor)</option>
                <option value="Sundar Raj (Site Manager)">Sundar Raj (Site Manager)</option>
                <option value="Murugan (Lead Carpenter)">Murugan (Lead Carpenter)</option>
              </select>
            </div>

            {/* Manual Approval for Customer Notification Message */}
            {visitDate && (
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-md space-y-2">
                <span className="text-[11px] font-bold text-stone-800 block">
                  Preview Customer Confirmation Message:
                </span>
                <p className="text-xs text-stone-600 bg-white p-2 rounded border border-stone-200">
                  {formattedVisitMessage}
                </p>
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={visitMessageApproved}
                    onChange={(e) => setVisitMessageApproved(e.target.checked)}
                    className="rounded text-[#5c3d2e] focus:ring-[#5c3d2e]"
                  />
                  <span>I approve sending this confirmation via WhatsApp / SMS</span>
                </label>
                {visitMessageApproved && (
                  <a
                    href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      formattedVisitMessage
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs text-emerald-700 font-semibold underline mt-1"
                  >
                    Open WhatsApp to send approved confirmation ↗
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-medium text-sm rounded-md transition shadow flex items-center justify-center gap-2"
            >
              {isPending ? "Scheduling..." : "Schedule Site Visit"}
            </button>
          </form>
        )}

        {/* 5. Follow-Up Scheduler Panel */}
        {activeTab === "followup" && (
          <form onSubmit={handleFollowUpSubmit} className="space-y-3">
            <div>
              <span className="block text-xs font-semibold text-stone-700 mb-1">
                Post-Quotation Follow-Up Presets
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleFollowUpPreset(2)}
                  className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium rounded border border-stone-200 transition"
                >
                  +2 Days (Day 2)
                </button>
                <button
                  type="button"
                  onClick={() => handleFollowUpPreset(5)}
                  className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium rounded border border-stone-200 transition"
                >
                  +5 Days (Day 5)
                </button>
                <button
                  type="button"
                  onClick={() => handleFollowUpPreset(10)}
                  className="py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium rounded border border-stone-200 transition"
                >
                  +10 Days (Day 10)
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="followUpDate"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Follow-Up Due Date
              </label>
              <input
                id="followUpDate"
                type="date"
                required
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label
                htmlFor="followUpType"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Channel
              </label>
              <select
                id="followUpType"
                value={followUpType}
                onChange={(e) =>
                  setFollowUpType(e.target.value as "call" | "whatsapp" | "quote_review")
                }
                className="w-full h-11 px-3 bg-white border border-stone-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              >
                <option value="call">Phone Call</option>
                <option value="whatsapp">WhatsApp Message</option>
                <option value="quote_review">Quote Review Meeting</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-[#b8860b] hover:bg-[#9a7209] text-white font-medium text-sm rounded-md transition shadow flex items-center justify-center gap-2"
            >
              {isPending ? "Scheduling..." : "Save Follow-Up Reminder"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
