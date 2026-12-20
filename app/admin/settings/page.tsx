import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { SYSTEM_USERS } from "@/lib/auth/users";

export default async function AdminSettingsPage() {
  // Strictly enforce Owner privileges only. Team and Manager are rejected!
  const user = await requireAuth(["owner"]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#e7e0d8] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="text-xs text-stone-500 hover:text-stone-800">
              &larr; Dashboard
            </Link>
          </div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 mt-1">
            Business Settings & RBAC Control
          </h1>
          <p className="text-xs text-stone-500">
            Proprietor settings for Kavi Interior Designer operations. Logged in as{" "}
            <span className="font-semibold text-stone-800">{user.name}</span> ({user.email}).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Working Hours & Alert Settings */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
            Automated Rules & Response Targets
          </h2>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-stone-50 rounded border border-stone-200">
              <span className="font-bold text-stone-900 block mb-0.5">
                Working Hours for Enquiry Alerts
              </span>
              <span className="text-stone-600 block">
                9:00 AM &mdash; 7:00 PM IST (Mon &ndash; Sat)
              </span>
              <span className="text-[11px] text-stone-400 mt-1 block">
                Enquiries received outside working hours trigger alert calculation at 9:00 AM the
                next day.
              </span>
            </div>

            <div className="p-3 bg-stone-50 rounded border border-stone-200">
              <span className="font-bold text-stone-900 block mb-0.5">
                Contact Response Target Threshold
              </span>
              <span className="text-stone-600 block">2 Hours (Configurable)</span>
              <span className="text-[11px] text-stone-400 mt-1 block">
                Leads not moved to &apos;contacted&apos; within 2 hours show the ⚠️ Uncontacted
                warning badge.
              </span>
            </div>

            <div className="p-3 bg-stone-50 rounded border border-stone-200">
              <span className="font-bold text-stone-900 block mb-0.5">
                Post-Quotation Follow-Up Presets
              </span>
              <span className="text-stone-600 block">Day 2 &bull; Day 5 &bull; Day 10</span>
              <span className="text-[11px] text-stone-400 mt-1 block">
                Default reminder milestones scheduled automatically after quote delivery.
              </span>
            </div>
          </div>
        </div>

        {/* Staff & Roster Overview */}
        <div className="bg-white border border-[#e7e0d8] rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
            Team Roster & Role Allocations
          </h2>

          <div className="divide-y divide-stone-100 text-xs">
            {SYSTEM_USERS.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-stone-900">{u.name}</div>
                  <div className="text-stone-500 font-mono text-[11px]">{u.email}</div>
                  <div className="text-stone-400 text-[10px]">{u.phone}</div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      u.role === "owner"
                        ? "bg-amber-100 text-amber-900 border-amber-300"
                        : u.role === "manager"
                          ? "bg-blue-100 text-blue-900 border-blue-300"
                          : "bg-emerald-100 text-emerald-900 border-emerald-300"
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-amber-50 rounded border border-amber-200 text-xs text-amber-900">
            <strong>Server RBAC Note:</strong> Only accounts with role <code>owner</code> have
            access to edit pricing rules, quotation templates, and manage credentials.
          </div>
        </div>
      </div>
    </div>
  );
}
