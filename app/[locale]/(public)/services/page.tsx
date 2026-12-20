import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SERVICES_DATA } from "@/lib/services-data";
import { constructMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return constructMetadata({
    title:
      locale === "ta"
        ? "இன்டீரியர் சேவைகள் | கவி இன்டீரியர் டிசைனர் (30 ஆண்டுகள் அனுபவம்)"
        : "Interior Design Services in Tamil Nadu | Kavi Interior Designer (30 Yrs Exp)",
    description:
      locale === "ta"
        ? "மாடுலர் கிச்சன், வார்ட்ரோப், டிவி ஷோகேஸ், போலி கூரை, குடியிருப்பு மற்றும் வணிக இன்டீரியர் சேவைகள் தமிழ்நாடு முழுவதும்."
        : "Explore complete interior design services across Tamil Nadu: modular kitchens, custom wardrobes, TV wall units, false ceilings, and painting.",
    locale: locale as "en" | "ta",
    path: "/services",
  });
}

export default async function ServicesHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  const breadcrumbs = [
    { label: isTa ? "முகப்பு" : "Home", href: "/" },
    { label: isTa ? "சேவைகள்" : "Services" },
  ];

  const servicesList = Object.values(SERVICES_DATA);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-10 sm:space-y-16">
      <Breadcrumbs items={breadcrumbs} />

      {/* Header Banner */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <Badge variant="accent">
          {isTa ? "30 ஆண்டுகால நேரடி அனுபவம்" : "30 Years of Craftsmanship"}
        </Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-primary tracking-tight">
          {isTa ? "எங்கள் இன்டீரியர் வடிவமைப்பு சேவைகள்" : "Our Interior Design Services"}
        </h1>
        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {isTa
            ? "தமிழ்நாடு முழுவதும் வீடுகள், அடுக்குமாடி குடியிருப்புகள், அலுவலகங்கள் மற்றும் வணிக நிறுவனங்களுக்கான முழுமையான இன்டீரியர் தீர்வுகள். நேரடி தள அளவீடு மூலம் வெளிப்படையான சதுர அடி விலைப்பட்டியல்."
            : "Tailored modular woodwork, modern functional fittings, and turnkey execution across Tamil Nadu. Itemized, measurement-backed quotations with zero guesswork."}
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {servicesList.map((service) => (
          <Card
            key={service.slug}
            variant="outlined"
            className="flex flex-col justify-between p-6 space-y-4 hover:shadow-md transition-shadow"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[11px]">
                  {service.estimatorPreselectKey}
                </Badge>
                <span className="text-xs font-semibold text-accent">30 Yrs Exp</span>
              </div>

              <h2 className="text-xl font-bold font-serif text-primary">
                {isTa ? service.titleTa : service.title}
              </h2>

              <p className="text-xs sm:text-sm font-medium text-accent-dark">
                {isTa ? service.oneLineBenefitTa : service.oneLineBenefit}
              </p>

              <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                {isTa ? service.heroDescriptionTa : service.heroDescription}
              </p>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
              <Link href={`/services/${service.slug}`} className="w-full">
                <Button variant="primary" size="md" fullWidth>
                  {isTa ? "விபரங்களை காண்க →" : "View Specifications →"}
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Estimator Callout */}
      <div className="rounded-2xl border border-brass/40 bg-surface-muted/60 p-6 sm:p-10 text-center space-y-3 max-w-3xl mx-auto shadow-card">
        <h2 className="text-2xl font-bold font-serif text-primary">
          {isTa ? "உங்கள் பட்ஜெட்டை முன்கூட்டியே கணக்கிட வேண்டுமா?" : "Planning Your Interior Budget?"}
        </h2>
        <p className="text-xs sm:text-sm text-text-muted max-w-xl mx-auto">
          {isTa
            ? "எங்கள் இலவச ஆன்லைன் மதிப்பீட்டுக் கருவி மூலம் 60 வினாடிகளில் தோராயமான செலவை அறியலாம்."
            : "Use our free instant cost calculator to get an approximate budget range before scheduling a site visit."}
        </p>
        <div className="pt-2">
          <Link href="/estimate">
            <Button variant="primary" size="lg" className="shadow-md">
              {isTa ? "இலவச மதிப்பீட்டுக் கருவி →" : "Open Cost Estimator →"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
