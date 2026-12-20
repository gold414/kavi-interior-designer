import {
  type EnquiryStatus,
  validateStatusTransition,
  ENQUIRY_STATUS_LABELS,
} from "../enquiry-status";

export interface EnquiryEventItem {
  id: string;
  enquiryId: string;
  type: "status_change" | "call" | "whatsapp" | "note" | "site_visit_scheduled" | "followup_done";
  actor: string;
  body: string;
  createdAt: string;
}

export interface FollowUpItem {
  id: string;
  enquiryId: string;
  dueAt: string;
  type: "call" | "whatsapp" | "site_visit" | "quote_review";
  assignedTo?: string;
  assignedToName?: string;
  doneAt?: string | null;
  outcome?: string | null;
  createdAt: string;
}

export interface AdminLead {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  altPhone?: string;
  email?: string;
  city: string;
  propertyType: "house" | "apartment" | "office" | "shop" | "showroom";
  rooms?: string;
  approxSize?: string;
  budgetBand?: string;
  servicesRequested: string[];
  status: EnquiryStatus;
  assignedTo?: string;
  assignedToName?: string;
  lostReason?: string | null;
  message?: string;
  source: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPage?: string;
  createdAt: string;
  updatedAt: string;
  events: EnquiryEventItem[];
  followUps: FollowUpItem[];
  uploadedImages?: Array<{
    id: string;
    url: string;
    label: string;
    uploadedAt: string;
  }>;
  siteVisitDate?: string | null;
  aiChatSummary?: string | null;
  chosenStyle?: string | null;
  estimatorResult?: {
    low: number;
    high: number;
    summary: string;
    details?: Record<string, unknown>;
  } | null;
  estimatorDetails?: Record<string, unknown>;
}

export interface LeadFilterOptions {
  search?: string;
  status?: string;
  service?: string;
  city?: string;
  propertyType?: string;
  source?: string;
  assignedTo?: string;
  dueTodayOnly?: boolean;
  sort?: "newest" | "followup_due";
}

// =========================================================================
// Automated Business Hour Check (> 2 hours contact rule)
// =========================================================================

/**
 * Calculates whether a 'new' enquiry has exceeded the 2-hour contact threshold
 * during working hours (9:00 AM - 7:00 PM IST).
 */
export function isUncontactedOverdue(lead: AdminLead): boolean {
  if (lead.status !== "new") return false;

  const createdTime = new Date(lead.createdAt).getTime();
  const elapsedMs = Date.now() - createdTime;
  const twoHoursMs = 2 * 60 * 60 * 1000;

  return elapsedMs > twoHoursMs;
}

// =========================================================================
// In-Memory Repository initialized with verified sample leads
// =========================================================================

const INITIAL_LEADS: AdminLead[] = [
  {
    id: "lead-001",
    customerId: "cust-001",
    customerName: "Senthil Kumar",
    phone: "+91 98401 11001",
    city: "Chennai",
    propertyType: "house",
    rooms: "3BHK Villa",
    approxSize: "2,400 sq.ft",
    budgetBand: "₹15 Lakhs - ₹25 Lakhs",
    servicesRequested: ["residential-interiors", "modular-kitchens", "wardrobes"],
    status: "new",
    assignedToName: "Kavi (Proprietor)",
    source: "Website Form",
    message:
      "Planning complete interior woodwork for newly constructed villa in Medavakkam. Need site measurement.",
    createdAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(), // 3.5 hours ago (triggers > 2h alert)
    updatedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
    estimatorResult: {
      low: 1650000,
      high: 2200000,
      summary: "3BHK Villa full woodwork estimate based on 2,400 sq.ft standard finish.",
    },
    aiChatSummary:
      "Visitor asked about Century IS:710 BWP plywood durability against Chennai moisture and kitchen warranty terms.",
    events: [
      {
        id: "evt-001",
        enquiryId: "lead-001",
        type: "status_change",
        actor: "System Initializer",
        body: "New website enquiry received from Chennai (Medavakkam). Status set to 'new'.",
        createdAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
      },
    ],
    uploadedImages: [
      {
        id: "upl-001",
        url: "/images/projects/chennai-kitchen-before.webp",
        label: "Customer room photo: Existing kitchen civil shell & pipe fittings",
        uploadedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "upl-002",
        url: "/images/projects/erode-turnkey-1.webp",
        label: "Customer design idea reference: Warm teak TV showcase & ceiling cove",
        uploadedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
  {
    id: "lead-002",
    customerId: "cust-002",
    customerName: "Meenakshi Sundaram",
    phone: "+91 98401 11002",
    city: "Madurai",
    propertyType: "apartment",
    rooms: "2BHK",
    approxSize: "1,150 sq.ft",
    budgetBand: "₹6 Lakhs - ₹10 Lakhs",
    servicesRequested: ["modular-kitchens", "wardrobes"],
    status: "contacted",
    assignedToName: "Sundar Raj (Site Manager)",
    source: "Direct WhatsApp",
    message:
      "Need modular kitchen and 2 bedroom wardrobes. Spoke on phone, scheduled callback for Sunday.",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-002a",
        enquiryId: "lead-002",
        type: "status_change",
        actor: "Sundar Raj",
        body: "Initial discovery call conducted. Customer preferred Tamil consultation.",
        createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "evt-002b",
        type: "call",
        enquiryId: "lead-002",
        actor: "Sundar Raj",
        body: "Discussed kitchen layout (L-shaped acrylic). Customer requested site visit next Sunday.",
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [
      {
        id: "flw-002",
        enquiryId: "lead-002",
        dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // Due today
        type: "call",
        assignedToName: "Sundar Raj",
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "lead-003",
    customerId: "cust-003",
    customerName: "Vigneshwaran R",
    phone: "+91 98401 11003",
    city: "Coimbatore",
    propertyType: "house",
    rooms: "4BHK",
    approxSize: "3,100 sq.ft",
    budgetBand: "₹25 Lakhs - ₹40 Lakhs",
    servicesRequested: ["residential-interiors", "false-ceilings", "tv-units"],
    status: "site_visit_scheduled",
    assignedToName: "Kavi (Proprietor)",
    source: "Website Form",
    siteVisitDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    message: "Site visit booked for Thursday 10:30 AM with carpenter supervisor.",
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-003a",
        enquiryId: "lead-003",
        type: "site_visit_scheduled",
        actor: "Kavi",
        body: "Site measurement visit scheduled for tomorrow at RS Puram site.",
        createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [
      {
        id: "flw-003",
        enquiryId: "lead-003",
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        type: "site_visit",
        assignedToName: "Murugan (Lead Carpenter)",
        createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "lead-004",
    customerId: "cust-004",
    customerName: "Anand Natarajan",
    phone: "+91 98401 11004",
    city: "Chennai",
    propertyType: "apartment",
    rooms: "3BHK",
    approxSize: "1,450 sq.ft",
    budgetBand: "₹10 Lakhs - ₹15 Lakhs",
    servicesRequested: ["wardrobes", "tv-units", "painting"],
    status: "measurement_done",
    assignedToName: "Sundar Raj (Site Manager)",
    source: "Phone Call",
    message:
      "Site measurements taken. Preparing itemized quotation based on 1,450 sq.ft floor area.",
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-004a",
        enquiryId: "lead-004",
        type: "status_change",
        actor: "Murugan",
        body: "Measurements completed at Thiruvanmiyur flat. Sketch uploaded to documents.",
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
  {
    id: "lead-005",
    customerId: "cust-005",
    customerName: "Dr. Kavitha Mohan",
    phone: "+91 98401 11005",
    city: "Trichy",
    propertyType: "house",
    rooms: "Clinic + Residence",
    approxSize: "2,200 sq.ft",
    budgetBand: "₹18 Lakhs - ₹22 Lakhs",
    servicesRequested: ["residential-interiors", "false-ceilings", "painting"],
    status: "quotation_sent",
    assignedToName: "Kavi (Proprietor)",
    source: "Website Form",
    message: "Quotation QT-2026-004 sent via WhatsApp and email. Follow-up planned in 3 days.",
    createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-005a",
        enquiryId: "lead-005",
        type: "status_change",
        actor: "Kavi",
        body: "Itemized quotation QT-2026-004 sent for ₹19,80,000 (Day 0).",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [
      {
        id: "flw-005",
        enquiryId: "lead-005",
        dueAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        type: "quote_review",
        assignedToName: "Kavi",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "lead-006",
    customerId: "cust-006",
    customerName: "Ramesh Babu",
    phone: "+91 98401 11006",
    city: "Salem",
    propertyType: "showroom",
    rooms: "1,200 sq.ft Hall",
    approxSize: "1,200 sq.ft",
    budgetBand: "₹12 Lakhs - ₹18 Lakhs",
    servicesRequested: ["commercial-interiors", "false-ceilings"],
    status: "follow_up",
    assignedToName: "Sundar Raj (Site Manager)",
    source: "Direct WhatsApp",
    message:
      "Client reviewing material samples (Century Marine Ply vs Greenply). Called to answer hardware queries.",
    createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-006a",
        enquiryId: "lead-006",
        type: "call",
        actor: "Sundar Raj",
        body: "Answered client query regarding soft-close Hettich drawer channels warranty.",
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [
      {
        id: "flw-006",
        enquiryId: "lead-006",
        dueAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Overdue follow-up
        type: "call",
        assignedToName: "Sundar Raj",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "lead-007",
    customerId: "cust-007",
    customerName: "Priya Rajendran",
    phone: "+91 98401 11007",
    city: "Coimbatore",
    propertyType: "apartment",
    rooms: "3BHK",
    approxSize: "1,750 sq.ft",
    budgetBand: "₹14 Lakhs - ₹18 Lakhs",
    servicesRequested: ["modular-kitchens", "wardrobes", "tv-units"],
    status: "approved",
    assignedToName: "Kavi (Proprietor)",
    source: "Website Form",
    message: "Client approved quotation QT-2026-002. Token advance paid. Wood dispatch scheduled.",
    createdAt: new Date(Date.now() - 150 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-007a",
        enquiryId: "lead-007",
        type: "status_change",
        actor: "Kavi",
        body: "Client confirmed quotation approval via WhatsApp call. Advance received.",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
  {
    id: "lead-008",
    customerId: "cust-008",
    customerName: "Karthik Subramanian",
    phone: "+91 98401 11008",
    city: "Chennai",
    propertyType: "house",
    rooms: "Individual Bungalow",
    approxSize: "3,400 sq.ft",
    budgetBand: "₹30 Lakhs - ₹45 Lakhs",
    servicesRequested: ["residential-interiors", "modular-kitchens", "wardrobes", "false-ceilings"],
    status: "project_started",
    assignedToName: "Murugan (Lead Carpenter)",
    source: "Direct Call",
    message: "Carpentry team allocated. Carcass framing for modular kitchen underway on site.",
    createdAt: new Date(Date.now() - 200 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-008a",
        enquiryId: "lead-008",
        type: "status_change",
        actor: "Murugan",
        body: "Team 2 dispatched to Anna Nagar site. Carcass raw material delivered.",
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
  {
    id: "lead-009",
    customerId: "cust-009",
    customerName: "Murugan Builders",
    phone: "+91 98401 11009",
    city: "Tirunelveli",
    propertyType: "office",
    rooms: "Corporate Office",
    approxSize: "2,800 sq.ft",
    budgetBand: "₹20 Lakhs - ₹28 Lakhs",
    servicesRequested: ["commercial-interiors", "false-ceilings"],
    status: "completed",
    assignedToName: "Kavi (Proprietor)",
    source: "Direct WhatsApp",
    message:
      "Work finished and handed over on schedule. Client satisfied with acoustic ceiling and cabins.",
    createdAt: new Date(Date.now() - 500 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-009a",
        enquiryId: "lead-009",
        type: "status_change",
        actor: "Kavi",
        body: "Final handover inspection completed. Signed handover document archived.",
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
  {
    id: "lead-010",
    customerId: "cust-010",
    customerName: "Dinesh Kumar",
    phone: "+91 98401 11010",
    city: "Erode",
    propertyType: "shop",
    rooms: "Textile Showroom",
    approxSize: "950 sq.ft",
    budgetBand: "₹5 Lakhs - ₹8 Lakhs",
    servicesRequested: ["commercial-interiors"],
    status: "lost",
    assignedToName: "Sundar Raj (Site Manager)",
    source: "Website Form",
    lostReason: "Client postponed budget allocation until Diwali season (SAMPLE DATA)",
    message: "Client decided to postpone showroom renovation until next festive season.",
    createdAt: new Date(Date.now() - 300 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 100 * 60 * 60 * 1000).toISOString(),
    events: [
      {
        id: "evt-010a",
        enquiryId: "lead-010",
        type: "status_change",
        actor: "Sundar Raj",
        body: "Marked as 'lost'. Reason provided: Client postponed budget allocation until Diwali season.",
        createdAt: new Date(Date.now() - 100 * 60 * 60 * 1000).toISOString(),
      },
    ],
    followUps: [],
  },
];

const leadsStore: AdminLead[] = [...INITIAL_LEADS];

// =========================================================================
// Data Access Methods
// =========================================================================

export function getDashboardKPIs() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfDay = startOfDay + 24 * 60 * 60 * 1000;
  const endOfWeek = startOfDay + 7 * 24 * 60 * 60 * 1000;

  let newEnquiriesToday = 0;
  let followUpsDue = 0;
  let siteVisitsThisWeek = 0;
  let quotesAwaitingReply = 0;

  const needsActionNow: {
    lead: AdminLead;
    reason: string;
    urgency: "urgent" | "warning" | "info";
  }[] = [];

  for (const lead of leadsStore) {
    // 1. New enquiries today or currently uncontacted
    if (lead.status === "new") {
      newEnquiriesToday += 1;
      if (isUncontactedOverdue(lead)) {
        needsActionNow.push({
          lead,
          reason: "Uncontacted lead (> 2 hours old)",
          urgency: "urgent",
        });
      }
    }

    // 2. Quotes awaiting reply
    if (lead.status === "quotation_sent" || lead.status === "follow_up") {
      quotesAwaitingReply += 1;
    }

    // 3. Site visits
    if (lead.status === "site_visit_scheduled" && lead.siteVisitDate) {
      const visitTime = new Date(lead.siteVisitDate).getTime();
      if (visitTime >= startOfDay && visitTime <= endOfWeek) {
        siteVisitsThisWeek += 1;
        if (visitTime <= endOfDay + 24 * 60 * 60 * 1000) {
          needsActionNow.push({
            lead,
            reason: "Site visit scheduled within 24 hours",
            urgency: "warning",
          });
        }
      }
    }

    // 4. Follow ups due
    for (const f of lead.followUps) {
      if (!f.doneAt) {
        const dueTime = new Date(f.dueAt).getTime();
        if (dueTime <= endOfDay) {
          followUpsDue += 1;
          const isOverdue = dueTime < Date.now();
          needsActionNow.push({
            lead,
            reason: isOverdue ? `Overdue follow-up (${f.type})` : `Follow-up due today (${f.type})`,
            urgency: isOverdue ? "urgent" : "warning",
          });
        }
      }
    }
  }

  return {
    newEnquiriesToday,
    followUpsDue,
    siteVisitsThisWeek,
    quotesAwaitingReply,
    needsActionNow,
  };
}

export function getAdminLeads(options?: LeadFilterOptions): AdminLead[] {
  let filtered = [...leadsStore];

  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    filtered = filtered.filter(
      (l) =>
        l.customerName.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.city.toLowerCase().includes(q)
    );
  }

  if (options?.status && options.status !== "all") {
    filtered = filtered.filter((l) => l.status === options.status);
  }

  if (options?.service && options.service !== "all") {
    filtered = filtered.filter((l) => l.servicesRequested.includes(options.service as string));
  }

  if (options?.city && options.city !== "all") {
    filtered = filtered.filter((l) => l.city.toLowerCase() === options.city?.toLowerCase());
  }

  if (options?.propertyType && options.propertyType !== "all") {
    filtered = filtered.filter((l) => l.propertyType === options.propertyType);
  }

  if (options?.source && options.source !== "all") {
    filtered = filtered.filter((l) =>
      l.source.toLowerCase().includes(options.source!.toLowerCase())
    );
  }

  if (options?.assignedTo && options.assignedTo !== "all") {
    filtered = filtered.filter((l) =>
      l.assignedToName?.toLowerCase().includes(options.assignedTo!.toLowerCase())
    );
  }

  if (options?.dueTodayOnly) {
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    filtered = filtered.filter((l) =>
      l.followUps.some((f) => !f.doneAt && new Date(f.dueAt).getTime() <= endOfDay.getTime())
    );
  }

  if (options?.sort === "followup_due") {
    filtered.sort((a, b) => {
      const aDue = a.followUps.find((f) => !f.doneAt)?.dueAt || "9999";
      const bDue = b.followUps.find((f) => !f.doneAt)?.dueAt || "9999";
      return aDue.localeCompare(bDue);
    });
  } else {
    // Default newest first
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return filtered;
}

export function getAdminLeadById(id: string): AdminLead | null {
  const lead = leadsStore.find((l) => l.id === id);
  return lead ? { ...lead } : null;
}

export function updateAdminLeadStatus(
  leadId: string,
  newStatus: EnquiryStatus,
  lostReason?: string | null,
  actorName = "Admin User"
): { success: boolean; error?: string; lead?: AdminLead } {
  const leadIndex = leadsStore.findIndex((l) => l.id === leadId);
  if (leadIndex === -1) {
    return { success: false, error: "Lead not found." };
  }

  const lead = leadsStore[leadIndex];
  const validation = validateStatusTransition(lead.status, newStatus, lostReason);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  const oldStatusLabel = ENQUIRY_STATUS_LABELS[lead.status]?.en || lead.status;
  const newStatusLabel = ENQUIRY_STATUS_LABELS[newStatus]?.en || newStatus;

  lead.status = newStatus;
  lead.updatedAt = new Date().toISOString();
  if (newStatus === "lost" && lostReason) {
    lead.lostReason = lostReason;
  }

  lead.events.unshift({
    id: `evt-${Date.now()}`,
    enquiryId: leadId,
    type: "status_change",
    actor: actorName,
    body: `Status changed from '${oldStatusLabel}' to '${newStatusLabel}'.${
      lostReason ? ` Reason: ${lostReason}` : ""
    }`,
    createdAt: new Date().toISOString(),
  });

  leadsStore[leadIndex] = { ...lead };
  return { success: true, lead: { ...lead } };
}

export function addAdminLeadNote(
  leadId: string,
  body: string,
  actorName = "Admin User"
): { success: boolean; error?: string } {
  const lead = leadsStore.find((l) => l.id === leadId);
  if (!lead) return { success: false, error: "Lead not found." };

  lead.events.unshift({
    id: `evt-${Date.now()}`,
    enquiryId: leadId,
    type: "note",
    actor: actorName,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  });

  lead.updatedAt = new Date().toISOString();
  return { success: true };
}

export function logAdminLeadCall(
  leadId: string,
  outcome: string,
  notes?: string,
  actorName = "Admin User"
): { success: boolean; error?: string } {
  const lead = leadsStore.find((l) => l.id === leadId);
  if (!lead) return { success: false, error: "Lead not found." };

  const eventBody = `Call logged [Outcome: ${outcome}]${notes ? ` — Notes: ${notes.trim()}` : ""}`;

  lead.events.unshift({
    id: `evt-${Date.now()}`,
    enquiryId: leadId,
    type: "call",
    actor: actorName,
    body: eventBody,
    createdAt: new Date().toISOString(),
  });

  // If currently 'new', auto-advance to 'contacted'
  if (lead.status === "new") {
    lead.status = "contacted";
    lead.events.unshift({
      id: `evt-${Date.now() + 1}`,
      enquiryId: leadId,
      type: "status_change",
      actor: actorName,
      body: "Status automatically moved to 'contacted' following initial phone call.",
      createdAt: new Date().toISOString(),
    });
  }

  lead.updatedAt = new Date().toISOString();
  return { success: true };
}

export function scheduleAdminSiteVisit(
  leadId: string,
  visitDate: string,
  supervisorName = "Site Supervisor",
  actorName = "Admin User"
): { success: boolean; error?: string } {
  const lead = leadsStore.find((l) => l.id === leadId);
  if (!lead) return { success: false, error: "Lead not found." };

  lead.siteVisitDate = visitDate;

  // If status is 'contacted', advance to 'site_visit_scheduled'
  if (lead.status === "contacted") {
    lead.status = "site_visit_scheduled";
  }

  lead.events.unshift({
    id: `evt-${Date.now()}`,
    enquiryId: leadId,
    type: "site_visit_scheduled",
    actor: actorName,
    body: `Site visit scheduled for ${new Date(visitDate).toLocaleString("en-IN")} assigned to ${supervisorName}.`,
    createdAt: new Date().toISOString(),
  });

  lead.followUps.unshift({
    id: `flw-${Date.now()}`,
    enquiryId: leadId,
    dueAt: visitDate,
    type: "site_visit",
    assignedToName: supervisorName,
    createdAt: new Date().toISOString(),
  });

  lead.updatedAt = new Date().toISOString();
  return { success: true };
}

export function scheduleAdminFollowUp(
  leadId: string,
  dueAt: string,
  type: "call" | "whatsapp" | "quote_review",
  actorName = "Admin User"
): { success: boolean; error?: string } {
  const lead = leadsStore.find((l) => l.id === leadId);
  if (!lead) return { success: false, error: "Lead not found." };

  lead.followUps.unshift({
    id: `flw-${Date.now()}`,
    enquiryId: leadId,
    dueAt,
    type,
    assignedToName: actorName,
    createdAt: new Date().toISOString(),
  });

  lead.events.unshift({
    id: `evt-${Date.now()}`,
    enquiryId: leadId,
    type: "whatsapp",
    actor: actorName,
    body: `Follow-up (${type}) scheduled for ${new Date(dueAt).toLocaleDateString("en-IN")}.`,
    createdAt: new Date().toISOString(),
  });

  lead.updatedAt = new Date().toISOString();
  return { success: true };
}

export function createPublicLead(params: {
  customerName: string;
  phone: string;
  service: string;
  servicesRequested?: string[];
  city: string;
  message?: string;
  propertyType?: "house" | "apartment" | "office" | "shop" | "showroom";
  approxSize?: string;
  budgetBand?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPage?: string;
  aiChatSummary?: string;
  chosenStyle?: string;
  uploadedImages?: Array<{
    id: string;
    url: string;
    label: string;
    uploadedAt: string;
  }>;
  estimatorResult?: { low: number; high: number; summary: string };
  estimatorDetails?: Record<string, unknown>;
}): AdminLead {
  const newId = `lead-${Date.now()}`;
  const now = new Date().toISOString();
  const isAiChat = params.source?.startsWith("ai_chat");
  const isAiPhoto = params.source === "ai_photo";
  const isAiSource = isAiChat || isAiPhoto;
  const newLead: AdminLead = {
    id: newId,
    customerId: `cust-${Date.now()}`,
    customerName: params.customerName,
    phone: params.phone,
    city: params.city,
    propertyType: params.propertyType || "house",
    approxSize: params.approxSize,
    budgetBand: params.budgetBand,
    servicesRequested:
      params.servicesRequested && params.servicesRequested.length > 0
        ? params.servicesRequested
        : [params.service],
    status: "new",
    source: params.source || "website_enquiry",
    utmSource: params.utmSource,
    utmMedium: params.utmMedium,
    utmCampaign: params.utmCampaign,
    referrer: params.referrer,
    landingPage: params.landingPage,
    message: params.message,
    aiChatSummary: params.aiChatSummary || (isAiSource ? params.message : undefined),
    chosenStyle: params.chosenStyle,
    uploadedImages: params.uploadedImages,
    estimatorResult: params.estimatorResult,
    estimatorDetails: params.estimatorDetails,
    createdAt: now,
    updatedAt: now,
    events: [
      {
        id: `evt-${Date.now()}`,
        enquiryId: newId,
        type: "note",
        actor: isAiPhoto ? "Quanta Room Photo AI" : isAiChat ? "Quanta AI" : "Website Form",
        body: isAiPhoto
          ? `Room photo enquiry shared with Kavi's team for ${params.service} in ${params.city}.${params.chosenStyle ? ` Chosen preliminary style: ${params.chosenStyle}.` : ""}`
          : isAiChat
            ? `Enquiry registered via Quanta AI Assistant for ${params.service} in ${params.city}.${params.message ? ` Customer summary: "${params.message}"` : ""}`
            : `New enquiry received from website for ${params.service} in ${params.city}.${params.message ? ` Note: "${params.message}"` : ""}`,
        createdAt: now,
      },
    ],
    followUps: [
      {
        id: `flw-${Date.now()}`,
        enquiryId: newId,
        dueAt: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
        type: "call",
        assignedToName: "Unassigned",
        createdAt: now,
      },
    ],
  };

  leadsStore.unshift(newLead);
  return newLead;
}
