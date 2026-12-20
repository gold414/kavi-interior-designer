import { getSession } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/admin-header";
import { OfflineIndicator } from "@/components/admin/offline-indicator";
import { PwaRegister } from "@/components/admin/pwa-register";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | Kavi Interior Designer",
  robots: {
    index: false,
    follow: false,
  },
  manifest: "/manifest.webmanifest",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-900 flex flex-col font-sans antialiased">
      <PwaRegister />
      <OfflineIndicator />
      {session && session.user && <AdminHeader user={session.user} />}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
