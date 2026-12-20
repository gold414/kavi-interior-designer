import Link from "next/link";
import Image from "next/image";
import { constructMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? "எங்களைப் பற்றி" : "About Kavi Interior Designer",
    description: isTa
      ? "30 ஆண்டுகால நேரடி அனுபவம் — தமிழ்நாடு முழுவதும் வீடுகள், குடியிருப்புகள், அலுவலகங்கள் மற்றும் ஷோரூம்களுக்கான இன்டீரியர் சேவைகள்."
      : "30 years of interior craftsmanship across Tamil Nadu. Dedicated project teams for houses, apartments, offices, and showrooms.",
    locale: locale as "en" | "ta",
    path: "/about",
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-block px-3 py-1 bg-[#5c3d2e]/10 text-[#5c3d2e] rounded-full text-xs font-bold uppercase tracking-wider">
          {isTa ? "30 ஆண்டுகால பாரம்பரியம்" : "Three Decades of Real Experience"}
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
          {isTa ? "கவி இன்டீரியர் டிசைனர் பற்றி" : "About Kavi Interior Designer"}
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          {isTa
            ? "30 ஆண்டுகளாக தமிழ்நாட்டின் குடும்பங்கள் மற்றும் வணிக நிறுவனங்களின் நம்பிக்கையைப் பெற்ற நேரடி கைவினைத்திறன்."
            : "Founded on genuine ground craftsmanship, clear itemized pricing, and dedicated in-house execution teams across Tamil Nadu."}
        </p>
      </div>

      {/* 4 Pillars of Confirmed Facts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e7e0d8] p-5 rounded-2xl shadow-xs space-y-2">
          <div className="text-2xl font-bold font-serif text-[#5c3d2e]">30+</div>
          <h2 className="text-sm font-bold text-stone-900">
            {isTa ? "ஆண்டுகள் அனுபவம்" : "Years Experience"}
          </h2>
          <p className="text-xs text-stone-500">
            {isTa
              ? "மூன்று தசாப்தங்களாக களத்தில் இருந்து நேரடியாக செயல்படுத்தப்படும் இன்டீரியர் வேலைகள்."
              : "Thirty years of hands-on woodwork, modular cabinetry, and turnkey interior experience."}
          </p>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-5 rounded-2xl shadow-xs space-y-2">
          <div className="text-2xl font-bold font-serif text-[#5c3d2e]">Teams</div>
          <h2 className="text-sm font-bold text-stone-900">
            {isTa ? "பிரத்யேக குழுக்கள்" : "Dedicated Teams"}
          </h2>
          <p className="text-xs text-stone-500">
            {isTa
              ? "ஒவ்வொரு திட்டத்திற்கும் தனித்தனி அனுபவமிக்க குழுக்கள் பிரத்யேகமாக ஒதுக்கீடு செய்யப்படுகின்றன."
              : "Different skilled teams are allocated to different projects to ensure focused attention."}
          </p>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-5 rounded-2xl shadow-xs space-y-2">
          <div className="text-2xl font-bold font-serif text-[#5c3d2e]">All TN</div>
          <h2 className="text-sm font-bold text-stone-900">
            {isTa ? "அனைத்து மாவட்டங்களிலும்" : "Everywhere in TN"}
          </h2>
          <p className="text-xs text-stone-500">
            {isTa
              ? "தமிழ்நாட்டின் அனைத்து மாவட்டங்கள் மற்றும் அண்டை தென்னிந்திய மாநிலங்களிலும் சேவை."
              : "Serving all districts across Tamil Nadu and neighbouring South Indian states."}
          </p>
        </div>

        <div className="bg-white border border-[#e7e0d8] p-5 rounded-2xl shadow-xs space-y-2">
          <div className="text-2xl font-bold font-serif text-[#5c3d2e]">5 Types</div>
          <h2 className="text-sm font-bold text-stone-900">
            {isTa ? "அனைத்து இடங்கள்" : "Residential & Commercial"}
          </h2>
          <p className="text-xs text-stone-500">
            {isTa
              ? "வீடுகள், அடுக்குமாடி குடியிருப்புகள், அலுவலகங்கள், கடைகள், மற்றும் ஷோரூம்கள்."
              : "Crafting interiors for independent houses, apartments, offices, shops, and showrooms."}
          </p>
        </div>
      </div>

      {/* Image & Story Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-stone-50 p-6 sm:p-10 rounded-2xl border border-stone-200">
        <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 shadow-sm">
          <Image
            src="/images/hero-interior.jpg"
            alt="Sample interior woodwork craftsmanship by Kavi Interior Designer"
            fill
            className="object-cover"
          />
          <span className="absolute bottom-3 left-3 bg-stone-900/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
            Sample project (placeholder)
          </span>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-serif font-bold text-stone-900">
            {isTa
              ? "நேர்மையான மதிப்பீடு & தரமான மரவேலைகள்"
              : "Ground Craftsmanship with Transparent Pricing"}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {isTa
              ? "கவி இன்டீரியர் டிசைனர் எவ்வித மிகைப்படுத்தல்களும் இன்றி, உண்மையான தரம் மற்றும் வெளிப்படையான கணக்கீட்டின் அடிப்படையில் இயங்குகிறது. எங்கள் சீனியர் டிசைனர் தளத்திற்கு நேரில் வந்து துல்லியமாக அளவெடுத்து, பயன்படுத்தப்படும் பொருட்கள், லேபர் மற்றும் சதுர அடி வீதத்தை தெளிவாக விளக்கி கொட்டேஷன் வழங்குவார்."
              : "At Kavi Interior Designer, our business has grown over 30 years through repeat client trust and word of mouth. We don't believe in hidden markups or vague estimates. Our designer visits your location, records exact measurements, and delivers a sealed quotation breaking down area, per-sq-ft rate, material grade, and labour costs."}
          </p>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {isTa
              ? "பணி துவங்கிய பின், நீங்கள் எங்கிருந்தாலும் தொலைபேசி அழைப்புகள் மற்றும் வாட்ஸ்ஆப் புகைப்படங்கள் மூலம் பணிகள் குறித்த வழக்கமான அப்டேட்களைப் பெறுவீர்கள்."
              : "Throughout execution, you are kept informed with direct phone communication and continuous WhatsApp photo progress updates until final delivery."}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/estimate"
              className="px-4 py-2.5 bg-[#5c3d2e] hover:bg-[#4a3124] text-white text-xs font-bold rounded-lg transition shadow-xs"
            >
              {isTa ? "செலவு மதிப்பீடு &rarr;" : "Calculate Cost Range &rarr;"}
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2.5 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold rounded-lg border border-stone-300 transition"
            >
              {isTa ? "தள அளவீடு முன்பதிவு" : "Book Site Measurement"}
            </Link>
          </div>

          <div className="pt-2 text-xs text-stone-500">
            <span>Direct Inquiries: </span>
            <a
              href={`tel:${siteConfig.contact.phoneTel}`}
              className="font-semibold text-stone-800 hover:underline"
            >
              {siteConfig.contact.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* The 5-Step Process Section */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-serif font-bold text-stone-900">
            {isTa ? "எங்கள் பணி முறை" : "Our Step-by-Step Workflow"}
          </h2>
          <p className="text-xs text-stone-500">
            {isTa
              ? "துவக்கம் முதல் நிறைவு வரை வெளிப்படையான 5 படிநிலைகள்."
              : "Every project follows our verified 5-stage customer workflow."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl space-y-1.5 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-xs mb-2">
              1
            </span>
            <div className="font-bold text-stone-900">Initial Contact</div>
            <p className="text-stone-500">
              Call, WhatsApp, or website enquiry sharing your space type and preferred service.
            </p>
          </div>

          <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl space-y-1.5 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-xs mb-2">
              2
            </span>
            <div className="font-bold text-stone-900">Site Measurement</div>
            <p className="text-stone-500">
              Senior designer travels to your site to record dimensions and check structural
              nuances.
            </p>
          </div>

          <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl space-y-1.5 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-xs mb-2">
              3
            </span>
            <div className="font-bold text-stone-900">Itemized Quote</div>
            <p className="text-stone-500">
              Detailed quotation itemizing size, area (sq.ft.), per-sq.ft. rate, materials, and
              labour.
            </p>
          </div>

          <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl space-y-1.5 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-xs mb-2">
              4
            </span>
            <div className="font-bold text-stone-900">Client Approval</div>
            <p className="text-stone-500">
              You review the sealed quote. Work commences only upon your explicit approval.
            </p>
          </div>

          <div className="bg-white border border-[#e7e0d8] p-4 rounded-xl space-y-1.5 shadow-xs">
            <span className="w-6 h-6 rounded-full bg-[#5c3d2e] text-white flex items-center justify-center font-bold text-xs mb-2">
              5
            </span>
            <div className="font-bold text-stone-900">WhatsApp Updates</div>
            <p className="text-stone-500">
              Dedicated team executes work. Regular phone calls &amp; WhatsApp progress photos sent
              to you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
