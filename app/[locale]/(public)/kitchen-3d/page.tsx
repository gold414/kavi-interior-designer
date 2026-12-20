import type { Metadata } from "next";
import { KitchenLauncher } from "@/components/kitchen-3d/kitchen-launcher";
import { Link } from "@/i18n/navigation";

interface Kitchen3DPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Kitchen3DPageProps): Promise<Metadata> {
  const { locale } = await params;
  const isTa = locale === "ta";
  return {
    title: isTa
      ? "3D மாடுலர் கிச்சன் வடிவமைப்புக் கருவி — கவி இன்டீரியர் டிசைனர்"
      : "Adaptive 3D Modular Kitchen Configurator — Kavi Interior Designer",
    description: isTa
      ? "உங்கள் சமையலறை அமைப்பு மற்றும் வண்ணங்களைத் தேர்ந்தெடுத்து உத்தேச மதிப்பீடு பெறுங்கள்."
      : "Try our mobile-friendly adaptive 3D & 2D modular kitchen configurator to test layouts, cabinet finishes, and countertop colours.",
  };
}

export default async function Kitchen3DPage({ params }: Kitchen3DPageProps) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/services/modular-kitchen"
          className="text-xs font-medium text-[#5c3d2e] hover:underline"
        >
          &larr; {isTa ? "மாடுலர் கிச்சன் சேவைக்குச் செல்ல" : "Back to Modular Kitchen Services"}
        </Link>
      </div>

      <KitchenLauncher locale={isTa ? "ta" : "en"} defaultOpen={false} />
    </div>
  );
}
