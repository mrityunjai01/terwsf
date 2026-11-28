import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EDITORIAL_AUTHORS } from "@/src/lib/authors";
import { getArticlesByAuthor } from "@/src/lib/articles";
import { includeUnpublishedInDevelopment } from "@/src/lib/content-config";
import { site } from "@/src/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

function findAuthor(slug: string) {
  return EDITORIAL_AUTHORS.find((author) => author.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = findAuthor(slug);
  if (!author) return { title: "Author not found", robots: { index: false, follow: false } };

  const articles = await getArticlesByAuthor(slug);
  return {
    title: `${author.name}, author`,
    description: author.bio,
    alternates: { canonical: `${site.url}/authors/${author.slug}` },
    robots: {
      index: articles.length > 0,
      follow: true,
      "max-image-preview": "large",
    },
  };
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = findAuthor(slug);
  if (!author) notFound();

  const articles = await getArticlesByAuthor(slug, {
    includeUnpublished: includeUnpublishedInDevelopment,
  });

  return (
    <main className="page">
      <div className="container">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>Authors</span>{" "}
          <span aria-hidden="true">/</span> <span>{author.name}</span>
        </nav>
        <header className="category-header">
          <div className="eyebrow">Author</div>
          <h1>{author.name}</h1>
          <p className="dek">{author.bio}</p>
        </header>
        {articles.length > 0 ? (
          <section className="story-grid" aria-label={`${author.name}'s articles`}>
            {articles.map((article) => (
              <article className="story-card" key={article.id}>
                <div className="eyebrow">{article.category}</div>
                <h2>
                  <Link href={`/article/${article.slug}`}>{article.title}</Link>
                </h2>
                <p>{article.dek}</p>
              </article>
            ))}
          </section>
        ) : (
          <section className="category-empty" aria-live="polite">
            <h2>No published articles by this author yet</h2>
            <p>This author page will become indexable when published work is available.</p>
          </section>
        )}
      </div>
    </main>
  );
}
