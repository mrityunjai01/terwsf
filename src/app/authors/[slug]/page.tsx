import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleDisplayTitle } from "@/src/lib/articles";
import { getAuthorBySlug, getAuthors } from "@/src/lib/authors";
import { getCachedPublishedArticles } from "@/src/lib/cached-articles";
import { site } from "@/src/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateStaticParams() {
  return (await getAuthors()).map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return { title: "Author not found", robots: { index: false, follow: false } };

  const articles = (await getCachedPublishedArticles()).filter(
    (article) => article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
  );
  const url = `${site.url}/authors/${author.slug}`;
  return {
    title: author.name,
    description: author.bio,
    alternates: { canonical: url },
    robots: { index: articles.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const articles = (await getCachedPublishedArticles()).filter(
    (article) => article.writtenBy.slug === author.slug || article.reviewedBy.slug === author.slug,
  );
  const writtenCount = articles.filter((article) => article.writtenBy.slug === author.slug).length;
  const authorJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: author.name,
    description: author.bio,
    url: `${site.url}/authors/${author.slug}`,
    ...(author.credentials ? { hasCredential: author.credentials } : {}),
    ...(author.expertise ? { knowsAbout: author.expertise } : {}),
    ...(author.location ? { homeLocation: author.location } : {}),
  };

  return (
    <main className="page">
      <div className="container">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
          <Link href="/authors">Authors</Link> <span aria-hidden="true">/</span>{" "}
          <span>{author.name}</span>
        </nav>
        <section className="author-profile">
          <div className="eyebrow">Editorial contributor</div>
          <h1>{author.name}</h1>
          <p className="dek">{author.bio}</p>
          {author.credentials && (
            <p>
              <strong>Credentials:</strong> {author.credentials}
            </p>
          )}
          {author.expertise && (
            <p>
              <strong>Expertise:</strong> {author.expertise}
            </p>
          )}
          {author.location && (
            <p>
              <strong>Location:</strong> {author.location}
            </p>
          )}
          <p className="meta">
            {writtenCount} {writtenCount === 1 ? "article" : "articles"} written · {articles.length}{" "}
            {articles.length === 1 ? "article" : "articles"} contributed
          </p>
        </section>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(authorJsonLd) }}
        />

        <section className="author-work" aria-labelledby="author-work-heading">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Published work</div>
              <h2 id="author-work-heading">Coverage by {author.name}</h2>
            </div>
          </div>
          {articles.length > 0 ? (
            <div className="story-grid">
              {articles.map((article) => (
                <Link className="story-card" href={`/article/${article.slug}`} key={article.id}>
                  <div className="eyebrow">{article.category}</div>
                  <h3>{getArticleDisplayTitle(article)}</h3>
                  <p>{article.dek}</p>
                  <div className="meta">
                    {article.writtenBy.slug === author.slug ? "Written by" : "Reviewed by"} ·{" "}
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
            </div>
          ) : (
            <div className="admin-empty">
              <h2>Published work is coming soon</h2>
              <p>This author profile will list verified published coverage when it is available.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
