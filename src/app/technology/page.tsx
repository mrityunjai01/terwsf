import type { Metadata } from "next";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getArticlesByCategory } from "@/src/lib/articles";

export const metadata: Metadata = {
  title: "Technology",
  description: "Reviewed coverage of technology companies, platforms, and industry change.",
  alternates: { canonical: "/technology" },
};

export const revalidate = 300;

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
