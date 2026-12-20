import { Link } from "@/i18n/navigation";

export default function LocalizedNotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#fdfaf6] px-4 py-16 text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-[#b8860b] mb-2">
        Kavi Interior Designer • 30 Years Craftsmanship
      </span>
      <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#5c3d2e]">404</h1>
      <p className="mt-3 text-base font-medium text-[#1c1917]">
        Sorry, this page could not be found / இந்தப் பக்கம் கிடைக்கவில்லை
      </p>
      <p className="mt-1 text-sm text-[#78716c] max-w-md">
        Explore our 7 interior services, browse completed projects across Tamil Nadu, or calculate
        an instant estimate.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 bg-[#5c3d2e] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition"
        >
          Go Home / முகப்பு
        </Link>
        <Link
          href="/projects"
          className="px-5 py-2.5 bg-white border border-[#e7e0d8] text-[#1c1917] rounded-xl text-sm font-semibold hover:bg-[#f5f0ea] transition"
        >
          View Projects
        </Link>
        <Link
          href="/estimate"
          className="px-5 py-2.5 bg-[#b8860b] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition"
        >
          Free Estimate
        </Link>
      </div>
    </div>
  );
}
