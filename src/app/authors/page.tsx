import type { Metadata } from "next";
import Link from "next/link";
import { getAuthors } from "@/src/lib/authors";
import { site } from "@/src/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const authors = await getAuthors();
  return {
    title: "Authors",
    description: "The writers and reviewers behind WealthScape Finance coverage.",
    alternates: { canonical: `${site.url}/authors` },
    robots: { index: authors.length > 0, follow: true, "max-image-preview": "large" },
  };
}

export default async function AuthorsPage() {
  const authors = await getAuthors();
  return (
    <main className="page">
      <div className="container">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span>Authors</span>
        </nav>
        <header className="category-header">
          <div className="eyebrow">Editorial team</div>
          <h1>Authors and reviewers</h1>
          <p className="dek">Meet the writers and reviewers behind our published coverage.</p>
        </header>
        {authors.length > 0 ? (
          <section className="story-grid" aria-label="Authors and reviewers">
            {authors.map((author) => (
              <article className="story-card" key={author.slug}>
                <div className="eyebrow">{author.role}</div>
                <h2>
                  <Link href={`/authors/${author.slug}`}>{author.name}</Link>
                </h2>
                <p>{author.bio}</p>
              </article>
            ))}
          </section>
        ) : (
          <section className="category-empty" aria-live="polite">
            <h2>No authors available</h2>
            <p>Author profiles will appear after the editorial directory is connected.</p>
          </section>
        )}
      </div>
    </main>
  );
}
