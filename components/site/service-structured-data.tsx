import { siteConfig } from "@/lib/site-config";
import type { BreadcrumbItem } from "@/components/site/breadcrumbs";
import type { ServiceFAQ } from "@/lib/services-data";

type ServiceStructuredDataProps = {
  serviceName: string;
  serviceDescription: string;
  url: string;
  breadcrumbs: BreadcrumbItem[];
  faqs?: ServiceFAQ[];
  locale: string;
};

/**
 * Injects rich Schema.org JSON-LD structured data for:
 * 1. Service schema (provider, serviceType, areaServed)
 * 2. BreadcrumbList schema
 * 3. FAQPage schema
 */
export function ServiceStructuredData({
  serviceName,
  serviceDescription,
  url,
  breadcrumbs,
  faqs = [],
  locale,
}: ServiceStructuredDataProps) {
  const isTa = locale === "ta";

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: serviceName,
    description: serviceDescription,
    url,
    provider: {
      "@type": "HomeAndConstructionBusiness",
      name: isTa ? siteConfig.nameTa : siteConfig.name,
      telephone: siteConfig.contact.phone,
      url: siteConfig.url,
      priceRange: "₹₹",
      areaServed: [
        {
          "@type": "AdministrativeArea",
          name: "Tamil Nadu",
        },
      ],
    },
    termsOfService: `${siteConfig.url}/privacy`,
    serviceType: "Interior Design & Woodwork",
  };

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.label,
      item: crumb.href ? `${siteConfig.url}/${locale}${crumb.href === "/" ? "" : crumb.href}` : url,
    })),
  };

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: isTa ? f.questionTa : f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: isTa ? f.answerTa : f.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
    </>
  );
}
