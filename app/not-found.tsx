import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#fdfaf6] text-[#1c1917] font-sans p-6 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#b8860b] mb-2">
          Kavi Interior Designer
        </span>
        <h1 className="text-5xl font-serif font-bold text-[#5c3d2e]">404</h1>
        <p className="mt-3 text-base font-medium text-[#1c1917]">
          Page not found &bull; பக்கம் கிடைக்கவில்லை
        </p>
        <p className="mt-1 text-sm text-[#78716c] max-w-md">
          The page you are looking for may have moved. Explore our completed Tamil Nadu interior
          projects or request a free estimate below.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/en"
            className="px-5 py-2.5 bg-[#5c3d2e] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition"
          >
            Home (English)
          </Link>
          <Link
            href="/ta"
            className="px-5 py-2.5 bg-white border border-[#e7e0d8] text-[#5c3d2e] rounded-xl text-sm font-semibold hover:bg-[#f5f0ea] transition"
          >
            முகப்பு (தமிழ்)
          </Link>
          <Link
            href="/en/estimate"
            className="px-5 py-2.5 bg-[#b8860b] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition"
          >
            Get Free Estimate
          </Link>
        </div>
      </body>
    </html>
  );
}
