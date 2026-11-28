import { getPublishedArticles } from "@/src/lib/articles";
import { site } from "@/src/lib/site";
import type { Article } from "@/src/types/article";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  let articles: Article[] = [];
  try {
    articles = (await getPublishedArticles())
      .filter((article) => article.publishedAt !== null && article.publishedAt.getTime() >= cutoff)
      .slice(0, 1000);
  } catch (error) {
    console.error("Unable to load articles for the news sitemap", error);
  }
  const urls = articles
    .map((article) => {
      const publishedAt = article.publishedAt;
      if (!publishedAt) return "";
      return `<url><loc>${escapeXml(`${site.url}/article/${article.slug}`)}</loc><lastmod>${article.updatedAt.toISOString()}</lastmod><news:news><news:publication><news:name>${escapeXml(site.name)}</news:name><news:language>en</news:language></news:publication><news:publication_date>${publishedAt.toISOString()}</news:publication_date><news:title>${escapeXml(article.title)}</news:title></news:news></url>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
