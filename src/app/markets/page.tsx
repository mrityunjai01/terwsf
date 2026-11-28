import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getArticlesByCategory } from "@/src/lib/articles";

export const metadata: Metadata = {
  title: "Markets",
  description: "Reviewed coverage of markets, prices, rates, and investor-relevant developments.",
  alternates: { canonical: "/markets" },
};

export const revalidate = 300;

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
