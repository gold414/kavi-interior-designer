import { Metadata } from "next";
import { requireAuth } from "@/lib/auth/permissions";
import { getActivePriceRules, getAllPriceRulesHistory } from "@/lib/db/admin-pricing";
import { AdminHeader } from "@/components/admin/admin-header";
import { PricingManagerClient } from "@/components/admin/pricing-manager-client";

export const metadata: Metadata = {
  title: "Price Rules & Rate Manager (Owner) — Kavi Interior Designer",
  robots: { index: false, follow: false },
};

export default async function AdminPricingPage() {
  const user = await requireAuth(["owner"]);
  const activeRules = getActivePriceRules();
  const history = getAllPriceRulesHistory();

  return (
    <div className="min-h-screen bg-[#fdfaf6] flex flex-col">
      <AdminHeader user={user} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase bg-amber-100 text-amber-900 border border-amber-300">
              Proprietor / Owner Only
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-1">
            Master Price Rules & Rate Cards
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Control baseline square-foot rates, labour rates, and range boundaries. Any updates will
            bump the rule version and immediately take effect in the customer cost estimator.
          </p>
        </div>

        <PricingManagerClient initialActiveRules={activeRules} initialHistory={history} />
      </main>
    </div>
  );
}
