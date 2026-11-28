import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getArticlesByCategory } from "@/src/lib/articles";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const articles = await getArticlesByCategory("Markets");
  return {
    title: "Markets news and analysis",
    description: "Reviewed coverage of markets, prices, rates, and investor-relevant developments.",
    alternates: { canonical: "/markets" },
    robots: { index: articles.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function MarketsPage() {
  const articles = await getArticlesByCategory("Markets");
  return (
    <CategoryPage
      category="Markets"
      description="Reviewed coverage of markets, prices, rates, and investor-relevant developments."
      articles={articles}
    />
  );
}
