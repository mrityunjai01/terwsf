import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getCachedArticlesByCategory } from "@/src/lib/cached-articles";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const articles = await getCachedArticlesByCategory("Markets");
  return {
    title: "Markets news and analysis",
    description: "Reviewed coverage of markets, prices, rates, and investor-relevant developments.",
    alternates: { canonical: "/markets" },
    robots: { index: articles.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function MarketsPage() {
  const articles = await getCachedArticlesByCategory("Markets");
  return (
    <CategoryPage
      category="Markets"
      description="Reviewed coverage of markets, prices, rates, and investor-relevant developments."
      articles={articles}
    />
  );
}
