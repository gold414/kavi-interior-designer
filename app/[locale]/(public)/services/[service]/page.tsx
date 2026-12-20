import { notFound } from "next/navigation";
import { ServicePageTemplate } from "@/components/site/service-page-template";
import { getAllServiceSlugs, getServiceContent } from "@/lib/services-data";
import { constructMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const slugs = getAllServiceSlugs();
  return slugs.map((service) => ({ service }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; service: string }>;
}) {
  const { locale, service: serviceSlug } = await params;
  const service = getServiceContent(serviceSlug);

  if (!service) {
    return {};
  }

  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? service.metaTitleTa : service.metaTitle,
    description: isTa ? service.metaDescriptionTa : service.metaDescription,
    locale: locale as "en" | "ta",
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; service: string }>;
}) {
  const { locale, service: serviceSlug } = await params;
  const service = getServiceContent(serviceSlug);

  if (!service) {
    notFound();
  }

  return (
    <div className="py-2 sm:py-6">
      <ServicePageTemplate service={service} locale={locale} />
    </div>
  );
}
