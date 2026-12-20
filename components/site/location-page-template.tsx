import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, ProjectCard } from "@/components/ui/card";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/site/breadcrumbs";
import { HomeEnquiryForm } from "@/components/site/home-enquiry-form";
import { siteConfig } from "@/lib/site-config";
import type { ServiceContent } from "@/lib/services-data";
import type { CityData } from "@/lib/location-data";

type LocationPageTemplateProps = {
  service: ServiceContent;
  city: CityData;
  locale: string;
};

export function LocationPageTemplate({ service, city, locale }: LocationPageTemplateProps) {
  const isTa = locale === "ta";

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isTa ? "முகப்பு" : "Home", href: "/" },
    { label: isTa ? "சேவைகள்" : "Services", href: "/services" },
    {
      label: isTa ? service.shortNameTa : service.shortName,
      href: `/services/${service.slug}`,
    },
    { label: isTa ? city.nameTa : city.name },
  ];

  const whatsappMessage = isTa
    ? `வணக்கம் கவி இன்டீரியர் டிசைனர், ${city.nameTa} நகரில் ${service.titleTa} சேவை பற்றி விசாரிக்க விரும்புகிறேன்.`
    : `Hi Kavi Interior Designer, I would like to enquire about ${service.title} in ${city.name}.`;

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <div className="flex flex-col gap-10 sm:gap-16">
      {/* ========================================================================= */}
      {/* 1. BREADCRUMBS & LOCAL HERO                                               */}
      {/* ========================================================================= */}
      <section className="bg-surface-muted/40 border-b border-border/60 pt-2 pb-8 sm:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent" className="text-xs sm:text-sm py-1 px-3">
                  📍 {isTa ? `${city.nameTa} மண்டலம்` : `${city.name} Region`}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {isTa ? city.regionTypeTa : city.regionType}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-serif text-primary tracking-tight leading-tight">
                {isTa
                  ? `${city.nameTa} நகரில் ${service.titleTa}`
                  : `${service.title} in ${city.name}`}
              </h1>

              <p className="text-base sm:text-lg font-medium text-accent-dark">
                {isTa ? city.taglineTa : city.tagline}
              </p>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl">
                {isTa ? service.heroDescriptionTa : service.heroDescription}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href={`/estimate?service=${service.estimatorSlug}`}
                  className="w-full sm:w-auto"
                >
                  <Button variant="primary" size="lg" fullWidth className="shadow-md">
                    {isTa ? `${city.nameTa} இலவச மதிப்பீடு` : `Get Free Estimate for ${city.name}`}
                  </Button>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    className="border-emerald-600/30 text-emerald-800 hover:bg-emerald-50"
                  >
                    <svg
                      className="h-5 w-5 text-[#25D366] shrink-0"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                    {isTa ? "வாட்ஸ்ஆப்பில் பேசவும்" : "WhatsApp"}
                  </Button>
                </a>
              </div>
            </div>

            {/* Right Column: Local Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-surface p-6 shadow-card space-y-3">
                <h3 className="text-base font-bold text-text">
                  {isTa
                    ? `${city.nameTa} நேரடி கள விபரம்`
                    : `Direct Ground Execution in ${city.name}`}
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  {isTa ? city.logisticsNoticeTa : city.logisticsNotice}
                </p>
                <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-text-muted">
                  <span>30 Years Experience</span>
                  <span className="font-semibold text-primary">
                    {siteConfig.contact.phoneDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. REGIONAL CLIMATE & MATERIAL CONSIDERATION                              */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-brass/30 bg-surface p-6 sm:p-8 shadow-xs space-y-3">
          <Badge variant="accent">
            {isTa ? `${city.nameTa} சூழலுக்கு ஏற்ற பொருட்கள்` : `Material Engineering for ${city.name}`}
          </Badge>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
            {isTa
              ? `${city.nameTa} தட்பவெப்பத்திற்கு ஏற்ற வடிவமைப்பு நுணுக்கங்கள்`
              : `Architectural & Material Nuances for ${city.name} Properties`}
          </h2>
          <p className="text-sm text-text-muted leading-relaxed">
            {isTa ? city.climateAndMaterialContextTa : city.climateAndMaterialContext}
          </p>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. NEIGHBORHOODS SERVED IN THIS CITY                                      */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div>
          <Badge variant="outline">{isTa ? "சேவை பகுதிகள்" : "Local Coverage"}</Badge>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary mt-1">
            {isTa
              ? `${city.nameTa} நகரில் நாங்கள் சேவை செய்யும் முதன்மை பகுதிகள்`
              : `Key Neighborhoods & Localities Served in ${city.name}`}
          </h2>
          <p className="text-xs sm:text-sm text-text-muted">
            {isTa
              ? "எங்கள் குழுவினர் இப்பகுதிகளுக்கு நேரடியாக வந்து அளவீடு எடுக்கின்றனர்."
              : "Our teams travel directly to homes and commercial spaces across these localities."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {(isTa ? city.neighborhoodsTa : city.neighborhoods).map((area, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-surface p-3 text-xs font-medium text-text flex items-center gap-2 shadow-2xs"
            >
              <span className="text-primary">📍</span>
              <span>{area}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. LOCAL SAMPLE PROJECT                                                   */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
          {isTa ? `${city.nameTa} மாதிரி திட்டங்கள்` : `Sample Project in ${city.name}`}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <ProjectCard
            title={`${service.shortName} Execution`}
            category={`${service.shortName} • ${city.name}`}
            imageAlt={`${service.title} in ${city.name}`}
            isPlaceholder={true}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SERVICE VARIANTS PREVIEW                                               */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
          {isTa ? service.variantsTitleTa : service.variantsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {service.variants.slice(0, 3).map((v) => (
            <Card key={v.id} variant="outlined" className="p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-text">{isTa ? v.nameTa : v.name}</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                {isTa ? v.descriptionTa : v.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. FINAL LOCAL CTA & PRE-FILLED FORM                                      */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="space-y-2 text-center mb-6">
          <Badge variant="accent">{isTa ? "இலவச ஆலோசனை" : "Direct Site Visit"}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {isTa
              ? `${city.nameTa} தள அளவீட்டுக்கு பதிவு செய்யுங்கள்`
              : `Schedule a Site Measurement in ${city.name}`}
          </h2>
          <p className="text-xs sm:text-sm text-text-muted max-w-lg mx-auto">
            {isTa
              ? "எங்கள் டிசைனர் உங்கள் இடத்திற்கு நேரில் வந்து துல்லியமாக அளவெடுத்து விரிவான விலைப்பட்டியல் தருவார்."
              : "Our designer will visit your space in person to take exact measurements and provide an itemized quote."}
          </p>
        </div>

        <HomeEnquiryForm locale={locale} defaultService={service.estimatorPreselectKey} />
      </section>
    </div>
  );
}
