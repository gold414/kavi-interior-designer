import { constructMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { HomeEnquiryForm } from "@/components/site/home-enquiry-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? "தொடர்பு கொள்ளவும்" : "Contact & Book Site Visit",
    description: isTa
      ? "கவி இன்டீரியர் டிசைனர் — தொலைபேசி அழைப்பு, வாட்ஸ்ஆப் அல்லது தள அளவீட்டு முன்பதிவு."
      : "Contact Kavi Interior Designer. Call, WhatsApp, or request an in-person site visit and measurement anywhere in Tamil Nadu.",
    locale: locale as "en" | "ta",
    path: "/contact",
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  const defaultWhatsappMsg = isTa
    ? siteConfig.contact.whatsappMessages.ta
    : siteConfig.contact.whatsappMessages.en;

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    defaultWhatsappMsg
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-block px-3 py-1 bg-[#5c3d2e]/10 text-[#5c3d2e] rounded-full text-xs font-bold uppercase tracking-wider">
          {isTa ? "நேரடி தொடர்பு" : "Direct Contact & Site Booking"}
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
          {isTa ? "எங்களைத் தொடர்பு கொள்ளுங்கள்" : "Get in Touch with Our Designers"}
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          {isTa
            ? "தமிழ்நாடு முழுவதும் மற்றும் பிற மாநிலங்களிலும் உள்ள வீடுகள், அலுவலகங்கள் மற்றும் வணிக நிறுவனங்களுக்கு நேரடியாக வந்து அளவெடுத்து மதிப்பீடு வழங்குகிறோம்."
            : "Serving houses, apartments, offices, retail shops, and showrooms across all districts in Tamil Nadu and neighbouring states."}
        </p>
      </div>

      {/* 3 Quick Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Phone Call */}
        <div className="bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 flex items-center justify-center text-xl">
              📞
            </div>
            <h2 className="text-base font-bold text-stone-900 font-serif">
              {isTa ? "தொலைபேசி அழைப்பு" : "Direct Phone Call"}
            </h2>
            <p className="text-xs text-stone-500">
              {isTa
                ? "எங்கள் சீனியர் டிசைனருடன் நேரடியாகப் பேச அழையுங்கள். வேலை நேரம்: காலை 9:00 - இரவு 7:00."
                : "Speak directly with our senior designer for immediate requirements. Mon - Sat, 9:00 AM - 7:00 PM."}
            </p>
          </div>

          <a
            href={`tel:${siteConfig.contact.phoneTel}`}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold rounded-xl transition min-h-[48px] shadow-xs"
          >
            <span>{siteConfig.contact.phoneDisplay}</span>
          </a>
        </div>

        {/* WhatsApp Chat */}
        <div className="bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center text-xl">
              💬
            </div>
            <h2 className="text-base font-bold text-stone-900 font-serif">
              {isTa ? "வாட்ஸ்ஆப் உரையாடல்" : "WhatsApp Quick Chat"}
            </h2>
            <p className="text-xs text-stone-500">
              {isTa
                ? "உங்கள் திட்ட விவரங்கள் அல்லது அறை புகைப்படங்களை வாட்ஸ்ஆப் மூலம் நேரடியாகப் பகிருங்கள்."
                : "Send your room photos, rough sketches, or dimensions straight to our WhatsApp for rapid advice."}
            </p>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white text-sm font-semibold rounded-xl transition min-h-[48px] shadow-xs"
          >
            <span>{isTa ? "வாட்ஸ்ஆப்பில் பேசவும்" : "Chat on WhatsApp"}</span>
          </a>
        </div>

        {/* Working Hours & Coverage */}
        <div className="bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-stone-100 text-stone-800 border border-stone-200 flex items-center justify-center text-xl">
              📍
            </div>
            <h2 className="text-base font-bold text-stone-900 font-serif">
              {isTa ? "சேவை பகுதிகள் & நேரம்" : "Coverage & Working Hours"}
            </h2>
            <div className="text-xs text-stone-600 space-y-1">
              <div>
                <strong>Hours:</strong> Mon &ndash; Sat, 9:00 AM &ndash; 7:00 PM
              </div>
              <div>
                <strong>Primary Area:</strong> Tamil Nadu (All Districts)
              </div>
              <div>
                <strong>Other States:</strong> Neighbouring South Indian States
              </div>
            </div>
          </div>

          <div className="text-[11px] text-stone-400 bg-stone-50 p-2.5 rounded-lg border border-stone-200">
            {isTa
              ? "தளத்திற்கு நேரில் வந்து துல்லியமாக அளவெடுத்த பிறகே முறையான கொட்டேஷன் வழங்கப்படும்."
              : "Designer site visit is conducted prior to releasing formal sealed quotation."}
          </div>
        </div>
      </div>

      {/* In-Person Site Visit Form Section */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl font-serif font-bold text-stone-900">
              {isTa ? "இலவச தள அளவீடு முன்பதிவு" : "Schedule a Site Visit & Measurement"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {isTa
                ? "எங்கள் அனுபவமிக்க டிசைனர் உங்கள் இடத்திற்கு நேரில் வந்து தேவைகளைக் கேட்டறிந்து, அறைகளை அளவிட்டு, பொருட்கள் மற்றும் லேபர் அடங்கிய விரிவான கொட்டேஷனை வழங்குவார்."
                : "A physical site visit ensures accurate measurements, structural inspection, and prevents hidden charges. We provide an itemized quote with area, rate per sq.ft., materials, and labour."}
            </p>

            <div className="space-y-2 pt-2 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>30 Years Handcrafted Experience in Tamil Nadu</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>Dedicated Teams Allocated Per Project</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>Phone Call &amp; WhatsApp Photo Progress Updates</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-sm">
            <HomeEnquiryForm locale={locale} />
          </div>
        </div>
      </div>
    </div>
  );
}
