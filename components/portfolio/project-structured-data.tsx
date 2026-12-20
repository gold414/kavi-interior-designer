import { siteConfig } from "@/lib/site-config";
import type { ProjectWithDetails } from "@/db/schema/projects";

type ProjectStructuredDataProps = {
  project: ProjectWithDetails;
  url: string;
  locale: string;
};

export function ProjectStructuredData({ project, url, locale }: ProjectStructuredDataProps) {
  const isTa = locale === "ta";

  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: isTa ? project.titleTa : project.title,
    description: isTa ? project.descriptionTa : project.description,
    url,
    creator: {
      "@type": "HomeAndConstructionBusiness",
      name: isTa ? siteConfig.nameTa : siteConfig.name,
      telephone: siteConfig.contact.phone,
      url: siteConfig.url,
    },
    locationCreated: {
      "@type": "Place",
      name: `${project.areaOrLocality}, ${project.city}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: project.city,
        addressRegion: "Tamil Nadu",
        addressCountry: "India",
      },
    },
    image: project.images.map((img) => ({
      "@type": "ImageObject",
      contentUrl: `${siteConfig.url}${img.url}`,
      caption: isTa ? img.captionTa : img.caption,
      description: img.altText,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
