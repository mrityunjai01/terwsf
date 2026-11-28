import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getArticlesByCategory } from "@/src/lib/articles";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const articles = await getArticlesByCategory("Technology");
  return {
    title: "Technology news and analysis",
    description: "Reviewed coverage of technology companies, platforms, and industry change.",
    alternates: { canonical: "/technology" },
    robots: { index: articles.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function TechnologyPage() {
  const articles = await getArticlesByCategory("Technology");
  return (
    <CategoryPage
      category="Technology"
      description="Reviewed coverage of technology companies, platforms, and industry change."
      articles={articles}
    />
  );
}
