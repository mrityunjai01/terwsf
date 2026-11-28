import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/src/lib/articles";
import { EDITORIAL_AUTHORS } from "@/src/lib/authors";
import { site } from "@/src/lib/site";
import { CATEGORIES, categorySlug } from "@/src/lib/taxonomy";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publishedArticles = await getPublishedArticles();
  const latestUpdate = (articles: typeof publishedArticles) =>
    articles.reduce<Date | undefined>(
      (latest, article) =>
        !latest || article.updatedAt.getTime() > latest.getTime() ? article.updatedAt : latest,
      undefined,
    );
  const articles = publishedArticles.map((article) => ({
    url: `${site.url}/article/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  const categoryUrls = CATEGORIES.filter((category) =>
    publishedArticles.some((article) => article.categories.some((item) => item.name === category)),
  ).map((category) => ({
    url: `${site.url}/${categorySlug(category)}`,
    lastModified: latestUpdate(
      publishedArticles.filter((article) =>
        article.categories.some((item) => item.name === category),
      ),
    ),
    changeFrequency: "hourly" as const,
    priority: 0.8,
  }));
  const authorUrls = EDITORIAL_AUTHORS.filter((author) =>
    publishedArticles.some(
      (article) =>
        article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
    ),
  ).map((author) => ({
    url: `${site.url}/authors/${author.slug}`,
    lastModified: latestUpdate(
      publishedArticles.filter(
        (article) =>
          article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
      ),
    ),
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  return [
    {
      url: site.url,
      lastModified: latestUpdate(publishedArticles) ?? new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${site.url}/authors`,
      lastModified: latestUpdate(publishedArticles),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...categoryUrls,
    ...authorUrls,
    ...articles,
  ];
}
