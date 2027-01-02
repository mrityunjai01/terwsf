import { getCachedPublishedArticles } from "@/src/lib/cached-articles";
import { getAuthors } from "@/src/lib/authors";
import { site } from "@/src/lib/site";
import { CATEGORIES, categorySlug } from "@/src/lib/taxonomy";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function latestUpdate(articles: Awaited<ReturnType<typeof getCachedPublishedArticles>>) {
  return articles.reduce<Date | undefined>(
    (latest, article) =>
      !latest || article.updatedAt.getTime() > latest.getTime() ? article.updatedAt : latest,
    undefined,
  );
}

export async function GET() {
  const publishedArticles = await getCachedPublishedArticles();
  const authors = await getAuthors();
  const allLastModified = latestUpdate(publishedArticles) ?? new Date();
  const entries = [
    { url: site.url, lastModified: allLastModified, changeFrequency: "hourly", priority: "1.0" },
    ...[
      "about",
      "editorial-standards",
      "corrections",
      "disclosures",
      "contact",
      "privacy-policy",
      "terms",
    ].map((slug) => ({
      url: `${site.url}/${slug}`,
      lastModified: allLastModified,
      changeFrequency: "monthly",
      priority: "0.4",
    })),
    {
      url: `${site.url}/authors`,
      lastModified: allLastModified,
      changeFrequency: "weekly",
      priority: "0.6",
    },
    {
      url: `${site.url}/market-pulse`,
      lastModified: allLastModified,
      changeFrequency: "hourly",
      priority: "0.7",
    },
    ...CATEGORIES.filter((category) =>
      publishedArticles.some((article) =>
        article.categories.some((item) => item.name === category),
      ),
    ).map((category) => ({
      url: `${site.url}/${categorySlug(category)}`,
      lastModified:
        latestUpdate(
          publishedArticles.filter((article) =>
            article.categories.some((item) => item.name === category),
          ),
        ) ?? allLastModified,
      changeFrequency: "hourly",
      priority: "0.8",
    })),
    ...authors
      .filter((author) =>
        publishedArticles.some(
          (article) =>
            article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
        ),
      )
      .map((author) => ({
        url: `${site.url}/authors/${author.slug}`,
        lastModified:
          latestUpdate(
            publishedArticles.filter(
              (article) =>
                article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
            ),
          ) ?? allLastModified,
        changeFrequency: "weekly",
        priority: "0.5",
      })),
    ...publishedArticles.map((article) => ({
      url: `${site.url}/article/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "daily",
      priority: "0.8",
    })),
  ];
  const urls = entries
    .map(
      (entry) =>
        `<url><loc>${escapeXml(entry.url)}</loc><lastmod>${entry.lastModified.toISOString()}</lastmod><changefreq>${entry.changeFrequency}</changefreq><priority>${entry.priority}</priority></url>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
