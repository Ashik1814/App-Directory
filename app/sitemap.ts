import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 600;

const LEGAL_PATHS = ["about", "contact", "privacy-policy", "terms", "dmca"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const { apps, categories } = await getSitemapData();
  const now = new Date();

  const core: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${siteUrl}/apps`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/games`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/categories`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];

  const legal: MetadataRoute.Sitemap = LEGAL_PATHS.map((path) => ({
    url: `${siteUrl}/${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.3,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${siteUrl}/category/${category.slug}`,
    lastModified: category.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const appEntries: MetadataRoute.Sitemap = apps.flatMap((app) => [
    {
      url: `${siteUrl}/apps/${app.slug}`,
      lastModified: app.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/apps/${app.slug}/download`,
      lastModified: app.updatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ]);

  return [...core, ...categoryEntries, ...appEntries, ...legal];
}
