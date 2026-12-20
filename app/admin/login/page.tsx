"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { adminLoginAction } from "@/app/actions/admin";

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(adminLoginAction, {
    success: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const fillCredentials = (role: "owner" | "manager" | "team") => {
    if (role === "owner") {
      setEmail("owner@kavi-interiors.com");
      setPassword("KaviInteriors@2026");
    } else if (role === "manager") {
      setEmail("manager@kavi-interiors.com");
      setPassword("Manager@2026");
    } else if (role === "team") {
      setEmail("team@kavi-interiors.com");
      setPassword("TeamWorker@2026");
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-8">
      <div className="w-full max-w-md bg-white border border-[#e7e0d8] rounded-xl shadow-md p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-full bg-[#5c3d2e] text-white items-center justify-center font-bold text-xl shadow">
            K
          </div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">Admin Login</h1>
          <p className="text-xs text-stone-500">
            Kavi Interior Designer &bull; Business Operations Panel
          </p>
        </div>

        {/* Error / Lockout Banner */}
        {state.error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-md">
            {state.error}
          </div>
        )}

        {/* Login Form */}
        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-stone-700 mb-1">
              Business Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@kavi-interiors.com"
              className="w-full h-11 px-3 border border-stone-300 rounded-md text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="password" className="text-xs font-semibold text-stone-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-stone-500 hover:text-stone-800"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-11 px-3 border border-stone-300 rounded-md text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
            />
          </div>

          <div className="flex justify-end">
            <Link
              href="/admin/forgot-password"
              className="text-xs text-[#5c3d2e] hover:underline font-medium"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-12 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-semibold text-sm rounded-md transition shadow flex items-center justify-center gap-2"
          >
            {isPending ? "Authenticating..." : "Sign in to Dashboard"}
          </button>
        </form>

        {/* Development Quick Role Fill */}
        <div className="pt-4 border-t border-stone-200">
          <span className="block text-[11px] text-stone-500 font-semibold mb-2 text-center uppercase tracking-wider">
            Quick Demo Login (Click to fill)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials("owner")}
              className="py-1.5 px-2 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold rounded border border-amber-200 transition text-center"
            >
              Owner
            </button>
            <button
              type="button"
              onClick={() => fillCredentials("manager")}
              className="py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-semibold rounded border border-blue-200 transition text-center"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => fillCredentials("team")}
              className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold rounded border border-emerald-200 transition text-center"
            >
              Team
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
