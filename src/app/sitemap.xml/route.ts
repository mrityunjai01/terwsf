import { getPublishedArticles } from "@/src/lib/articles";
import { site } from "@/src/lib/site";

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
  const xml = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${escapeXml(`${site.url}/sitemap-pages.xml`)}</loc><lastmod>${new Date().toISOString()}</lastmod></sitemap><sitemap><loc>${escapeXml(`${site.url}/news-sitemap.xml`)}</loc><lastmod>${new Date().toISOString()}</lastmod></sitemap></sitemapindex>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
