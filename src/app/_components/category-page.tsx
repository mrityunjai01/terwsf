import Link from "next/link";
import type { Article } from "@/src/types/article";
import { getArticleDisplayTitle } from "@/src/lib/articles";
import { site } from "@/src/lib/site";
import { categorySlug } from "@/src/lib/taxonomy";

type Props = {
  category: Article["category"];
  description: string;
  articles: Article[];
};

export function CategoryPage({ category, description, articles }: Props) {
  const slug = categorySlug(category);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: category, item: `${site.url}/${slug}` },
    ],
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: articles.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: getArticleDisplayTitle(article),
      url: `${site.url}/article/${article.slug}`,
    })),
  };

  return (
    <main className="page">
      <div className="container">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>{category}</span>
        </nav>
        <header className="category-header">
          <div className="eyebrow">{category}</div>
          <h1>{category} news and analysis</h1>
          <p className="dek">{description}</p>
        </header>
        {articles.length > 0 ? (
          <section className="story-grid" aria-label={`${category} articles`}>
            {articles.map((article) => (
              <article className="story-card" key={article.id}>
                <div className="eyebrow">
                  <Link href={`/${categorySlug(article.category)}`}>{article.category}</Link>
                </div>
                <h2>
                  <Link href={`/article/${article.slug}`}>{getArticleDisplayTitle(article)}</Link>
                </h2>
                <p>{article.dek}</p>
                <div className="meta">
                  {article.articleType} · Written by{" "}
                  <Link href={`/authors/${article.writtenBy.slug}`}>{article.writtenBy.name}</Link>{" "}
                  · Reviewed by{" "}
                  <Link href={`/authors/${article.reviewedBy.slug}`}>
                    {article.reviewedBy.name}
                  </Link>{" "}
                  ·{" "}
                  {article.publishedAt
                    ? article.publishedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Unpublished preview"}
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="category-empty" aria-live="polite">
            <h2>No published {category.toLowerCase()} stories yet</h2>
            <p>New, reviewed coverage will appear here when it is published.</p>
          </section>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      </div>
    </main>
  );
}
