import { Metadata } from "next";
import { requireAuth } from "@/lib/auth/permissions";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminAiPanel } from "@/components/admin/admin-ai-panel";
import { getAiUsageStats } from "@/lib/ai/rate-limit";

export const metadata: Metadata = {
  title: "Quanta AI Operations & Usage — Kavi Interior Designer",
  robots: { index: false, follow: false },
};

export default async function AdminAiPage() {
  const user = await requireAuth(["owner", "manager"]);
  const stats = getAiUsageStats();

  return (
    <div className="min-h-screen bg-[#fdfaf6] flex flex-col">
      <AdminHeader user={user} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase bg-purple-100 text-purple-900 border border-purple-300">
              Quanta AI Engine
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-1">
            Quanta AI Assistant Operations
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Monitor real-time customer conversations, automated estimate calculations, rate-limiting
            budgets, and owner emergency kill-switch.
          </p>
        </div>

        <AdminAiPanel initialStats={stats} userRole={user.role} />
      </main>
    </div>
  );
}
