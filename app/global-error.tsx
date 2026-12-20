"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center font-sans p-6 text-center bg-[#FDFAF6] text-[#1C1917]">
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#5C3D2E]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[#5C3D2E]/80 max-w-md">
          An unexpected error occurred. Please try again or return to the homepage.
        </p>
        <p className="mt-1 text-sm text-[#5C3D2E]/80 max-w-md">
          எதிர்பாராத பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும் அல்லது முகப்புக்கு செல்லவும்.
        </p>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#5C3D2E] text-white rounded-lg text-sm font-semibold hover:bg-[#4A3125] transition-colors"
          >
            Try Again / மீண்டும் முயற்சி
          </button>
          <Link
            href="/en"
            className="px-5 py-2.5 bg-white border border-[#5C3D2E]/20 text-[#5C3D2E] rounded-lg text-sm font-semibold hover:bg-stone-50 transition-colors"
          >
            Home / முகப்பு
          </Link>
        </div>
      </body>
    </html>
  );
}
