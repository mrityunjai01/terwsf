import Link from "next/link";
import type { Article } from "@/src/types/article";

type Props = {
  category: Article["category"];
  description: string;
  articles: Article[];
};

export function CategoryPage({ category, description, articles }: Props) {
  const slug = category.toLowerCase();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: category, item: `/${slug}` },
    ],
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
              <Link className="story-card" href={`/article/${article.slug}`} key={article.id}>
                <div className="eyebrow">{article.category}</div>
                <h2>{article.title}</h2>
                <p>{article.dek}</p>
                <div className="meta">
                  Written by {article.writtenBy.name} ·{" "}
                  {article.publishedAt
                    ? article.publishedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Unpublished preview"}
                </div>
              </Link>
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
      </div>
    </main>
  );
}
