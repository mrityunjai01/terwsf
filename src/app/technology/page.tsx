import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getCachedArticlesByCategory } from "@/src/lib/cached-articles";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const articles = await getCachedArticlesByCategory("Technology");
  return {
    title: "Technology news and analysis",
    description: "Reviewed coverage of technology companies, platforms, and industry change.",
    alternates: { canonical: "/technology" },
    robots: { index: articles.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function TechnologyPage() {
  const articles = await getCachedArticlesByCategory("Technology");
  return (
    <CategoryPage
      category="Technology"
      description="Reviewed coverage of technology companies, platforms, and industry change."
      articles={articles}
    />
  );
}
