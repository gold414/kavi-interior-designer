import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ProjectFilterBar } from "@/components/portfolio/project-filter-bar";
import { PortfolioProjectCard } from "@/components/portfolio/portfolio-project-card";
import { getPublicProjects } from "@/lib/db/projects";
import { constructMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return constructMetadata({
    title:
      locale === "ta"
        ? "திட்ட தொகுப்பு & புகைப்படங்கள் | கவி இன்டீரியர் டிசைனர் (30 ஆண்டுகள்)"
        : "Completed Projects & Portfolio | Kavi Interior Designer (30 Yrs Exp)",
    description:
      locale === "ta"
        ? "தமிழ்நாடு முழுவதும் வீடுகள், குடியிருப்புகள், அலுவலகங்கள் மற்றும் ஷோரூம்களுக்கு நாங்கள் செய்து முடித்த மாதிரி இன்டீரியர் திட்டங்கள்."
        : "Browse completed modular kitchens, wardrobes, TV units, false ceilings, and commercial interiors across Chennai, Coimbatore, Madurai, and Tamil Nadu.",
    locale: locale as "en" | "ta",
    path: "/projects",
  });
}

type ProjectsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    service?: string;
    propertyType?: string;
    city?: string;
    page?: string;
  }>;
};

export default async function ProjectsListingPage({ params, searchParams }: ProjectsPageProps) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;

  const page = parseInt(resolvedSearchParams.page || "1", 10) || 1;
  const limit = 6;

  const { projects, total, hasMore, totalPages } = getPublicProjects({
    service: resolvedSearchParams.service,
    propertyType: resolvedSearchParams.propertyType,
    city: resolvedSearchParams.city,
    page,
    limit,
  });

  const isTa = locale === "ta";

  const breadcrumbs = [
    { label: isTa ? "முகப்பு" : "Home", href: "/" },
    { label: isTa ? "திட்டங்கள்" : "Projects" },
  ];

  // Helper to build pagination link preserving other searchParams
  const getPageUrl = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (resolvedSearchParams.service) sp.set("service", resolvedSearchParams.service);
    if (resolvedSearchParams.propertyType)
      sp.set("propertyType", resolvedSearchParams.propertyType);
    if (resolvedSearchParams.city) sp.set("city", resolvedSearchParams.city);
    sp.set("page", targetPage.toString());
    return `/projects?${sp.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-8 sm:space-y-12">
      <Breadcrumbs items={breadcrumbs} />

      {/* Header Banner */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <Badge variant="accent">
          {isTa ? "30 ஆண்டுகால நேரடி களப் பணிகள்" : "30 Years of Craftsmanship"}
        </Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-primary tracking-tight">
          {isTa ? "எங்கள் திட்டங்களின் தொகுப்பு" : "Our Completed Projects"}
        </h1>
        <p className="text-sm sm:text-base text-text-muted leading-relaxed">
          {isTa
            ? "தமிழ்நாடு முழுவதும் வீடுகள், பிளாட்டுகள், அலுவலகங்கள் மற்றும் ஷோரூம்களுக்கு நாங்கள் செய்த மாதிரி மரவேலைகள் மற்றும் இன்டீரியர் அமைப்புகள்."
            : "Explore real room woodwork and design execution across Tamil Nadu. Filter by interior service, property type, or city."}
        </p>
      </div>

      {/* URL-Driven Filter Bar with Desktop Pills & Mobile Drawer */}
      <Suspense fallback={<div className="h-12 bg-stone-100 animate-pulse rounded-lg" />}>
        <ProjectFilterBar locale={locale} totalResults={total} />
      </Suspense>

      {/* Results Count & Active Status */}
      <div className="flex items-center justify-between text-xs text-text-muted border-b border-border/60 pb-2">
        <span>
          {isTa
            ? `மொத்தம் ${total} திட்டங்கள் (பக்கம் ${page} / ${totalPages})`
            : `Showing ${projects.length} of ${total} projects (Page ${page} of ${totalPages})`}
        </span>
        <span className="italic text-[11px] text-accent-dark">
          * {isTa ? "மாதிரி புகைப்படங்கள் (Sample Placeholders)" : "Sample projects (placeholders)"}
        </span>
      </div>

      {/* Project Cards Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, idx) => (
            <PortfolioProjectCard
              key={project.id}
              project={project}
              locale={locale}
              priority={idx < 3}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-3">
          <p className="text-base font-semibold text-text">
            {isTa ? "தேர்ந்தெடுக்கப்பட்ட வடிகட்டிகளுக்கு திட்டங்கள் இல்லை" : "No projects match these filters"}
          </p>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            {isTa
              ? "வேறு சேவைகள் அல்லது நகரங்களை தேர்ந்தெடுத்து பார்க்கவும்."
              : "Try adjusting or clearing your filters to see projects from other categories."}
          </p>
          <div className="pt-2">
            <Link href="/projects">
              <Button variant="secondary" size="md">
                {isTa ? "வடிகட்டிகளை நீக்கு" : "Reset All Filters"}
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Pagination Controls (Explicitly NO Infinite Scroll to Protect Footer Reachability) */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 border-t border-border">
          {page > 1 ? (
            <Link href={getPageUrl(page - 1)}>
              <Button variant="secondary" size="md">
                {isTa ? "← முந்தைய பக்கம்" : "← Previous Page"}
              </Button>
            </Link>
          ) : (
            <Button variant="secondary" size="md" disabled>
              {isTa ? "← முந்தைய பக்கம்" : "← Previous Page"}
            </Button>
          )}

          <span className="text-xs font-semibold text-text px-3 py-2 bg-surface-muted rounded-lg border border-border">
            {page} / {totalPages}
          </span>

          {hasMore ? (
            <Link href={getPageUrl(page + 1)}>
              <Button variant="secondary" size="md">
                {isTa ? "அடுத்த பக்கம் →" : "Next Page →"}
              </Button>
            </Link>
          ) : (
            <Button variant="secondary" size="md" disabled>
              {isTa ? "அடுத்த பக்கம் →" : "Next Page →"}
            </Button>
          )}
        </div>
      )}

      {/* Bottom Conversion Band */}
      <div className="rounded-2xl border border-brass/40 bg-surface-muted/60 p-6 sm:p-10 text-center space-y-3 max-w-3xl mx-auto shadow-card">
        <h2 className="text-2xl font-bold font-serif text-primary">
          {isTa
            ? "உங்கள் வீட்டிற்கும் இது போன்ற வடிவமைப்பு வேண்டுமா?"
            : "Want a Similar Transformation for Your Home?"}
        </h2>
        <p className="text-xs sm:text-sm text-text-muted max-w-xl mx-auto">
          {isTa
            ? "எங்கள் இலவச ஆன்லைன் மதிப்பீட்டுக் கருவி மூலம் உடனடி பட்ஜெட் வரம்பை அறியலாம்."
            : "Get a free pre-contact cost estimate or request a designer site measurement visit today."}
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/estimate">
            <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-md">
              {isTa ? "இலவச மதிப்பீடு பெறுக →" : "Get Free Estimate →"}
            </Button>
          </Link>
          <Link href="/services">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              {isTa ? "சேவைகளை பார்க்க →" : "Browse Services →"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
