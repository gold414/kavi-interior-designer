"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-8">
      <div className="w-full max-w-md bg-white border border-[#e7e0d8] rounded-xl shadow-md p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-serif font-bold text-stone-900">Reset Password</h1>
          <p className="text-xs text-stone-500">
            Enter your registered admin email address to receive password reset instructions.
          </p>
        </div>

        {submitted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-md space-y-2">
            <p className="font-semibold">Reset Instructions Generated</p>
            <p>
              If an account with email <strong>{email}</strong> exists, password reset details have
              been logged. In development, please use the demo credentials on the login screen or
              contact the owner.
            </p>
            <div className="pt-2">
              <Link
                href="/admin/login"
                className="inline-block text-xs text-[#5c3d2e] font-bold underline"
              >
                &larr; Return to Admin Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="resetEmail"
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Admin Email Address
              </label>
              <input
                id="resetEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@kavi-interiors.com"
                className="w-full h-11 px-3 border border-stone-300 rounded-md text-sm text-stone-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#5c3d2e]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#5c3d2e] hover:bg-[#4a3022] text-white font-semibold text-sm rounded-md transition shadow"
            >
              Send Reset Link
            </button>

            <div className="text-center pt-2">
              <Link href="/admin/login" className="text-xs text-stone-500 hover:text-stone-800">
                Cancel and return to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
