import { SessionUser } from "@/lib/auth/types";
import { updateAdminLeadStatus } from "@/lib/db/leads";

export interface AdminQuotationItem {
  id: string;
  description: string;
  size: string;
  quantity: number;
  areaSqft: number;
  ratePerSqft: number;
  materialSpec: string;
  amount: number;
}

export type QuotationStatus = "draft" | "sent" | "approved" | "rejected" | "revised";

export interface AdminQuotation {
  id: string;
  quotationNumber: string;
  leadId?: string;
  customerName: string;
  phone: string;
  city: string;
  propertyType: string;
  status: QuotationStatus;
  version: number;
  validUntil: string;
  subtotal: number;
  labourCost: number;
  discount: number;
  gstRatePercent: number; // 0 or 18
  gstAmount: number;
  grandTotal: number;
  items: AdminQuotationItem[];
  notes: string;
  paymentTerms: string[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | null;
  approvedBy?: string | null;
}

// Initial in-memory store with confirmed sample data
const quotationsStore: AdminQuotation[] = [
  {
    id: "qt-001",
    quotationNumber: "QT-2026-001",
    leadId: "lead-001",
    customerName: "Karthik Subramanian",
    phone: "+91 98765 43210",
    city: "Chennai (Anna Nagar)",
    propertyType: "Apartment (3BHK)",
    status: "approved",
    version: 1,
    validUntil: "2026-12-14T00:00:00.000Z",
    subtotal: 2850000,
    labourCost: 450000,
    discount: 0,
    gstRatePercent: 0,
    gstAmount: 0,
    grandTotal: 3300000,
    items: [
      {
        id: "item-101",
        description: "Modular Kitchen: BWP Marine Ply (IS 710) with Acrylic Shutters",
        size: "12 ft x 9 ft (L-Shape)",
        quantity: 1,
        areaSqft: 115,
        ratePerSqft: 2200,
        materialSpec: "Century BWP Plywood, 1mm Acrylic, Blum Tandembox drawers",
        amount: 253000,
      },
      {
        id: "item-102",
        description: "Master Bedroom Floor-to-Ceiling Wardrobe with 2ft Top Loft",
        size: "8 ft x 9.5 ft",
        quantity: 1,
        areaSqft: 76,
        ratePerSqft: 1650,
        materialSpec: "BWP Grade Ply, High-gloss laminate, Soft-close hinges",
        amount: 125400,
      },
    ],
    notes:
      "1. Final quotation based on verified on-site measurements.\n2. Work commences within 7 business days following advance receipt.\n3. Regular WhatsApp progress photos shared at every milestone.",
    paymentTerms: [
      "50% Advance upon quotation confirmation & work order sign-off",
      "40% on material delivery at site & framework commencement",
      "10% on final inspection, deep cleaning, and project handover",
    ],
    createdAt: "2026-11-14T10:00:00.000Z",
    updatedAt: "2026-11-15T14:30:00.000Z",
    approvedAt: "2026-11-15T14:30:00.000Z",
    approvedBy: "Kavi (Proprietor)",
  },
  {
    id: "qt-002",
    quotationNumber: "QT-2026-002",
    leadId: "lead-002",
    customerName: "Priya Rajendran",
    phone: "+91 98765 43211",
    city: "Coimbatore (RS Puram)",
    propertyType: "House (Independent)",
    status: "approved",
    version: 1,
    validUntil: "2026-12-18T00:00:00.000Z",
    subtotal: 1420000,
    labourCost: 200000,
    discount: 0,
    gstRatePercent: 0,
    gstAmount: 0,
    grandTotal: 1620000,
    items: [
      {
        id: "item-201",
        description: "Modular Kitchen: Marine Grade Plywood & Soft-Close Drawers",
        size: "10 ft x 8 ft",
        quantity: 1,
        areaSqft: 90,
        ratePerSqft: 1850,
        materialSpec: "IS 710 Plywood, 1mm Anti-fingerprint matte mica, Hettich channels",
        amount: 166500,
      },
    ],
    notes: "Site visit and physical measurements recorded by senior designer.",
    paymentTerms: [
      "50% Advance upon confirmation",
      "40% on material delivery",
      "10% on final handover",
    ],
    createdAt: "2026-11-18T11:00:00.000Z",
    updatedAt: "2026-11-19T10:00:00.000Z",
    approvedAt: "2026-11-19T10:00:00.000Z",
    approvedBy: "Kavi (Proprietor)",
  },
  {
    id: "qt-004",
    quotationNumber: "QT-2026-004",
    leadId: "lead-004",
    customerName: "Dr. Kavitha Mohan",
    phone: "+91 98765 43213",
    city: "Trichy",
    propertyType: "Office / Clinic",
    status: "sent",
    version: 1,
    validUntil: "2026-12-20T00:00:00.000Z",
    subtotal: 1680000,
    labourCost: 300000,
    discount: 0,
    gstRatePercent: 0,
    gstAmount: 0,
    grandTotal: 1980000,
    items: [
      {
        id: "item-401",
        description: "Reception & Consultation Desk Woodwork with LED Louvers",
        size: "14 ft x 8 ft",
        quantity: 1,
        areaSqft: 112,
        ratePerSqft: 1600,
        materialSpec: "Commercial MR Ply + Royale Touche 1mm laminate",
        amount: 179200,
      },
    ],
    notes: "Clinic interior layout with acoustic ceiling partition.",
    paymentTerms: [
      "50% Advance upon confirmation",
      "40% on material delivery",
      "10% on final handover",
    ],
    createdAt: "2026-11-20T09:30:00.000Z",
    updatedAt: "2026-11-20T09:30:00.000Z",
  },
];

export function getAdminQuotationsList(): AdminQuotation[] {
  return [...quotationsStore].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getAdminQuotationById(id: string): AdminQuotation | undefined {
  return quotationsStore.find((q) => q.id === id || q.quotationNumber === id);
}

let quoteIdCounter = 500;
function getNextQuoteId(): string {
  quoteIdCounter++;
  return `qt-${quoteIdCounter}`;
}

export function saveAdminQuotation(
  quotation: Omit<AdminQuotation, "id" | "createdAt" | "updatedAt"> & { id?: string },
  _user: SessionUser
): AdminQuotation {
  const now = new Date().toISOString();

  // If existing, update in place
  if (quotation.id) {
    const idx = quotationsStore.findIndex((q) => q.id === quotation.id);
    if (idx !== -1) {
      const existing = quotationsStore[idx];
      const updated: AdminQuotation = {
        ...existing,
        ...quotation,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: now,
      };
      quotationsStore[idx] = updated;
      return updated;
    }
  }

  // Create new
  const newId = getNextQuoteId();
  const created: AdminQuotation = {
    ...quotation,
    id: newId,
    approvedBy: quotation.status === "approved" ? `${_user.name} (${_user.role})` : undefined,
    createdAt: now,
    updatedAt: now,
  };
  quotationsStore.unshift(created);
  return created;
}

export function createRevisionQuotation(
  quotationId: string,
  user: SessionUser
): AdminQuotation | undefined {
  const original = getAdminQuotationById(quotationId);
  if (!original) return undefined;

  const now = new Date().toISOString();
  const newVersion = original.version + 1;
  const newNumber = `${original.quotationNumber.split("-R")[0]}-R${newVersion}`;

  const revision: AdminQuotation = {
    ...original,
    id: getNextQuoteId(),
    quotationNumber: newNumber,
    version: newVersion,
    status: "draft",
    notes: `${original.notes}\n[Revised by ${user.name} on ${new Date().toLocaleDateString("en-IN")}]`,
    createdAt: now,
    updatedAt: now,
    approvedAt: null,
    approvedBy: null,
  };

  quotationsStore.unshift(revision);
  return revision;
}

export function updateQuotationStatus(
  quotationId: string,
  status: QuotationStatus,
  user: SessionUser
): AdminQuotation | undefined {
  const idx = quotationsStore.findIndex((q) => q.id === quotationId);
  if (idx === -1) return undefined;

  const now = new Date().toISOString();
  const quote = quotationsStore[idx];

  const updated: AdminQuotation = {
    ...quote,
    status,
    updatedAt: now,
    approvedAt: status === "approved" ? now : quote.approvedAt,
    approvedBy: status === "approved" ? `${user.name} (${user.role})` : quote.approvedBy,
  };

  quotationsStore[idx] = updated;

  // If approved and attached to a lead, update lead status to 'approved'
  if (status === "approved" && quote.leadId) {
    try {
      updateAdminLeadStatus(quote.leadId, "approved", null, `${user.name} (${user.role})`);
    } catch {
      // In case transition was already processed
    }
  }

  return updated;
}
