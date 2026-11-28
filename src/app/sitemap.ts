import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/src/lib/articles";
import { site } from "@/src/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = (await getPublishedArticles()).map((article) => ({
    url: `${site.url}/article/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [
    { url: site.url, lastModified: new Date(), changeFrequency: "hourly", priority: 1 },
    { url: `${site.url}/markets`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${site.url}/technology`, changeFrequency: "hourly", priority: 0.8 },
    ...articles,
  ];
}
