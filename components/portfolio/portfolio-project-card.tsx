import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ProjectWithDetails } from "@/db/schema/projects";
import { cn } from "@/lib/utils";

type PortfolioProjectCardProps = {
  project: ProjectWithDetails;
  locale: string;
  priority?: boolean;
  className?: string;
};

const PROPERTY_TYPE_LABELS: Record<string, { en: string; ta: string }> = {
  house: { en: "Independent House", ta: "தனி வீடு" },
  apartment: { en: "Apartment / Flat", ta: "அடுக்குமாடி பிளாட்" },
  office: { en: "Office", ta: "அலுவலகம்" },
  shop: { en: "Retail Shop", ta: "சில்லறை கடை" },
  showroom: { en: "Showroom", ta: "ஷோரூம்" },
};

const SERVICE_LABELS: Record<string, { en: string; ta: string }> = {
  "modular-kitchen": { en: "Modular Kitchen", ta: "மாடுலர் கிச்சன்" },
  wardrobes: { en: "Wardrobes & Lofts", ta: "வார்ட்ரோப்" },
  "tv-unit": { en: "TV Unit & Showcase", ta: "டிவி ஷோகேஸ்" },
  "false-ceiling": { en: "False Ceiling", ta: "சீலிங்" },
  residential: { en: "Residential", ta: "குடியிருப்பு" },
  commercial: { en: "Commercial", ta: "வணிகம்" },
  painting: { en: "Painting", ta: "பெயிண்டிங்" },
};

export function PortfolioProjectCard({ project, locale, className }: PortfolioProjectCardProps) {
  const isTa = locale === "ta";
  const primaryService = project.serviceIds[0] || "residential";
  const serviceLabel = isTa
    ? SERVICE_LABELS[primaryService]?.ta || primaryService
    : SERVICE_LABELS[primaryService]?.en || primaryService;

  const propertyTypeLabel = isTa
    ? PROPERTY_TYPE_LABELS[project.propertyType]?.ta || project.propertyType
    : PROPERTY_TYPE_LABELS[project.propertyType]?.en || project.propertyType;

  return (
    <Card
      variant="outlined"
      interactive
      className={cn("group flex flex-col justify-between overflow-hidden", className)}
    >
      <Link href={`/projects/${project.slug}`} className="block focus-visible:outline-none">
        {/* Cover Image Container — Fixed 4:3 Aspect Ratio for zero CLS */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-[#F5EBE1] to-[#D9C4B0] overflow-hidden">
          {project.coverImage?.url ? (
            <Image
              src={project.coverImage.url}
              alt={project.coverImage.altText || (isTa ? project.titleTa : project.title)}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-text-muted">
              <svg
                className="h-10 w-10 mb-2 opacity-40 text-primary transition-transform duration-200 group-hover:scale-105"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                />
              </svg>
              <Badge variant="outline" className="bg-surface/80 text-[10px] mb-1">
                Sample project (placeholder)
              </Badge>
              <span className="text-xs font-semibold text-text line-clamp-1">
                {isTa ? project.titleTa : project.title}
              </span>
            </div>
          )}

          {/* Sample project placeholder badge */}
          <div className="absolute bottom-2.5 right-2.5">
            <span className="bg-black/65 text-white border border-white/20 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
              Sample project (placeholder)
            </span>
          </div>

          {/* Service badge overlay */}
          <div className="absolute top-3 left-3">
            <Badge variant="accent" className="text-[11px] shadow-xs">
              {serviceLabel}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span className="font-medium text-accent-dark">
              📍 {isTa ? project.areaOrLocalityTa : project.areaOrLocality},{" "}
              {isTa ? project.cityTa : project.city}
            </span>
            <span className="text-[11px] bg-surface-muted px-2 py-0.5 rounded-full border border-border">
              {propertyTypeLabel}
            </span>
          </div>

          <h3 className="text-base font-bold font-serif text-primary group-hover:text-primary-dark transition-colors duration-150 line-clamp-2">
            {isTa ? project.titleTa : project.title}
          </h3>

          <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
            {isTa ? project.descriptionTa : project.description}
          </p>
        </div>
      </Link>

      {/* Footer details */}
      <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-border/60 text-xs text-text-muted">
        <span>
          {project.scopeOrSize
            ? isTa
              ? project.scopeOrSizeTa
              : project.scopeOrSize
            : "30 Yrs Exp"}
        </span>
        <Link
          href={`/projects/${project.slug}`}
          className="font-semibold text-primary group-hover:underline inline-flex items-center gap-1"
        >
          <span>{isTa ? "விபரம்" : "View"}</span>
          <span>→</span>
        </Link>
      </div>
    </Card>
  );
}
