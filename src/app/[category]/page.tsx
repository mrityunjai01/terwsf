import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/src/app/_components/category-page";
import { getCachedArticlesByCategory } from "@/src/lib/cached-articles";
import { site } from "@/src/lib/site";
import { CATEGORIES, categorySlug } from "@/src/lib/taxonomy";
import type { Article } from "@/src/types/article";

type Props = { params: Promise<{ category: string }> };

function categoryFromSlug(slug: string): Article["category"] | undefined {
  return CATEGORIES.find((category) => categorySlug(category) === slug);
}

export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };

  const articles = await getCachedArticlesByCategory(category);
  return {
    title: `${category} news and analysis`,
    description: `Reviewed coverage of ${category.toLowerCase()}, market developments, and relevant analysis.`,
    alternates: { canonical: `${site.url}/${slug}` },
    robots: {
      index: articles.length > 0,
      follow: true,
      "max-image-preview": "large",
    },
  };
}

export default async function CategoryRoute({ params }: Props) {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();

  const articles = await getCachedArticlesByCategory(category);
  return (
    <CategoryPage
      category={category}
      description={`Reviewed coverage of ${category.toLowerCase()}, market developments, and relevant analysis.`}
      articles={articles}
    />
  );
}
