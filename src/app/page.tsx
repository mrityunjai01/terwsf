import Link from "next/link";
import { getArticleDisplayTitle } from "@/src/lib/articles";
import { getCachedVisibleArticles } from "@/src/lib/cached-articles";
import { CATEGORIES, CATEGORY_DESCRIPTIONS, categorySlug } from "@/src/lib/taxonomy";

export const revalidate = 120;

export default async function HomePage() {
  const articles = await getCachedVisibleArticles();
  const [lead, ...rest] = articles;
  return (
    <main className="page">
      <div className="container">
        <section className="lead">
          <div className="lead-copy">
            <div className="eyebrow">Finance news</div>
            <h1>Finance news, without the noise.</h1>
            <p className="dek">
              Carefully sourced coverage of the forces moving markets, companies, and technology.
            </p>
          </div>
          <div>
            {articles.length === 0 ? (
              <>
                <p className="meta">No stories published yet</p>
                <p>Published coverage will appear here when reviewed stories are published.</p>
              </>
            ) : (
              <>
                <p className="meta">Latest reviewed coverage</p>
                <p>Browse the latest published reporting by story or category.</p>
              </>
            )}
          </div>
        </section>
        <nav className="category-nav" aria-label="Browse coverage">
          {CATEGORIES.map((category) => (
            <Link className="category-link" href={`/${categorySlug(category)}`} key={category}>
              <span className="eyebrow">{category}</span>
              <span>{CATEGORY_DESCRIPTIONS[category]}</span>
            </Link>
          ))}
        </nav>
        {lead && (
          <section className="story-grid">
            <article className="story-card">
              <div className="eyebrow">
                <Link href={`/${categorySlug(lead.category)}`}>{lead.category}</Link>
              </div>
              <h2>
                <Link href={`/article/${lead.slug}`}>{getArticleDisplayTitle(lead)}</Link>
              </h2>
              <p>{lead.dek}</p>
              <div className="meta">
                <Link href={`/authors/${lead.writtenBy.slug}`}>{lead.writtenBy.name}</Link> ·{" "}
                {lead.publishedAt
                  ? lead.publishedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Unpublished"}
              </div>
            </article>
            {rest.map((article) => (
              <article className="story-card" key={article.id}>
                <div className="eyebrow">
                  <Link href={`/${categorySlug(article.category)}`}>{article.category}</Link>
                </div>
                <h2>
                  <Link href={`/article/${article.slug}`}>{getArticleDisplayTitle(article)}</Link>
                </h2>
                <p>{article.dek}</p>
                <div className="meta">
                  <Link href={`/authors/${article.writtenBy.slug}`}>{article.writtenBy.name}</Link>{" "}
                  ·{" "}
                  {article.publishedAt
                    ? article.publishedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Unpublished"}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
