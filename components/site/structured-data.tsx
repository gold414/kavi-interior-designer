import { siteConfig } from "@/lib/site-config";

/**
 * LocalBusiness / ProfessionalService Schema.org JSON-LD structured data.
 * Adheres strictly to confirmed facts:
 * - 30 years experience
 * - Tamil Nadu and neighbouring states coverage
 * - 7 verified interior services
 * - Flagged placeholders for unverified address
 */
export function StructuredData({ locale = "en" }: { locale?: "en" | "ta" }) {
  const isTa = locale === "ta";

  const schema = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${siteConfig.url}/#business`,
    name: isTa ? siteConfig.nameTa : siteConfig.name,
    description: isTa ? siteConfig.taglineTa : siteConfig.tagline,
    url: siteConfig.url,
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    priceRange: "₹₹",
    areaServed: [
      {
        "@type": "State",
        name: "Tamil Nadu",
      },
      ...siteConfig.coverage.keyDistricts.map((city) => ({
        "@type": "City",
        name: city,
      })),
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: isTa ? "இன்டீரியர் டிசைன் சேவைகள்" : "Interior Design Services",
      itemListElement: siteConfig.services.map((service, index) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: isTa ? service.nameTa : service.name,
        },
        position: index + 1,
      })),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "[BUSINESS ADDRESS LINE 1 - PLACEHOLDER]",
      addressLocality: "[CITY / DISTRICT - PLACEHOLDER]",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    knowsAbout: [
      "Modular Kitchen Design",
      "Wardrobes & Lofts",
      "Residential Interior Design",
      "Commercial Showrooms & Offices",
      "False Ceiling Installation",
      "TV Unit & Showcase Woodwork",
      "Interior & Exterior Painting",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
