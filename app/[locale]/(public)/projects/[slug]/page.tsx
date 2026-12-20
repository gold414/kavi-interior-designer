import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/site/breadcrumbs";
import { ProjectGalleryLightbox } from "@/components/portfolio/project-gallery-lightbox";
import { PortfolioProjectCard } from "@/components/portfolio/portfolio-project-card";
import { ProjectStructuredData } from "@/components/portfolio/project-structured-data";
import { ProjectViewTracker } from "@/components/portfolio/project-view-tracker";
import { HomeEnquiryForm } from "@/components/site/home-enquiry-form";
import {
  getPublicProjectBySlug,
  getRelatedProjects,
  getAllPublicProjectSlugs,
} from "@/lib/db/projects";
import { constructMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export async function generateStaticParams() {
  const slugs = getAllPublicProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const project = getPublicProjectBySlug(slug);

  if (!project) {
    return {};
  }

  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa
      ? `${project.titleTa} (${project.cityTa}) | கவி இன்டீரியர் டிசைனர்`
      : `${project.title} (${project.city}) | Kavi Interior Designer`,
    description: isTa ? project.descriptionTa : project.description,
    locale: locale as "en" | "ta",
    path: `/projects/${project.slug}`,
  });
}

type ProjectDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const PROPERTY_TYPE_NAMES: Record<string, { en: string; ta: string }> = {
  house: { en: "Independent House", ta: "தனி வீடு" },
  apartment: { en: "Apartment / Flat", ta: "அடுக்குமாடி பிளாட்" },
  office: { en: "Office", ta: "அலுவலகம்" },
  shop: { en: "Retail Shop", ta: "சில்லறை கடை" },
  showroom: { en: "Showroom", ta: "ஷோரூம்" },
};

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  const project = getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const isTa = locale === "ta";
  const currentUrl = `${siteConfig.url}/${locale}/projects/${project.slug}`;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isTa ? "முகப்பு" : "Home", href: "/" },
    { label: isTa ? "திட்டங்கள்" : "Projects", href: "/projects" },
    { label: isTa ? project.titleTa : project.title },
  ];

  const related = getRelatedProjects(project.slug, project.serviceIds, project.city, 3);

  const primaryService = project.serviceIds[0] || "residential";
  const propertyLabel = isTa
    ? PROPERTY_TYPE_NAMES[project.propertyType]?.ta || project.propertyType
    : PROPERTY_TYPE_NAMES[project.propertyType]?.en || project.propertyType;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-10 sm:space-y-16">
      {/* Schema.org JSON-LD */}
      <ProjectStructuredData project={project} url={currentUrl} locale={locale} />
      <ProjectViewTracker slug={project.slug} city={project.city} />

      <Breadcrumbs items={breadcrumbs} />

      {/* Project Header */}
      <div className="space-y-4 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">
            📍 {isTa ? project.areaOrLocalityTa : project.areaOrLocality},{" "}
            {isTa ? project.cityTa : project.city}
          </Badge>
          <Badge variant="outline">{propertyLabel}</Badge>
          {project.year && (
            <span className="text-xs text-text-muted font-medium bg-surface-muted px-2.5 py-1 rounded-md border border-border">
              Completed {project.year}
            </span>
          )}
          {project.scopeOrSize && (
            <span className="text-xs text-text-muted font-medium bg-surface-muted px-2.5 py-1 rounded-md border border-border">
              {isTa ? project.scopeOrSizeTa : project.scopeOrSize}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-serif text-primary tracking-tight leading-tight">
          {isTa ? project.titleTa : project.title}
        </h1>

        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {isTa ? project.descriptionTa : project.description}
        </p>
      </div>

      {/* Main Image Gallery Stage with Touch Swipe & Lightbox */}
      <ProjectGalleryLightbox
        images={project.images}
        locale={locale}
        projectTitle={isTa ? project.titleTa : project.title}
      />

      {/* Work Done & Materials Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Scope & Work Done */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary border-b border-border pb-3">
              {isTa ? "இத்திட்டத்தில் செய்யப்பட்ட பணிகள்" : "Work Done on This Project"}
            </h2>

            <ul className="space-y-2.5">
              {(isTa ? project.workDoneListTa : project.workDoneList).map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-text-muted">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent text-xs font-bold mt-0.5">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Materials Used (Marked as draft per client confirmation rule) */}
          {project.materialsUsed && project.materialsUsed.length > 0 && (
            <div className="rounded-2xl border border-brass/30 bg-surface p-6 sm:p-8 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold font-serif text-primary">
                  {isTa ? "பயன்படுத்தப்பட்ட பொருட்கள்" : "Materials & Hardware Used"}
                </h3>
                <Badge variant="outline" className="text-[10px]">
                  Draft verification
                </Badge>
              </div>

              <ul className="space-y-1.5 text-xs text-text-muted">
                {(isTa
                  ? project.materialsUsedTa || project.materialsUsed
                  : project.materialsUsed
                ).map((mat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{mat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Client Quote (Strictly conditional: rendered ONLY if approved) */}
          {project.clientQuote && project.clientQuote.isApproved && (
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-2">
              <p className="text-sm italic text-text leading-relaxed">
                &ldquo;{isTa ? project.clientQuote.quoteTa : project.clientQuote.quote}&rdquo;
              </p>
              <p className="text-xs font-bold text-primary">— {project.clientQuote.author}</p>
            </div>
          )}
        </div>

        {/* Right Column: Pre-filled Enquiry Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-brass/40 bg-surface p-6 shadow-card space-y-4">
            <Badge variant="accent">{isTa ? "இலவச மதிப்பீடு" : "Want Something Similar?"}</Badge>

            <h2 className="text-xl font-bold font-serif text-primary">
              {isTa
                ? "உங்கள் இடத்திற்கான செலவை அறியுங்கள்"
                : `Get a Free Estimate for ${isTa ? project.titleTa : project.title}`}
            </h2>

            <p className="text-xs text-text-muted leading-relaxed">
              {isTa
                ? "இத்திட்டத்தை மாதிரியாக கொண்டு உங்கள் இடத்திற்கு நேரடி தள அளவீடு மற்றும் விலைப்பட்டியல் பெற பதிவு செய்யுங்கள்."
                : "Reference this project to receive an itemized quote tailored to your exact floor plan and room measurements."}
            </p>

            <div className="pt-2">
              <HomeEnquiryForm locale={locale} defaultService={primaryService} />
            </div>
          </div>
        </div>
      </div>

      {/* Related Projects Section */}
      {related.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline">{isTa ? "தொடர்புடையவை" : "Related Work"}</Badge>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-primary mt-1">
                {isTa ? "இதே போன்ற பிற திட்டங்கள்" : "Similar Projects You May Like"}
              </h2>
            </div>
            <Link href="/projects">
              <Button variant="secondary" size="sm">
                {isTa ? "அனைத்து திட்டங்கள் →" : "All Projects →"}
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((rel) => (
              <PortfolioProjectCard key={rel.id} project={rel} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
