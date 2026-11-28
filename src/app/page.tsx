import Link from "next/link";
import { getVisibleArticles } from "@/src/lib/articles";
import { categorySlug } from "@/src/lib/taxonomy";

export const revalidate = 300;

export default async function HomePage() {
  const articles = await getVisibleArticles();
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
          <Link className="category-link" href="/markets">
            <span className="eyebrow">Markets</span>
            <span>Prices, rates, and market-moving developments</span>
          </Link>
          <Link className="category-link" href="/technology">
            <span className="eyebrow">Technology</span>
            <span>Companies, platforms, and industry change</span>
          </Link>
        </nav>
        {lead && (
          <section className="story-grid">
            <article className="story-card">
              <div className="eyebrow">
                <Link href={`/${categorySlug(lead.category)}`}>{lead.category}</Link>
              </div>
              <h2>
                <Link href={`/article/${lead.slug}`}>{lead.title}</Link>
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
                  <Link href={`/article/${article.slug}`}>{article.title}</Link>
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
