import Link from "next/link";
import { getVisibleArticles } from "@/src/lib/articles";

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
            <p className="meta">No stories published yet</p>
            <p>
              Published coverage will appear here when the PostgreSQL content repository is
              connected.
            </p>
          </div>
        </section>
        {lead && (
          <section className="story-grid">
            <Link className="story-card" href={`/article/${lead.slug}`}>
              <div className="eyebrow">{lead.category}</div>
              <h2>{lead.title}</h2>
              <p>{lead.dek}</p>
              <div className="meta">
                {lead.writtenBy.name} ·{" "}
                {lead.publishedAt
                  ? lead.publishedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Unpublished"}
              </div>
            </Link>
            {rest.map((article) => (
              <Link className="story-card" href={`/article/${article.slug}`} key={article.id}>
                <div className="eyebrow">{article.category}</div>
                <h2>{article.title}</h2>
                <p>{article.dek}</p>
                <div className="meta">
                  {article.writtenBy.name} ·{" "}
                  {article.publishedAt
                    ? article.publishedAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Unpublished"}
                </div>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
