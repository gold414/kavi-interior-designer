import { constructMetadata } from "@/lib/seo";
import { EstimatorWizard } from "@/components/estimator/estimator-wizard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? "இன்டீரியர் செலவு மதிப்பீட்டுக் கருவி" : "Interior Cost Estimator & Price Calculator",
    description: isTa
      ? "தமிழ்நாடு இன்டீரியர் திட்டங்களுக்கான உத்தேச செலவு கணக்கீடு — மாடுலர் கிச்சன், வார்ட்ரோப், போலி கூரை, டிவி ஷோகேஸ்."
      : "Calculate approximate budget ranges for modular kitchens, wardrobes, false ceilings, and complete home interiors in Tamil Nadu.",
    locale: locale as "en" | "ta",
    path: "/estimator",
  });
}

export default async function EstimatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-block px-3 py-1 bg-[#5c3d2e]/10 text-[#5c3d2e] rounded-full text-xs font-bold uppercase tracking-wider">
          {isTa ? "இலவச மதிப்பீட்டுக் கருவி" : "Instant Cost Estimator"}
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
          {isTa ? "இன்டீரியர் செலவு மதிப்பீடு" : "Estimate Your Interior Project Budget"}
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          {isTa
            ? "உங்கள் இடத்திற்கான உத்தேச செலவைக் கணக்கிடுங்கள். துல்லியமான விலை எங்கள் தலைமை வடிவமைப்பாளர் தளத்திற்கு நேரில் வந்து அளவெடுத்த பின் உறுதி செய்யப்படும்."
            : "Get an instant indicative cost range in 60 seconds based on verified Tamil Nadu rate cards. Formal quotations follow an in-person physical site visit."}
        </p>
      </div>

      {/* Estimator Wizard Component */}
      <EstimatorWizard locale={locale as "en" | "ta"} />
    </div>
  );
}
