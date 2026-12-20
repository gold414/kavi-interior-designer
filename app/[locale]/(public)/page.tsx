import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, ServiceCard, ProjectCard } from "@/components/ui/card";
import { Accordion, type AccordionItemData } from "@/components/ui/accordion";
import { FAQStructuredData } from "@/components/site/faq-structured-data";
import { HomeEnquiryForm } from "@/components/site/home-enquiry-form";
import { siteConfig } from "@/lib/site-config";
import { constructMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return constructMetadata({
    title:
      locale === "ta"
        ? "கவி இன்டீரியர் டிசைனர் | 30 ஆண்டுகால இன்டீரியர் வடிவமைப்பு"
        : "Kavi Interior Designer | 30 Years of Interior Craftsmanship in Tamil Nadu",
    description:
      locale === "ta"
        ? "தமிழ்நாடு முழுவதும் வீடுகள், அடுக்குமாடி குடியிருப்புகள், அலுவலகங்கள் மற்றும் வணிக இடங்களுக்கான மாடுலர் கிச்சன், வார்ட்ரோப், ஃபால்ஸ் சீலிங் மற்றும் இன்டீரியர் சேவைகள்."
        : "Complete residential and commercial interior design across Tamil Nadu. Modular kitchens, wardrobes, false ceilings, TV units, and painting with 30 years experience.",
    locale: locale as "en" | "ta",
    path: "/",
  });
}

/**
 * Hard Rule #1 Verification:
 * Testimonials are ONLY rendered if real approved entries exist in the database.
 * No dummy or invented reviews will ever be displayed.
 */
async function getApprovedTestimonials(): Promise<
  Array<{ id: string; client: string; text: string }>
> {
  // Database integration in Phase 5. Currently zero approved testimonials.
  return [];
}

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  // In Next.js 16 App Router, params is a Promise
  return <HomePageContent paramsPromise={params} />;
}

async function HomePageContent({ paramsPromise }: { paramsPromise: Promise<{ locale: string }> }) {
  const { locale } = await paramsPromise;
  const testimonials = await getApprovedTestimonials();

  return <HomePageView locale={locale} testimonials={testimonials} />;
}

function HomePageView({
  locale,
  testimonials,
}: {
  locale: string;
  testimonials: Array<{ id: string; client: string; text: string }>;
}) {
  const t = useTranslations("home");

  // 6 Confirmed FAQ items for accordion & Schema.org FAQPage
  const faqList = [
    {
      id: "quote-process",
      question: t("faq.q1"),
      answer: t("faq.a1"),
    },
    {
      id: "estimate-finality",
      question: t("faq.q2"),
      answer: t("faq.a2"),
    },
    {
      id: "site-visit",
      question: t("faq.q3"),
      answer: t("faq.a3"),
    },
    {
      id: "coverage-properties",
      question: t("faq.q4"),
      answer: t("faq.a4"),
    },
    {
      id: "progress-updates",
      question: t("faq.q5"),
      answer: t("faq.a5"),
    },
    {
      id: "design-changes",
      question: t("faq.q6"),
      answer: t("faq.a6"),
    },
  ];

  const accordionItems: AccordionItemData[] = faqList.map((item) => ({
    id: item.id,
    title: item.question,
    content: <p className="leading-relaxed text-text-muted">{item.answer}</p>,
  }));

  return (
    <div className="flex flex-col gap-12 sm:gap-20">
      {/* Schema.org FAQPage JSON-LD */}
      <FAQStructuredData items={faqList} />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION                                                          */}
      {/* Optimized for 360x640: Headline, Subtitle, and Primary CTA visible above  */}
      {/* fold without scrolling. No heavy animations or WebGL.                     */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden pt-4 pb-8 sm:pt-10 sm:pb-16 bg-surface-muted/40 border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content (Text & CTAs) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div>
                <Badge variant="accent" className="text-xs sm:text-sm py-1 px-3">
                  {t("hero.badge")}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-primary font-serif leading-tight">
                {t("hero.title")}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-text-muted leading-relaxed max-w-2xl">
                {t("hero.subtitle")}
              </p>

              {/* CTAs: Guaranteed above 640px fold on 360px mobile viewports */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link href="/estimate" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" fullWidth className="shadow-md">
                    {t("hero.cta")}
                  </Button>
                </Link>

                <Link href="/gallery" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" fullWidth>
                    {t("hero.ctaSecondary")}
                  </Button>
                </Link>
              </div>

              {/* Quick direct call link for immediate mobile enquiries */}
              <div className="flex items-center gap-2 pt-1 text-xs sm:text-sm text-text-muted">
                <span>{t("hero.directCall")}</span>
                <a
                  href={`tel:${siteConfig.contact.phoneTel}`}
                  className="font-semibold text-primary underline underline-offset-4 hover:text-primary-dark"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Right Content: Preloaded Static Interior Hero Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-border bg-surface shadow-card">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src="/images/hero-interior.jpg"
                    alt={t("hero.heroImageAlt")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5 text-white z-10">
                    <span className="text-[10px] uppercase font-bold text-accent tracking-wider">
                      30 Years of Craftsmanship
                    </span>
                    <span className="text-base sm:text-lg font-serif font-bold text-white leading-snug">
                      {locale === "ta"
                        ? "நவீன வீட்டு உட்புற வடிவமைப்பு"
                        : "Modern Living Room & Woodwork"}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-black/60 text-white/90 border border-white/20 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
                        {t("projects.placeholderBadge")}
                      </span>
                      <span className="text-[11px] text-stone-300">
                        Tamil Nadu &bull; All Districts
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. TRUST STRIP (Strictly Confirmed Facts Only - Zero Invented Metrics)    */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Fact 1: 30 Years */}
          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-surface shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">{t("trustStrip.item1Title")}</h3>
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                {t("trustStrip.item1Desc")}
              </p>
            </div>
          </div>

          {/* Fact 2: In-House Team Allocated Per Project */}
          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-surface shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-dark">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">{t("trustStrip.item2Title")}</h3>
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                {t("trustStrip.item2Desc")}
              </p>
            </div>
          </div>

          {/* Fact 3: Houses, Apartments, Offices, Shops, Showrooms */}
          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-surface shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">{t("trustStrip.item3Title")}</h3>
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                {t("trustStrip.item3Desc")}
              </p>
            </div>
          </div>

          {/* Fact 4: Everywhere in Tamil Nadu & Neighbouring States */}
          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-surface shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-dark">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-text">{t("trustStrip.item4Title")}</h3>
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                {t("trustStrip.item4Desc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SERVICES GRID (7 Confirmed Services with Direct Anchor Links)          */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-8 sm:mb-12">
          <Badge variant="outline">{t("services.badge")}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {t("services.title")}
          </h2>
          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
            {t("services.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. Residential */}
          <Link href="/services#residential" className="block">
            <ServiceCard
              title={t("services.residential.title")}
              description={t("services.residential.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              }
            />
          </Link>

          {/* 2. Commercial */}
          <Link href="/services#commercial" className="block">
            <ServiceCard
              title={t("services.commercial.title")}
              description={t("services.commercial.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              }
            />
          </Link>

          {/* 3. Modular Kitchen */}
          <Link href="/services#modular-kitchen" className="block">
            <ServiceCard
              title={t("services.modularKitchen.title")}
              description={t("services.modularKitchen.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
              }
            />
          </Link>

          {/* 4. Wardrobes */}
          <Link href="/services#wardrobes" className="block">
            <ServiceCard
              title={t("services.wardrobes.title")}
              description={t("services.wardrobes.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M8 7v10m8-10v10M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z"
                  />
                </svg>
              }
            />
          </Link>

          {/* 5. False Ceiling */}
          <Link href="/services#false-ceiling" className="block">
            <ServiceCard
              title={t("services.falseCeiling.title")}
              description={t("services.falseCeiling.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              }
            />
          </Link>

          {/* 6. TV Unit */}
          <Link href="/services#tv-unit" className="block">
            <ServiceCard
              title={t("services.tvUnit.title")}
              description={t("services.tvUnit.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              }
            />
          </Link>

          {/* 7. Painting */}
          <Link href="/services#painting" className="block sm:col-span-2 lg:col-span-1">
            <ServiceCard
              title={t("services.painting.title")}
              description={t("services.painting.desc")}
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M7 21a4 4 0 01-4-4 4 4 0 014-4h10a4 4 0 014 4 4 4 0 01-4 4H7zM7 13V5a2 2 0 012-2h6a2 2 0 012 2v8"
                  />
                </svg>
              }
            />
          </Link>
        </div>

        <div className="text-center mt-8">
          <Link href="/services">
            <Button variant="ghost" size="md" className="font-semibold text-primary">
              {t("services.viewAll")} →
            </Button>
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. FEATURED PROJECTS (Clearly Marked Sample Placeholders)                 */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div className="space-y-2">
            <Badge variant="outline">{t("projects.badge")}</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
              {t("projects.title")}
            </h2>
            <p className="text-sm sm:text-base text-text-muted max-w-xl">
              {t("projects.subtitle")}
            </p>
          </div>
          <Link href="/gallery" className="shrink-0">
            <Button variant="secondary" size="md">
              {t("projects.viewGallery")} →
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <ProjectCard
            title={t("projects.p1Title")}
            category={`${t("projects.p1Category")} • ${t("projects.p1Location")}`}
            imageAlt={t("projects.p1Title")}
            isPlaceholder={true}
          />

          {/* Card 2 */}
          <ProjectCard
            title={t("projects.p2Title")}
            category={`${t("projects.p2Category")} • ${t("projects.p2Location")}`}
            imageAlt={t("projects.p2Title")}
            isPlaceholder={true}
          />

          {/* Card 3 */}
          <ProjectCard
            title={t("projects.p3Title")}
            category={`${t("projects.p3Category")} • ${t("projects.p3Location")}`}
            imageAlt={t("projects.p3Title")}
            isPlaceholder={true}
          />

          {/* Card 4 */}
          <ProjectCard
            title={t("projects.p4Title")}
            category={`${t("projects.p4Category")} • ${t("projects.p4Location")}`}
            imageAlt={t("projects.p4Title")}
            isPlaceholder={true}
          />

          {/* Card 5 */}
          <ProjectCard
            title={t("projects.p5Title")}
            category={`${t("projects.p5Category")} • ${t("projects.p5Location")}`}
            imageAlt={t("projects.p5Title")}
            isPlaceholder={true}
          />

          {/* Card 6 */}
          <ProjectCard
            title={t("projects.p6Title")}
            category={`${t("projects.p6Category")} • ${t("projects.p6Location")}`}
            imageAlt={t("projects.p6Title")}
            isPlaceholder={true}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. "HOW IT WORKS" (5 Verified Process Steps + Measurement Notice)         */}
      {/* ========================================================================= */}
      <section className="bg-surface-muted/50 py-12 sm:py-16 border-y border-border/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-8 sm:mb-12">
            <Badge variant="accent">{t("process.badge")}</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
              {t("process.title")}
            </h2>
            <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
              {t("process.subtitle")}
            </p>
          </div>

          {/* 5 Sequential Steps */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 sm:gap-6">
            {/* Step 1 */}
            <div className="relative rounded-xl border border-border bg-surface p-5 shadow-xs">
              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Step 01
              </span>
              <h3 className="text-base font-bold text-text mt-1">{t("process.step1Title")}</h3>
              <p className="text-xs text-text-muted mt-2 leading-relaxed">
                {t("process.step1Desc")}
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-xl border border-border bg-surface p-5 shadow-xs">
              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Step 02
              </span>
              <h3 className="text-base font-bold text-text mt-1">{t("process.step2Title")}</h3>
              <p className="text-xs text-text-muted mt-2 leading-relaxed">
                {t("process.step2Desc")}
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-xl border border-border bg-surface p-5 shadow-xs">
              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Step 03
              </span>
              <h3 className="text-base font-bold text-text mt-1">{t("process.step3Title")}</h3>
              <p className="text-xs text-text-muted mt-2 leading-relaxed">
                {t("process.step3Desc")}
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative rounded-xl border border-border bg-surface p-5 shadow-xs">
              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Step 04
              </span>
              <h3 className="text-base font-bold text-text mt-1">{t("process.step4Title")}</h3>
              <p className="text-xs text-text-muted mt-2 leading-relaxed">
                {t("process.step4Desc")}
              </p>
            </div>

            {/* Step 5 */}
            <div className="relative rounded-xl border border-border bg-surface p-5 shadow-xs">
              <span className="text-xs font-bold text-accent uppercase tracking-wider">
                Step 05
              </span>
              <h3 className="text-base font-bold text-text mt-1">{t("process.step5Title")}</h3>
              <p className="text-xs text-text-muted mt-2 leading-relaxed">
                {t("process.step5Desc")}
              </p>
            </div>
          </div>

          {/* Mandatory Measurement & Pricing Notice */}
          <div className="mt-8 rounded-xl bg-accent/10 border border-accent/25 p-4 text-center max-w-2xl mx-auto">
            <p className="text-xs sm:text-sm font-semibold text-primary">
              ⚠️ {t("process.measurementNotice")}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. COST ESTIMATOR TEASER CARD                                             */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-brass/40 bg-gradient-to-r from-surface to-surface-muted p-6 sm:p-10 shadow-card">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl text-center lg:text-left">
              <Badge variant="accent">{t("estimatorTeaser.badge")}</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
                {t("estimatorTeaser.title")}
              </h2>
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                {t("estimatorTeaser.subtitle")}
              </p>
              <p className="text-xs text-accent-dark font-medium pt-1">
                * {t("estimatorTeaser.disclaimer")}
              </p>
            </div>

            <div className="w-full sm:w-auto shrink-0">
              <Link href="/estimate">
                <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-md">
                  {t("estimatorTeaser.cta")} →
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. TESTIMONIALS (Strict Hard Rule: Render ONLY when approved records exist)*/}
      {/* ========================================================================= */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
              Client Reviews
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((test) => (
              <Card key={test.id} variant="outlined" className="p-6 space-y-3">
                <p className="text-sm text-text-muted leading-relaxed">&ldquo;{test.text}&rdquo;</p>
                <p className="text-xs font-bold text-primary">— {test.client}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. WHY CHOOSE US (4 Reasons Exclusively from Confirmed Facts)             */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-8 sm:mb-12">
          <Badge variant="outline">{t("whyChooseUs.badge")}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {t("whyChooseUs.title")}
          </h2>
          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
            {t("whyChooseUs.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Reason 1 */}
          <div className="rounded-xl border border-border bg-surface p-6 space-y-2">
            <div className="text-2xl font-black text-accent font-serif">01</div>
            <h3 className="text-base font-bold text-text">{t("whyChooseUs.r1Title")}</h3>
            <p className="text-xs text-text-muted leading-relaxed">{t("whyChooseUs.r1Desc")}</p>
          </div>

          {/* Reason 2 */}
          <div className="rounded-xl border border-border bg-surface p-6 space-y-2">
            <div className="text-2xl font-black text-accent font-serif">02</div>
            <h3 className="text-base font-bold text-text">{t("whyChooseUs.r2Title")}</h3>
            <p className="text-xs text-text-muted leading-relaxed">{t("whyChooseUs.r2Desc")}</p>
          </div>

          {/* Reason 3 */}
          <div className="rounded-xl border border-border bg-surface p-6 space-y-2">
            <div className="text-2xl font-black text-accent font-serif">03</div>
            <h3 className="text-base font-bold text-text">{t("whyChooseUs.r3Title")}</h3>
            <p className="text-xs text-text-muted leading-relaxed">{t("whyChooseUs.r3Desc")}</p>
          </div>

          {/* Reason 4 */}
          <div className="rounded-xl border border-border bg-surface p-6 space-y-2">
            <div className="text-2xl font-black text-accent font-serif">04</div>
            <h3 className="text-base font-bold text-text">{t("whyChooseUs.r4Title")}</h3>
            <p className="text-xs text-text-muted leading-relaxed">{t("whyChooseUs.r4Desc")}</p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. SERVICE AREAS (Districts + Statewide + Interstate Coverage)           */}
      {/* ========================================================================= */}
      <section className="bg-surface-muted/40 py-12 sm:py-16 border-y border-border/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-8">
            <Badge variant="outline">{t("coverage.badge")}</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
              {t("coverage.title")}
            </h2>
            <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto">
              {t("coverage.subtitle")}
            </p>
          </div>

          {/* Coverage Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
            {siteConfig.coverage.keyDistricts.map((district) => (
              <span
                key={district}
                className="inline-flex items-center rounded-lg bg-surface px-3 py-1.5 text-xs font-medium text-text border border-border shadow-2xs"
              >
                📍 {district}
              </span>
            ))}
            <span className="inline-flex items-center rounded-lg bg-accent/20 px-3.5 py-1.5 text-xs font-semibold text-primary border border-accent/40">
              ✓ {t("coverage.allDistricts")}
            </span>
            <span className="inline-flex items-center rounded-lg bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary border border-primary/20">
              ✓ {t("coverage.interstate")}
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. FAQ ACCORDION (Process-Based & Schema.org FAQPage Support)             */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-8 sm:mb-10">
          <Badge variant="outline">{t("faq.badge")}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {t("faq.title")}
          </h2>
          <p className="text-sm sm:text-base text-text-muted">{t("faq.subtitle")}</p>
          <p className="text-[11px] text-accent-dark font-medium italic">
            * {t("faq.draftNotice")}
          </p>
        </div>

        <Accordion
          items={accordionItems}
          allowMultiple={false}
          defaultOpenIds={["quote-process"]}
        />
      </section>

      {/* ========================================================================= */}
      {/* 11. FINAL CTA BAND & LEAD ENQUIRY FORM                                    */}
      {/* ========================================================================= */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8">
        <div className="space-y-3 text-center mb-6">
          <Badge variant="accent">{t("ctaForm.badge")}</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-primary">
            {t("ctaForm.title")}
          </h2>
          <p className="text-sm sm:text-base text-text-muted max-w-xl mx-auto">
            {t("ctaForm.subtitle")}
          </p>
        </div>

        <HomeEnquiryForm locale={locale} />
      </section>
    </div>
  );
}
