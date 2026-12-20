import Link from "next/link";
import { requireAuth } from "@/lib/auth/permissions";
import { getAdminQuotationsList } from "@/lib/db/admin-quotations";

export default async function AdminQuotationsPage() {
  await requireAuth(["owner", "manager"]);
  const quotations = getAdminQuotationsList();

  const statusColors: Record<string, string> = {
    approved: "bg-emerald-100 text-emerald-800 border-emerald-300",
    sent: "bg-blue-100 text-blue-800 border-blue-300",
    draft: "bg-amber-100 text-amber-800 border-amber-300",
    rejected: "bg-red-100 text-red-800 border-red-300",
    revised: "bg-stone-100 text-stone-700 border-stone-300",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Dashboard
            </Link>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">
            Quotations &amp; Estimates Registry
          </h1>
          <p className="text-xs text-stone-500">
            Formal itemized quotation documents created after physical on-site measurement with rate
            breakdown and sealed PDF.
          </p>
        </div>

        <div>
          <Link
            href="/admin/quotations/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition shadow-xs"
          >
            <span>+</span>
            <span>New Itemized Quotation</span>
          </Link>
        </div>
      </div>

      <div className="bg-white border border-[#e7e0d8] rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-stone-100">
          {quotations.map((q) => (
            <div
              key={q.id}
              className="p-4 sm:p-5 hover:bg-stone-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#5c3d2e]">
                    {q.quotationNumber}
                  </span>
                  <span className="text-xs text-stone-400">&bull;</span>
                  <span className="text-xs font-mono text-stone-500">v{q.version}</span>
                  <span className="text-xs text-stone-400">&bull;</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      statusColors[q.status] || "bg-stone-100 text-stone-800"
                    }`}
                  >
                    {q.status}
                  </span>
                  {q.approvedAt && (
                    <span className="text-[10px] text-emerald-700 font-semibold">✓ Approved</span>
                  )}
                </div>
                <div className="text-sm font-bold text-stone-900">{q.customerName}</div>
                <div className="text-xs text-stone-600">
                  {q.items.length} item(s) &bull; {q.propertyType} &bull; {q.city}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-stone-100">
                <div className="text-left sm:text-right">
                  <div className="text-sm font-bold text-stone-900 font-mono">
                    ₹{q.grandTotal.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Date: {new Date(q.createdAt).toLocaleDateString("en-IN")}
                  </div>
                </div>

                <Link
                  href={`/admin/quotations/${q.id}`}
                  className="px-3.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-md border border-stone-200 transition"
                >
                  Edit / Print Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
