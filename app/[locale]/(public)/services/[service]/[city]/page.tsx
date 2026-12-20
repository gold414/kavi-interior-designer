import { notFound } from "next/navigation";
import { LocationPageTemplate } from "@/components/site/location-page-template";
import { getAllServiceSlugs, getServiceContent } from "@/lib/services-data";
import { getAllCitySlugs, getCityData } from "@/lib/location-data";
import { constructMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const serviceSlugs = getAllServiceSlugs();
  const citySlugs = getAllCitySlugs();

  const params: Array<{ service: string; city: string }> = [];

  for (const service of serviceSlugs) {
    for (const city of citySlugs) {
      params.push({ service, city });
    }
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; service: string; city: string }>;
}) {
  const { locale, service: serviceSlug, city: citySlug } = await params;
  const service = getServiceContent(serviceSlug);
  const city = getCityData(citySlug);

  if (!service || !city) {
    return {};
  }

  const isTa = locale === "ta";

  const title = isTa
    ? `${city.nameTa} நகரில் ${service.shortNameTa} வடிவமைப்பு | கவி இன்டீரியர்`
    : `${service.title} in ${city.name} | Kavi Interior Designer`;

  const description = isTa
    ? `${city.nameTa} மற்றும் சுற்றுவட்டார பகுதிகளில் ${service.titleTa}. நேரடி அளவீடு மூலம் துல்லியமான விலைப்பட்டியல். 30 ஆண்டுகள் அனுபவம்.`
    : `Custom ${service.title} in ${city.name}. Local site measurement and itemized quotations across ${city.neighborhoods.slice(0, 4).join(", ")}. 30 years experience.`;

  return constructMetadata({
    title,
    description,
    locale: locale as "en" | "ta",
    path: `/services/${service.slug}/${city.slug}`,
  });
}

export default async function LocationServicePage({
  params,
}: {
  params: Promise<{ locale: string; service: string; city: string }>;
}) {
  const { locale, service: serviceSlug, city: citySlug } = await params;
  const service = getServiceContent(serviceSlug);
  const city = getCityData(citySlug);

  if (!service || !city) {
    notFound();
  }

  return (
    <div className="py-2 sm:py-6">
      <LocationPageTemplate service={service} city={city} locale={locale} />
    </div>
  );
}
