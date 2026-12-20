import { Metadata } from "next";
import { requireAuth } from "@/lib/auth/permissions";
import { AdminHeader } from "@/components/admin/admin-header";
import { VoiceLabClient } from "@/components/admin/voice-lab-client";
import { getVoiceProvidersStatusAction } from "@/app/actions/admin-voice";

export const metadata: Metadata = {
  title: "Tamil Voice Bake-Off Lab (Owner) — Kavi Interior Designer",
  robots: { index: false, follow: false },
};

export default async function AdminVoiceLabPage() {
  const user = await requireAuth(["owner"]);
  const status = await getVoiceProvidersStatusAction();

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
            Tamil Voice Provider Bake-Off & Quality Lab
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Test and evaluate speech-to-text accuracy and text-to-speech naturalness across Sarvam
            AI, Microsoft Azure, and Google Cloud before selecting production providers.
          </p>
        </div>

        <VoiceLabClient sttCandidates={status.sttCandidates} ttsCandidates={status.ttsCandidates} />
      </main>
    </div>
  );
}
