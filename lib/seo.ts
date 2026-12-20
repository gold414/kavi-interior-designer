import type { Metadata } from "next";
import { siteConfig } from "./site-config";

type MetadataOptions = {
  title?: string;
  description?: string;
  locale?: "en" | "ta";
  path?: string;
  image?: string;
  noIndex?: boolean;
};

/**
 * Builds localized, search-engine-optimized Metadata for Next.js App Router pages.
 */
export function constructMetadata({
  title,
  description,
  locale = "en",
  path = "",
  image = "/images/og-default.jpg",
  noIndex = false,
}: MetadataOptions = {}): Metadata {
  const isTa = locale === "ta";
  const defaultTitle = isTa
    ? `${siteConfig.nameTa} — 30 ஆண்டுகால இன்டீரியர் டிசைன் அனுபவம்`
    : `${siteConfig.name} — 30 Years of Interior Design Excellence`;

  const defaultDescription = isTa
    ? "தமிழ்நாடு முழுவதும் வீடுகள், அலுவலகங்கள் மற்றும் வணிக இடங்களுக்கு சிறந்த இன்டீரியர் டிசைன் சேவைகள். மாடுலர் சமையலறை, வார்ட்ரோப்கள், போலி கூரை, பெயிண்டிங்."
    : "Expert residential & commercial interior design in Tamil Nadu with 30 years experience. Modular kitchens, wardrobes, false ceilings, TV units, and painting.";

  const pageTitle = title
    ? `${title} | ${isTa ? siteConfig.nameTa : siteConfig.name}`
    : defaultTitle;
  const pageDescription = description || defaultDescription;
  const canonicalUrl = `${siteConfig.url}/${locale}${path}`;

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${siteConfig.url}/en${path}`,
        ta: `${siteConfig.url}/ta${path}`,
        "x-default": `${siteConfig.url}/en${path}`,
      },
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: canonicalUrl,
      siteName: isTa ? siteConfig.nameTa : siteConfig.name,
      locale: isTa ? "ta_IN" : "en_IN",
      alternateLocale: isTa ? "en_IN" : "ta_IN",
      type: "website",
      images: [
        {
          url: image.startsWith("http") ? image : `${siteConfig.url}${image}`,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} Interior Design Showcase`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [image.startsWith("http") ? image : `${siteConfig.url}${image}`],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}
