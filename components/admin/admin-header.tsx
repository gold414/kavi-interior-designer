"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminLogoutAction } from "@/app/actions/admin";
import { PwaInstallButton } from "@/components/admin/pwa-install-button";
import type { SessionUser } from "@/lib/auth/types";

interface AdminHeaderProps {
  user: SessionUser;
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const roleBadgeColors: Record<string, string> = {
    owner: "bg-amber-100 text-amber-800 border-amber-300",
    manager: "bg-blue-100 text-blue-800 border-blue-300",
    team: "bg-emerald-100 text-emerald-800 border-emerald-300",
  };

  const navLinks = [
    { href: "/admin", label: "Dashboard", roles: ["owner", "manager", "team"] },
    { href: "/admin/leads", label: "Leads", roles: ["owner", "manager"] },
    { href: "/admin/analytics", label: "KPIs", roles: ["owner", "manager"] },
    { href: "/admin/projects", label: "Projects", roles: ["owner", "manager", "team"] },
    { href: "/admin/quotations", label: "Quotations", roles: ["owner", "manager"] },
    { href: "/admin/pricing", label: "Price Rules", roles: ["owner"] },
    { href: "/admin/ai", label: "Quanta AI", roles: ["owner", "manager"] },
    { href: "/admin/voice-lab", label: "Voice Lab", roles: ["owner"] },
    { href: "/admin/settings", label: "Settings", roles: ["owner"] },
  ].filter((l) => l.roles.includes(user.role));

  return (
    <header className="bg-white border-b border-[#e7e0d8] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-stone-900 font-serif font-bold text-lg hover:text-[#5c3d2e] transition"
          >
            <span className="w-8 h-8 rounded bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-sm tracking-wider">
              K
            </span>
            <span className="hidden sm:inline">Kavi Interiors</span>
            <span className="text-xs px-2 py-0.5 rounded font-sans uppercase font-semibold bg-stone-100 text-stone-600 border border-stone-200">
              Admin
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || (link.href !== "/admin" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  isActive
                    ? "bg-[#5c3d2e] text-white"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Actions */}
        <div className="hidden md:flex items-center gap-3">
          <PwaInstallButton />

          <div className="text-right">
            <div className="text-xs font-semibold text-stone-900 leading-tight">{user.name}</div>
            <div
              className={`inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border mt-0.5 ${
                roleBadgeColors[user.role] || "bg-stone-100 text-stone-700"
              }`}
            >
              {user.role}
            </div>
          </div>

          <form action={adminLogoutAction}>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-red-700 hover:bg-red-50 border border-stone-200 rounded-md transition"
              title="Sign out"
            >
              Logout
            </button>
          </form>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <div
            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
              roleBadgeColors[user.role] || "bg-stone-100 text-stone-700"
            }`}
          >
            {user.role}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 flex items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
          <div className="py-2 px-2 border-b border-stone-100 mb-2">
            <div className="text-sm font-bold text-stone-900">{user.name}</div>
            <div className="text-xs text-stone-500">{user.email}</div>
          </div>

          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || (link.href !== "/admin" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-base font-medium transition ${
                  isActive ? "bg-[#5c3d2e] text-white" : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-2 flex flex-col gap-2">
            <div className="px-3">
              <PwaInstallButton />
            </div>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 transition"
              >
                Sign out of Admin
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
