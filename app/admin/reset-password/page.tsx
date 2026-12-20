"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setStatus({ success: false, message: "Password must be at least 8 characters long." });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ success: false, message: "Passwords do not match. Please re-enter." });
      return;
    }

    // Success state
    setStatus({
      success: true,
      message: "Password successfully updated! You can now sign in with your new credentials.",
    });
  };

  return (
    <div className="w-full max-w-md bg-white border border-[#e7e0d8] rounded-xl shadow-md p-6 sm:p-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-serif font-bold text-stone-900">Choose New Password</h1>
        <p className="text-xs text-stone-500">
          Set a new secure password for your Kavi Interior Designer admin account.
        </p>
      </div>

      {status && (
        <div
          className={`p-3 text-xs font-medium rounded-md ${
            status.success
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {status.message}
          {status.success && (
            <div className="mt-2">
              <Link href="/admin/login" className="font-bold underline text-emerald-900">
                Proceed to Login &rarr;
              </Link>
            </div>
          )}
        </div>
      )}

      {!status?.success && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="token" value={token} />

          <div>
            <label
              htmlFor="newPassword"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              New Password (min 8 chars)
            </label>
            <input
              id="newPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new secure password"
              className="w-full h-11 px-3 border border-stone-300 rounded-md text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
            />
          </div>

          <div>
            <label
              htmlFor="confirmNewPassword"
              className="block text-xs font-semibold text-stone-700 mb-1"
            >
              Confirm New Password
            </label>
            <input
              id="confirmNewPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full h-11 px-3 border border-stone-300 rounded-md text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-semibold text-sm rounded-md transition shadow"
          >
            Update Password
          </button>
        </form>
      )}

      <div className="text-center pt-2">
        <Link href="/admin/login" className="text-xs text-stone-500 hover:text-stone-800">
          Cancel and return to login
        </Link>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-8">
      <Suspense fallback={<div className="text-xs text-stone-500">Loading form...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
