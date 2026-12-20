"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { AdminQuotation, AdminQuotationItem, QuotationStatus } from "@/lib/db/admin-quotations";
import {
  saveQuotationAction,
  updateQuotationStatusAction,
  createQuotationRevisionAction,
} from "@/app/actions/admin-quotations";

interface QuotationBuilderProps {
  quoteNumber?: string;
  initialQuotation?: AdminQuotation;
  initialLeadId?: string;
  initialCustomerName?: string;
  initialPhone?: string;
  initialCity?: string;
  initialPropertyType?: string;
  initialItems?: AdminQuotationItem[];
}

export function QuotationBuilder({
  quoteNumber = "QT-2026-1001",
  initialQuotation,
  initialLeadId,
  initialCustomerName = "",
  initialPhone = "",
  initialCity = "",
  initialPropertyType = "Apartment (3BHK)",
  initialItems,
}: QuotationBuilderProps) {
  const [quotationId, setQuotationId] = useState<string | undefined>(initialQuotation?.id);
  const [currentQuoteNumber, setCurrentQuoteNumber] = useState<string>(
    initialQuotation?.quotationNumber || quoteNumber
  );
  const [status, setStatus] = useState<QuotationStatus>(initialQuotation?.status || "draft");
  const version = initialQuotation?.version || 1;
  const [customerName, setCustomerName] = useState(
    initialQuotation?.customerName || initialCustomerName || "Karthik Subramanian"
  );
  const [phone, setPhone] = useState(initialQuotation?.phone || initialPhone || "+91 98765 43210");
  const [city, setCity] = useState(initialQuotation?.city || initialCity || "Chennai (Anna Nagar)");
  const [propertyType, setPropertyType] = useState(
    initialQuotation?.propertyType || initialPropertyType || "Apartment (3BHK)"
  );
  const [validUntil, setValidUntil] = useState(
    () => initialQuotation?.validUntil?.slice(0, 10) || "2026-12-31"
  );

  const defaultSampleItems: AdminQuotationItem[] = [
    {
      id: "item-1",
      description: "Modular Kitchen: Base & Wall Cabinets (IS 710 BWP Plywood)",
      size: "10 ft x 8 ft (L-Shape)",
      quantity: 1,
      areaSqft: 140,
      ratePerSqft: 1650,
      materialSpec: "BWP Marine Ply, 1mm Scratch-resistant Laminate, SS304 Soft-close hardware",
      amount: 231000,
    },
    {
      id: "item-2",
      description: "Master Bedroom Floor-to-Ceiling Wardrobe & 2ft Top Loft",
      size: "7 ft x 9.5 ft",
      quantity: 1,
      areaSqft: 66.5,
      ratePerSqft: 1450,
      materialSpec: "BWR Grade Plywood, High-gloss acrylic shutters, Hettich concealed hinges",
      amount: 96425,
    },
    {
      id: "item-3",
      description: "Gypsum False Ceiling with Concealed Indirect LED Cove",
      size: "16 ft x 14 ft (Living Room)",
      quantity: 1,
      areaSqft: 224,
      ratePerSqft: 140,
      materialSpec: "Saint-Gobain Gyproc Gypsum boards, G.I. framing, LED strip lighting provision",
      amount: 31360,
    },
  ];

  const [items, setItems] = useState<AdminQuotationItem[]>(
    initialQuotation?.items && initialQuotation.items.length > 0
      ? initialQuotation.items
      : initialItems && initialItems.length > 0
        ? initialItems
        : defaultSampleItems
  );

  const [labourFittingCost, setLabourFittingCost] = useState<number>(
    initialQuotation?.labourCost ?? 35000
  );
  const [discount, setDiscount] = useState<number>(initialQuotation?.discount ?? 0);
  const [gstRatePercent, setGstRatePercent] = useState<number>(
    initialQuotation?.gstRatePercent ?? 0
  );

  const [notes, setNotes] = useState<string>(
    initialQuotation?.notes ||
      "1. Final quotation based strictly on verified on-site measurements.\n2. Work commences within 7 business days following advance receipt.\n3. Regular progress photos shared via WhatsApp at each milestone.\n4. Any civil or plumbing alterations outside this scope will be billed on actuals."
  );

  const [paymentTerms] = useState<string[]>(
    initialQuotation?.paymentTerms || [
      "50% Advance upon quotation confirmation & work order sign-off",
      "40% on material delivery at site & framework commencement",
      "10% on final inspection, deep cleaning, and project handover",
    ]
  );

  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}`,
        description: "New Woodwork / Interior Item",
        size: "10 ft x 8 ft",
        quantity: 1,
        areaSqft: 80,
        ratePerSqft: 1200,
        materialSpec: "Commercial Plywood + 0.8mm Laminate",
        amount: 96000,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof AdminQuotationItem, value: string | number) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === "quantity" || field === "areaSqft" || field === "ratePerSqft") {
            const qty = field === "quantity" ? Number(value) : item.quantity;
            const area = field === "areaSqft" ? Number(value) : item.areaSqft;
            const rate = field === "ratePerSqft" ? Number(value) : item.ratePerSqft;
            updated.amount = Math.round(qty * area * rate);
          }
          return updated;
        }
        return item;
      })
    );
  };

  const subtotal = items.reduce((acc, item) => acc + item.amount, 0);
  const taxableBase = Math.max(0, subtotal + labourFittingCost - discount);
  const gstAmount = Math.round(taxableBase * (gstRatePercent / 100));
  const grandTotal = taxableBase + gstAmount;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleSaveQuotation = () => {
    const formData = new FormData();
    if (quotationId) formData.append("id", quotationId);
    formData.append("quotationNumber", currentQuoteNumber);
    if (initialLeadId) formData.append("leadId", initialLeadId);
    formData.append("customerName", customerName);
    formData.append("phone", phone);
    formData.append("city", city);
    formData.append("propertyType", propertyType);
    formData.append("status", status);
    formData.append("version", version.toString());
    formData.append("validUntil", new Date(validUntil).toISOString());
    formData.append("subtotal", subtotal.toString());
    formData.append("labourCost", labourFittingCost.toString());
    formData.append("discount", discount.toString());
    formData.append("gstRatePercent", gstRatePercent.toString());
    formData.append("gstAmount", gstAmount.toString());
    formData.append("grandTotal", grandTotal.toString());
    formData.append("notes", notes);
    formData.append("itemsJson", JSON.stringify(items));
    formData.append("paymentTermsJson", JSON.stringify(paymentTerms));

    startTransition(async () => {
      const res = await saveQuotationAction(formData);
      if (res.success && res.quotation) {
        setQuotationId(res.quotation.id);
        setCurrentQuoteNumber(res.quotation.quotationNumber);
        showToast("Quotation saved successfully!");
      } else {
        alert("Failed to save quotation");
      }
    });
  };

  const handleStatusChange = (newStatus: QuotationStatus) => {
    if (!quotationId) {
      setStatus(newStatus);
      return;
    }

    const formData = new FormData();
    formData.append("quotationId", quotationId);
    formData.append("status", newStatus);

    startTransition(async () => {
      const res = await updateQuotationStatusAction(formData);
      if (res.success && res.quotation) {
        setStatus(res.quotation.status);
        showToast(`Quotation status updated to ${newStatus.toUpperCase()}`);
      }
    });
  };

  const handleCreateRevision = () => {
    if (!quotationId) {
      alert("Please save the quotation before creating a revision.");
      return;
    }

    const formData = new FormData();
    formData.append("quotationId", quotationId);

    startTransition(async () => {
      await createQuotationRevisionAction(formData);
    });
  };

  // Pre-formatted WhatsApp text
  const whatsappQuoteText = `*KAVI INTERIOR DESIGNER — OFFICIAL QUOTATION*\nQuotation No: ${currentQuoteNumber} (Rev ${version})\nCustomer: ${customerName}\nLocation: ${city}\nProperty: ${propertyType}\n\n*SCOPE & BREAKDOWN:*\n${items
    .map(
      (it, i) =>
        `${i + 1}. *${it.description}*\n   - Size: ${it.size} (${it.areaSqft} sq.ft.)\n   - Material: ${it.materialSpec}\n   - Rate: ₹${it.ratePerSqft.toLocaleString("en-IN")}/sq.ft. | Total: ${formatINR(
          it.amount
        )}`
    )
    .join(
      "\n\n"
    )}\n\n*Carpentry & Materials Subtotal:* ${formatINR(subtotal)}\n*Labour & Installation:* ${formatINR(
    labourFittingCost
  )}${discount > 0 ? `\n*Special Discount:* -${formatINR(discount)}` : ""}${
    gstRatePercent > 0 ? `\n*GST (${gstRatePercent}%):* ${formatINR(gstAmount)}` : ""
  }\n*Grand Total:* *${formatINR(
    grandTotal
  )}*\n\n*Payment Terms:*\n${paymentTerms.map((t) => `• ${t}`).join("\n")}\n\n_Valid until ${new Date(
    validUntil
  ).toLocaleDateString("en-IN")}. Handcrafted with 30 years of Tamil Nadu interior craftsmanship._`;

  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const targetWaNumber = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
  const whatsappUrl = `https://wa.me/${targetWaNumber}?text=${encodeURIComponent(whatsappQuoteText)}`;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1c1917] text-white px-5 py-3 rounded-lg shadow-xl border border-amber-500/30 flex items-center gap-3 animate-fade-in text-sm font-medium">
          <span className="text-amber-400">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin/quotations" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Quotations List
            </Link>
            <span className="text-stone-300">•</span>
            <span className="text-xs font-mono font-bold text-[#5c3d2e]">{currentQuoteNumber}</span>
            <span className="text-xs font-mono text-stone-500">v{version}</span>
            <span
              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                status === "approved"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : status === "sent"
                    ? "bg-blue-100 text-blue-800 border border-blue-300"
                    : "bg-amber-100 text-amber-800 border border-amber-300"
              }`}
            >
              {status}
            </span>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">
            {initialQuotation
              ? `Quotation ${currentQuoteNumber}`
              : "New Itemized Quotation Builder"}
          </h1>
          <p className="text-xs text-stone-500">
            Real client workflow: On-site physical measurements &times; per-sq-ft rate &times;
            material &amp; labour breakdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveQuotation}
            disabled={isPending}
            className="px-4 py-2 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition shadow-xs disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Quotation"}
          </button>

          {quotationId && (
            <button
              type="button"
              onClick={handleCreateRevision}
              disabled={isPending}
              className="px-3 py-2 bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-bold rounded-lg transition shadow-xs"
            >
              + Create Revision (Rev {version + 1})
            </button>
          )}

          {status !== "approved" && (
            <button
              type="button"
              onClick={() => handleStatusChange("approved")}
              disabled={isPending}
              className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition shadow-xs"
            >
              ✓ Mark Approved
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPrintPreview(!showPrintPreview)}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-lg transition shadow-xs"
          >
            {showPrintPreview ? "Edit Quotation Form" : "Printable Sealed Quote"}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleStatusChange("sent")}
            className="px-4 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold rounded-lg transition shadow-xs inline-flex items-center gap-1.5"
          >
            <span>💬</span>
            <span>Send to Client WhatsApp</span>
          </a>
        </div>
      </div>

      {showPrintPreview ? (
        /* PRINTABLE OFFICIAL SEALED QUOTATION DOCUMENT */
        <div className="bg-white border-2 border-stone-800 rounded-xl p-8 sm:p-12 shadow-lg max-w-4xl mx-auto space-y-8 font-sans print:m-0 print:border-none print:shadow-none">
          {/* Print controls bar */}
          <div className="flex items-center justify-between bg-stone-100 p-3 rounded-lg border border-stone-200 print:hidden">
            <span className="text-xs text-stone-600 font-medium">
              📄 Official sealed quotation ready for client signing or PDF export.
            </span>
            <button
              onClick={() => window.print()}
              className="px-4 py-1.5 bg-[#5c3d2e] text-white text-xs font-bold rounded shadow hover:bg-[#4a3124]"
            >
              Print / Save as PDF
            </button>
          </div>

          {/* Letterhead Header */}
          <div className="flex items-start justify-between border-b-2 border-stone-900 pb-6">
            <div>
              <span className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 block tracking-tight">
                KAVI INTERIOR DESIGNER
              </span>
              <span className="text-xs font-bold text-[#5c3d2e] block mt-0.5 tracking-wide uppercase">
                30 Years of Interior Craftsmanship • Tamil Nadu &amp; Other States
              </span>
              <span className="text-xs text-stone-600 block mt-1">
                Phone: {siteConfig.contact.phoneDisplay} • WhatsApp:{" "}
                {siteConfig.contact.whatsappDisplay}
              </span>
              <span className="text-xs text-stone-500 block">
                Residential &amp; Commercial Interiors • Modular Kitchens • Wardrobes • False
                Ceilings
              </span>
            </div>
            <div className="text-right">
              <span className="font-mono text-base font-bold text-stone-900 block">
                {currentQuoteNumber}
              </span>
              <span className="text-xs font-mono text-stone-500 block">Revision: v{version}</span>
              <span className="text-xs text-stone-500 block">
                Date: {new Date().toLocaleDateString("en-IN")}
              </span>
              <span className="text-xs text-stone-500 block">
                Valid Until: {new Date(validUntil).toLocaleDateString("en-IN")}
              </span>
              <span className="inline-block mt-2 px-2.5 py-0.5 text-[10px] font-bold uppercase bg-stone-100 text-stone-800 border border-stone-300 rounded">
                Official Sealed Quotation
              </span>
            </div>
          </div>

          {/* Customer / Site Info */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-stone-50 p-4 rounded-lg border border-stone-200">
            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-bold">
                Client / Recipient
              </span>
              <span className="font-bold text-stone-900 text-sm">{customerName}</span>
              <span className="text-stone-600 block mt-0.5">{phone}</span>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-bold">
                Project Location
              </span>
              <span className="font-bold text-stone-900 text-sm">{city}</span>
              <span className="text-stone-600 block mt-0.5">{propertyType}</span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-stone-900 text-stone-900 font-bold bg-stone-50/50">
                  <th className="py-2.5 pr-2">#</th>
                  <th className="py-2.5 px-2">Description &amp; Specifications</th>
                  <th className="py-2.5 px-2">Dimensions</th>
                  <th className="py-2.5 px-2 text-right">Area (sq.ft.)</th>
                  <th className="py-2.5 px-2 text-right">Rate / sq.ft.</th>
                  <th className="py-2.5 pl-2 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {items.map((item, index) => (
                  <tr key={item.id} className="align-top">
                    <td className="py-3 pr-2 font-mono text-stone-500">{index + 1}</td>
                    <td className="py-3 px-2">
                      <div className="font-bold text-stone-900">{item.description}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{item.materialSpec}</div>
                    </td>
                    <td className="py-3 px-2 text-stone-700 whitespace-nowrap">{item.size}</td>
                    <td className="py-3 px-2 text-right font-mono">{item.areaSqft}</td>
                    <td className="py-3 px-2 text-right font-mono">
                      ₹{item.ratePerSqft.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 pl-2 text-right font-mono font-bold text-stone-900">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Breakdown */}
          <div className="border-t-2 border-stone-900 pt-4 flex justify-end">
            <div className="w-80 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Carpentry &amp; Materials Subtotal:</span>
                <span className="font-mono font-semibold">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Labour, Fitting &amp; Installation:</span>
                <span className="font-mono font-semibold">{formatINR(labourFittingCost)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Special Consideration Discount:</span>
                  <span className="font-mono">- {formatINR(discount)}</span>
                </div>
              )}
              {gstRatePercent > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>GST ({gstRatePercent}% Works Contract):</span>
                  <span className="font-mono font-semibold">{formatINR(gstAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-stone-900 pt-2 text-sm font-bold text-stone-900">
                <span>Grand Total (All-Inclusive):</span>
                <span className="font-mono text-base text-[#5c3d2e]">{formatINR(grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Payment Terms & Seal Watermark */}
          <div className="pt-6 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-8 items-end">
            <div className="text-xs space-y-2 text-stone-600">
              <span className="font-bold text-stone-900 block text-[11px] uppercase tracking-wider">
                Agreed Payment Milestones:
              </span>
              <ul className="space-y-1 text-[11px] text-stone-600 list-disc list-inside">
                {paymentTerms.map((term, i) => (
                  <li key={i}>{term}</li>
                ))}
              </ul>

              <div className="pt-2">
                <span className="font-bold text-stone-900 block text-[11px] uppercase tracking-wider">
                  Terms &amp; Conditions:
                </span>
                <p className="text-[10px] whitespace-pre-line text-stone-500 mt-1">{notes}</p>
              </div>
            </div>

            {/* PHYSICAL SEAL STAMP & SIGNATURE */}
            <div className="text-right space-y-6">
              <div className="inline-block border-2 border-red-800 text-red-900 px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider -rotate-2 opacity-95 bg-red-50/40 shadow-xs">
                <div className="text-[10px] text-red-700">★ VERIFIED SITE MEASUREMENTS ★</div>
                <div className="text-sm font-serif font-black tracking-widest my-0.5">
                  KAVI INTERIOR DESIGNER
                </div>
                <div className="text-[9px] text-red-700 tracking-wider">
                  SEALED OFFICIAL DOCUMENT
                </div>
              </div>

              <div className="flex justify-end gap-8 pt-4">
                <div className="border-t border-stone-400 pt-2 inline-block text-center w-40">
                  <span className="text-xs font-bold text-stone-900 block">
                    Customer Acceptance
                  </span>
                  <span className="text-[10px] text-stone-500">Signature &amp; Date</span>
                </div>

                <div className="border-t border-stone-400 pt-2 inline-block text-center w-40">
                  <span className="text-xs font-bold text-stone-900 block">Kavi (Proprietor)</span>
                  <span className="text-[10px] text-stone-500">Authorized Signatory</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* QUOTATION BUILDER INPUT FORM */
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-6 shadow-sm space-y-6">
          {/* Customer & Site Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Site City / District
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Property Type
              </label>
              <input
                type="text"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Valid Until Date
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>
          </div>

          {/* Line Items Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                Measurement &amp; Cost Line Items
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-bold text-[#5c3d2e] hover:text-[#4a3124] flex items-center gap-1"
              >
                <span>+</span>
                <span>Add Item Line</span>
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#5c3d2e]">
                      Line #{index + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-red-600 hover:text-red-800 font-bold"
                      >
                        Delete Line
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border rounded bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                        Dimensions (L x H)
                      </label>
                      <input
                        type="text"
                        value={item.size}
                        onChange={(e) => updateItem(item.id, "size", e.target.value)}
                        placeholder="e.g. 10 ft x 8 ft"
                        className="w-full px-2.5 py-1.5 text-xs border rounded bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                        Area (sq.ft)
                      </label>
                      <input
                        type="number"
                        value={item.areaSqft}
                        onChange={(e) =>
                          updateItem(item.id, "areaSqft", parseFloat(e.target.value) || 0)
                        }
                        className="w-full px-2.5 py-1.5 text-xs border rounded bg-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                        Rate / sq.ft (₹)
                      </label>
                      <input
                        type="number"
                        value={item.ratePerSqft}
                        onChange={(e) =>
                          updateItem(item.id, "ratePerSqft", parseFloat(e.target.value) || 0)
                        }
                        className="w-full px-2.5 py-1.5 text-xs border rounded bg-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                        Line Amount (₹)
                      </label>
                      <div className="w-full px-2.5 py-1.5 text-xs font-mono font-bold text-stone-900 bg-stone-100 border rounded flex items-center justify-end">
                        ₹{item.amount.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 uppercase mb-1">
                      Material Specification &amp; Brand
                    </label>
                    <input
                      type="text"
                      value={item.materialSpec}
                      onChange={(e) => updateItem(item.id, "materialSpec", e.target.value)}
                      placeholder="e.g. Century BWP Marine Ply, 1mm Acrylic Shutters, Hafele soft-close"
                      className="w-full px-2.5 py-1.5 text-xs border rounded bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Adjustments: Labour, Discount, GST */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-stone-200">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Labour, Fitting &amp; Hardware (₹)
              </label>
              <input
                type="number"
                value={labourFittingCost}
                onChange={(e) => setLabourFittingCost(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Discount / Goodwill (₹)
              </label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg font-mono focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                GST Tax Status
              </label>
              <select
                value={gstRatePercent}
                onChange={(e) => setGstRatePercent(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:ring-2 focus:ring-[#5c3d2e]"
              >
                <option value={0}>0% — Composition / Unregistered</option>
                <option value={18}>18% — Works Contract (GST Invoice)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
              Terms &amp; Conditions Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#5c3d2e]"
            />
          </div>

          {/* Totals Summary */}
          <div className="bg-[#fdfaf6] p-4 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <div>
                Subtotal: <strong>{formatINR(subtotal)}</strong>
              </div>
              <div>
                Labour &amp; Fitting: <strong>{formatINR(labourFittingCost)}</strong>
              </div>
              {gstRatePercent > 0 && (
                <div>
                  GST ({gstRatePercent}%): <strong>{formatINR(gstAmount)}</strong>
                </div>
              )}
            </div>

            <div className="text-right">
              <span className="text-xs text-stone-500 block">Total Agreed Work Order:</span>
              <span className="text-2xl font-serif font-bold text-[#5c3d2e]">
                {formatINR(grandTotal)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleSaveQuotation}
              disabled={isPending}
              className="px-6 py-2.5 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition shadow-xs disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save Quotation"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
