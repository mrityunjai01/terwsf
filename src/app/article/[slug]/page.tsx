import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug, isPublicArticle } from "@/src/lib/articles";
import { getRelatedArticles } from "@/src/lib/articles";
import { includeUnpublishedInDevelopment } from "@/src/lib/content-config";
import { site } from "@/src/lib/site";
import { categorySlug } from "@/src/lib/taxonomy";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

function renderInlineMarkdown(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    const match = part.match(/^\*\*(.+)\*\*$/);
    return match ? <strong key={`${part}-${index}`}>{match[1]}</strong> : part;
  });
}

function formatUtcDate(date: Date) {
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, {
    includeUnpublished: includeUnpublishedInDevelopment,
  });
  if (!article) return { title: "Article not found", robots: { index: false, follow: false } };
  const publicArticle = isPublicArticle(article);
  const url = `${site.url}/article/${article.slug}`;
  return {
    // Keep the page title aligned with the visible headline and structured data.
    // SEO descriptions may still be overridden independently below.
    title: article.title,
    description: article.seoDescription ?? article.dek,
    alternates: { canonical: url },
    robots: { index: publicArticle, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.dek,
      ...(article.publishedAt ? { publishedTime: article.publishedAt.toISOString() } : {}),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.writtenBy.name],
      images: [{ url: article.heroImageUrl, width: 1600, height: 900, alt: article.heroImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.dek,
      images: [article.heroImageUrl],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, {
    includeUnpublished: includeUnpublishedInDevelopment,
  });
  if (!article || (!includeUnpublishedInDevelopment && !isPublicArticle(article))) notFound();
  const url = `${site.url}/article/${article.slug}`;
  const relatedArticles = await getRelatedArticles(article);
  const categoryUrl = `${site.url}/${categorySlug(article.category)}`;
  const breadcrumbJsonLd = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: article.category, item: categoryUrl },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": article.articleType,
        "@id": `${url}#article`,
        headline: article.title,
        description: article.dek,
        articleSection: article.category,
        image: [article.heroImageUrl],
        ...(article.publishedAt ? { datePublished: article.publishedAt.toISOString() } : {}),
        dateModified: article.updatedAt.toISOString(),
        author: [
          {
            "@type": "Person",
            name: article.writtenBy.name,
            url: `${site.url}/authors/${article.writtenBy.slug}`,
          },
        ],
        reviewedBy: [
          {
            "@type": "Person",
            name: article.reviewedBy.name,
            url: `${site.url}/authors/${article.reviewedBy.slug}`,
          },
        ],
        publisher: {
          "@type": "Organization",
          "@id": `${site.url}#organization`,
          name: site.name,
          url: site.url,
          logo: {
            "@type": "ImageObject",
            url: `${site.url}/assets/publisher-logo.svg`,
          },
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { ...breadcrumbJsonLd, "@id": `${url}#breadcrumb` },
    ],
  };
  return (
    <main className="page">
      <article className="article">
        <nav className="meta breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
          <Link href={`/${categorySlug(article.category)}`}>{article.category}</Link>{" "}
          <span aria-hidden="true">/</span> <span>{article.title}</span>
        </nav>
        <header className="article-header">
          <div className="eyebrow">
            <Link href={`/${categorySlug(article.category)}`}>{article.category}</Link>
          </div>
          <p className="article-type">{article.articleType}</p>
          <h1>{article.title}</h1>
          <p className="dek">{article.dek}</p>
          <div className="meta">
            Written by{" "}
            <Link href={`/authors/${article.writtenBy.slug}`}>{article.writtenBy.name}</Link> ·
            Reviewed by{" "}
            <Link href={`/authors/${article.reviewedBy.slug}`}>{article.reviewedBy.name}</Link> ·{" "}
            Reading time: {article.readingTimeMinutes} min ·{" "}
            {article.publishedAt
              ? `Published ${formatUtcDate(article.publishedAt)}`
              : "Unpublished preview"}{" "}
            · Updated {formatUtcDate(article.updatedAt)}
          </div>
        </header>
        <Image
          className="article-hero"
          src={article.heroImageUrl}
          alt={article.heroImageAlt}
          width={1600}
          height={900}
          priority
          sizes="(max-width: 820px) 100vw, 820px"
        />
        <div className="article-body">
          {article.body.map((paragraph, index) => (
            <p key={`${article.id}-${index}`}>{renderInlineMarkdown(paragraph)}</p>
          ))}
        </div>
        <p className="source">
          Source:{" "}
          <a href={article.sourceUrl} rel="nofollow noopener">
            {article.sourceName}
          </a>
        </p>
        {relatedArticles.length > 0 && (
          <section aria-labelledby="related-heading">
            <h2 id="related-heading">Related coverage</h2>
            <ul>
              {relatedArticles.map((related) => (
                <li key={related.id}>
                  <Link href={`/article/${related.slug}`}>{related.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </article>
    </main>
  );
}
