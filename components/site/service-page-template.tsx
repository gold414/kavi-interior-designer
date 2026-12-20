import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, ProjectCard } from "@/components/ui/card";
import { Accordion, type AccordionItemData } from "@/components/ui/accordion";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/site/breadcrumbs";
import { ServiceStructuredData } from "@/components/site/service-structured-data";
import { HomeEnquiryForm } from "@/components/site/home-enquiry-form";
import { KitchenLauncher } from "@/components/kitchen-3d/kitchen-launcher";
import { siteConfig } from "@/lib/site-config";
import type { ServiceContent } from "@/lib/services-data";

type ServicePageTemplateProps = {
  service: ServiceContent;
  locale: string;
};

export function ServicePageTemplate({ service, locale }: ServicePageTemplateProps) {
  const isTa = locale === "ta";

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isTa ? "முகப்பு" : "Home", href: "/" },
    { label: isTa ? "சேவைகள்" : "Services", href: "/services" },
    { label: isTa ? service.shortNameTa : service.shortName },
  ];

  const currentUrl = `${siteConfig.url}/${locale}/services/${service.slug}`;

  const faqAccordionItems: AccordionItemData[] = service.faqs.map((faq, idx) => ({
    id: `faq-${idx}`,
    title: isTa ? faq.questionTa : faq.question,
    content: <p className="leading-relaxed text-text-muted">{isTa ? faq.answerTa : faq.answer}</p>,
  }));

  const whatsappMessage = isTa
    ? `வணக்கம் கவி இன்டீரியர் டிசைனர், ${service.titleTa} சேவை பற்றி விசாரிக்க விரும்புகிறேன்.`
    : `Hi Kavi Interior Designer, I would like to consult about your ${service.title} services.`;

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <div className="flex flex-col gap-10 sm:gap-16">
      {/* Schema.org Structured Data */}
      <ServiceStructuredData
        serviceName={isTa ? service.titleTa : service.title}
        serviceDescription={isTa ? service.heroDescriptionTa : service.heroDescription}
        url={currentUrl}
        breadcrumbs={breadcrumbs}
        faqs={service.faqs}
        locale={locale}
      />

      {/* ========================================================================= */}
      {/* BREADCRUMBS & HERO SECTION                                                */}
      {/* ========================================================================= */}
      <section className="bg-surface-muted/40 border-b border-border/60 pt-2 pb-8 sm:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Headings & CTAs */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <Badge variant="accent" className="text-xs sm:text-sm py-1 px-3">
                  {isTa ? "30 ஆண்டுகால அனுபவம் • தமிழ்நாடு" : "30 Years Experience • Tamil Nadu"}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-serif text-primary tracking-tight leading-tight">
                {isTa ? service.titleTa : service.title}
              </h1>

              <p className="text-base sm:text-lg font-medium text-accent-dark">
                {isTa ? service.oneLineBenefitTa : service.oneLineBenefit}
              </p>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-2xl">
                {isTa ? service.heroDescriptionTa : service.heroDescription}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href={`/estimate?service=${service.estimatorSlug}`}
                  className="w-full sm:w-auto"
                >
                  <Button variant="primary" size="lg" fullWidth className="shadow-md">
                    {isTa
                      ? `${service.shortNameTa} இலவச மதிப்பீடு`
                      : `Get Free Estimate for ${service.shortName}`}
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
                    {isTa ? "வாட்ஸ்ஆப்பில் பேசவும்" : "Chat on WhatsApp"}
                  </Button>
                </a>
              </div>

              {/* Tap to Call */}
              <div className="flex items-center gap-2 pt-1 text-xs sm:text-sm text-text-muted">
                <span>{isTa ? "அல்லது நேரடியாக அழைக்கவும்:" : "Or call directly:"}</span>
                <a
                  href={`tel:${siteConfig.contact.phoneTel}`}
                  className="font-semibold text-primary underline underline-offset-4 hover:text-primary-dark"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Right Column: Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-card">
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#F5EBE1] to-[#D9C4B0]">
                  <Image
                    src={`/images/services/${service.slug}.jpg`}
                    alt={isTa ? service.titleTa : service.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5 text-white z-10">
                    <span className="text-[10px] uppercase font-bold text-accent tracking-wider">
                      {isTa ? "30 ஆண்டுகால அனுபவம்" : "Expert Workmanship"}
                    </span>
                    <span className="text-base font-serif font-bold text-white leading-snug">
                      {isTa ? service.titleTa : service.title}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-black/60 text-white/90 border border-white/20 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                        Sample project (placeholder)
                      </span>
                      <span className="text-[11px] text-stone-300">Tamil Nadu</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* OPTIONAL ON-DEMAND 3D KITCHEN CONFIGURATOR (ZERO INITIAL 3D JS LOAD)     */}
      {/* ========================================================================= */}
      {service.slug === "modular-kitchen" && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <KitchenLauncher locale={isTa ? "ta" : "en"} />
        </section>
      )}

      {/* ========================================================================= */}
      {/* 2. WHAT WE DO: SCOPE & VARIANTS                                           */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Scope Checklist */}
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
              {isTa ? service.scopeTitleTa : service.scopeTitle}
            </h2>
            <Badge variant="outline">{isTa ? "நேரடி தள அளவீடு மூலம்" : "Turnkey Execution"}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {(isTa ? service.scopeListTa : service.scopeList).map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent text-xs font-bold mt-0.5">
                  ✓
                </span>
                <span className="text-sm text-text-muted leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Variants / Layouts Grid */}
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
                {isTa ? service.variantsTitleTa : service.variantsTitle}
              </h2>
              <Badge variant="outline" className="text-[10px] text-accent-dark">
                Draft for client review
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-text-muted">
              {isTa ? service.variantsSubtitleTa : service.variantsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {service.variants.map((v) => (
              <Card key={v.id} variant="outlined" className="p-5 space-y-2">
                <h3 className="text-base font-bold text-text">{isTa ? v.nameTa : v.name}</h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  {isTa ? v.descriptionTa : v.description}
                </p>
                <div className="pt-2 border-t border-border/60">
                  <p className="text-[11px] font-semibold text-accent-dark">
                    💡 {isTa ? v.idealForTa : v.idealFor}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. MATERIALS AND FINISHES OPTIONS (Marked as Draft for Client Conf.)     */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-brass/30 bg-surface p-6 sm:p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
                {isTa ? "பொருட்கள் & பூச்சுகள் விபரம்" : "Materials & Finishes Options"}
              </h2>
              <Badge variant="warning" className="text-[10px]">
                {isTa ? "வரைவு விபரம் (Draft)" : "Draft for Client Confirmation"}
              </Badge>
            </div>
            <p className="text-xs text-accent-dark font-medium italic">
              * {isTa ? service.materialsDraftNoticeTa : service.materialsDraftNotice}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {service.materials.map((group, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-surface-muted/40 p-4 space-y-2.5"
              >
                <h3 className="text-sm font-bold text-text border-b border-border/80 pb-1.5">
                  {isTa ? group.categoryTa : group.category}
                </h3>
                <ul className="space-y-1.5 text-xs text-text-muted">
                  {(isTa ? group.optionsTa : group.options).map((opt, optIdx) => (
                    <li key={optIdx} className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
                {(group.note || group.noteTa) && (
                  <p className="text-[11px] text-text-muted/80 pt-1 italic">
                    ℹ️ {isTa ? group.noteTa : group.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. RELATED PROJECTS (Filtered for this Service)                          */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <Badge variant="outline">{isTa ? "திட்ட கேலரி" : "Work Portfolio"}</Badge>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary mt-1">
              {isTa
                ? `${service.shortNameTa} மாதிரி திட்டங்கள்`
                : `Recent ${service.shortName} Projects`}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              {isTa
                ? "மாதிரி புகைப்படங்கள். வாடிக்கையாளர் புகைப்படங்கள் சேர்க்கப்பட்டு வருகின்றன."
                : "Sample projects. Real client photos will replace placeholders upon upload."}
            </p>
          </div>
          <Link href="/gallery" className="shrink-0">
            <Button variant="secondary" size="sm">
              {isTa ? "அனைத்து திட்டங்கள் →" : "View Gallery →"}
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {service.relatedProjects.map((p, idx) => (
            <ProjectCard
              key={idx}
              title={isTa ? p.titleTa : p.title}
              category={`${isTa ? p.categoryTa : p.category} • ${isTa ? p.locationTa : p.location}`}
              imageAlt={isTa ? p.titleTa : p.title}
              isPlaceholder={p.isPlaceholder}
            />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. PROCESS & WHAT WE NEED FROM YOU                                        */}
      {/* ========================================================================= */}
      <section className="bg-surface-muted/50 py-10 sm:py-14 border-y border-border/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <Badge variant="accent">{isTa ? "பணி நடைமுறை" : "Our Process"}</Badge>
            <h2 className="text-xl sm:text-3xl font-bold font-serif text-primary">
              {isTa ? service.processTitleTa : service.processTitle}
            </h2>
          </div>

          {/* 4 Process Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {service.processSteps.map((step) => (
              <div
                key={step.step}
                className="rounded-xl border border-border bg-surface p-5 shadow-xs space-y-2"
              >
                <span className="text-xs font-bold text-accent uppercase tracking-wider">
                  Step 0{step.step}
                </span>
                <h3 className="text-sm font-bold text-text">{isTa ? step.titleTa : step.title}</h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  {isTa ? step.descriptionTa : step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Measurement Warning Notice */}
          <div className="rounded-xl bg-accent/10 border border-accent/25 p-3 text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold text-primary">
              ⚠️{" "}
              {isTa
                ? "முக்கிய குறிப்பு: இறுதி விலைப்பட்டியல் நேரடி தள அளவீட்டிற்குப் பின்னரே உறுதி செய்யப்படும்."
                : "Important: Final quotation is confirmed only after designer site measurement."}
            </p>
          </div>

          {/* What We Need From You Box */}
          <div className="rounded-xl border border-border bg-surface p-6 max-w-3xl mx-auto space-y-3">
            <h3 className="text-base font-bold text-text">
              📋 {isTa ? "உங்களிடம் இருந்து நாங்கள் எதிர்பார்ப்பவை:" : "What We Need From You:"}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-text-muted">
              {(isTa ? service.whatWeNeedFromYouTa : service.whatWeNeedFromYou).map((req, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ESTIMATOR SHORTCUT TEASER                                              */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-brass/40 bg-gradient-to-r from-surface to-surface-muted p-6 sm:p-8 shadow-card flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <Badge variant="accent">{isTa ? "விலை கணிப்பான்" : "Cost Estimator"}</Badge>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
              {isTa ? service.estimatorTeaserTitleTa : service.estimatorTeaserTitle}
            </h2>
            <p className="text-xs sm:text-sm text-text-muted max-w-xl">
              {isTa
                ? "உங்கள் அறையின் பரப்பளவை கொண்டு 60 வினாடிகளில் தோராயமான பட்ஜெட்டை கணக்கிடுங்கள்."
                : "Calculate an instant approximate budget range based on your room dimensions."}
            </p>
            <p className="text-[11px] text-accent-dark font-medium italic pt-1">
              *{" "}
              {isTa
                ? "தோராயமான மதிப்பீடு மட்டுமே. இறுதி விலை நேரடி தள அளவீட்டை பொறுத்தது."
                : "Approximate estimate. Final price depends on site measurement, materials and designer approval."}
            </p>
          </div>

          <Link href={`/estimate?service=${service.estimatorSlug}`} className="shrink-0">
            <Button variant="primary" size="lg" className="shadow-md">
              {isTa ? `${service.shortNameTa} கணக்கிடு →` : `Estimate ${service.shortName} →`}
            </Button>
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. SERVICE-SPECIFIC FAQ ACCORDION                                         */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="text-center space-y-1 mb-6">
          <Badge variant="outline">{isTa ? "சந்தேகங்கள்" : "FAQs"}</Badge>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary">
            {isTa
              ? `${service.shortNameTa} பற்றிய அடிக்கடி கேட்கப்படும் கேள்விகள்`
              : `Frequently Asked Questions About ${service.shortName}`}
          </h2>
          <p className="text-xs text-text-muted">
            {isTa
              ? "வாடிக்கையாளர் மதிப்பாய்வுக்கான வரைவு FAQ."
              : "Draft FAQ based on verified business workflow."}
          </p>
        </div>

        <Accordion items={faqAccordionItems} allowMultiple={false} defaultOpenIds={["faq-0"]} />
      </section>

      {/* ========================================================================= */}
      {/* 8. FINAL CTA BAND + ENQUIRY FORM WITH SERVICE PRE-FILLED                  */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="space-y-2 text-center mb-6">
          <Badge variant="accent">{isTa ? "விசாரணை" : "Get Started"}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {isTa
              ? `${service.shortNameTa} ஆலோசனை பெற பதிவு செய்யுங்கள்`
              : `Request a Free Consultation for ${service.shortName}`}
          </h2>
          <p className="text-xs sm:text-sm text-text-muted max-w-lg mx-auto">
            {isTa
              ? "உங்கள் விபரங்களை கீழே பதிவு செய்யுங்கள். எங்கள் டிசைனர் நேரில் வந்து அளவெடுக்க உங்களை தொடர்புகொள்வார்."
              : "Share your requirements below for a free consultation and designer site measurement visit."}
          </p>
        </div>

        {/* Pre-filled HomeEnquiryForm with this service */}
        <HomeEnquiryForm locale={locale} defaultService={service.estimatorPreselectKey} />
      </section>
    </div>
  );
}
