import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { SERVICES_DATA } from "@/lib/services-data";
import { CITIES_DATA } from "@/lib/location-data";
import { getAllPublicProjectSlugs } from "@/lib/db/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const locales = ["en", "ta"] as const;

  const staticPaths = [
    { path: "", freq: "weekly" as const, priority: 1.0 },
    { path: "/services", freq: "weekly" as const, priority: 0.9 },
    { path: "/projects", freq: "weekly" as const, priority: 0.9 },
    { path: "/estimate", freq: "monthly" as const, priority: 0.9 },
    { path: "/design-ideas", freq: "monthly" as const, priority: 0.85 },
    { path: "/kitchen-3d", freq: "monthly" as const, priority: 0.75 },
    { path: "/about", freq: "monthly" as const, priority: 0.8 },
    { path: "/contact", freq: "monthly" as const, priority: 0.9 },
    { path: "/privacy", freq: "yearly" as const, priority: 0.4 },
  ];

  // Add all 7 confirmed service pages and top regional city pages
  const servicePaths = Object.keys(SERVICES_DATA).flatMap((slug) => [
    { path: `/services/${slug}`, freq: "monthly" as const, priority: 0.85 },
    ...Object.keys(CITIES_DATA).map((city) => ({
      path: `/services/${slug}/${city}`,
      freq: "monthly" as const,
      priority: 0.75,
    })),
  ]);

  // Add published & permitted portfolio project pages only
  const projectPaths = getAllPublicProjectSlugs().map((slug) => ({
    path: `/projects/${slug}`,
    freq: "monthly" as const,
    priority: 0.8,
  }));

  const allRoutes = [...staticPaths, ...servicePaths, ...projectPaths];
  const entries: MetadataRoute.Sitemap = [];

  for (const item of allRoutes) {
    for (const locale of locales) {
      entries.push({
        url: `${siteConfig.url}/${locale}${item.path}`,
        lastModified: new Date(),
        changeFrequency: item.freq,
        priority: item.priority,
        alternates: {
          languages: {
            en: `${siteConfig.url}/en${item.path}`,
            ta: `${siteConfig.url}/ta${item.path}`,
            "x-default": `${siteConfig.url}/en${item.path}`,
          },
        },
      });
    }
  }

  return entries;
}
