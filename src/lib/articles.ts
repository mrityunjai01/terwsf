import { and, desc, eq, lte } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articles } from "@/src/db/schema";
import { AUTHOR_BY_SLUG } from "@/src/lib/authors";
import { includeUnpublishedInDevelopment } from "@/src/lib/content-config";
import type { Article } from "@/src/types/article";

function parseBody(body: string) {
  try {
    const parsed = JSON.parse(body);
    if (Array.isArray(parsed) && parsed.every((paragraph) => typeof paragraph === "string")) {
      return parsed;
    }
  } catch {
    // Plain-text bodies remain supported for imported content.
  }

  return body ? body.split(/\n\n+/).filter(Boolean) : [];
}

function toArticle(row: typeof articles.$inferSelect): Article | null {
  const writtenBy = AUTHOR_BY_SLUG[row.writtenByAuthorSlug];
  const reviewedBy = AUTHOR_BY_SLUG[row.reviewedByAuthorSlug];
  if (!writtenBy || !reviewedBy) return null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    body: parseBody(row.body),
    section: row.section,
    articleType: row.articleType as Article["articleType"],
    category: row.category as Article["category"],
    writtenBy,
    reviewedBy,
    sourceName: row.sourceName,
    sourceUrl: row.sourceUrl,
    heroImageUrl: row.heroImageUrl,
    heroImageAlt: row.heroImageAlt,
    published: row.published,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    seoTitle: row.seoTitle ?? undefined,
    seoDescription: row.seoDescription ?? undefined,
  };
}

export function isPublicArticle(article: Article, now = new Date()) {
  return article.published && article.publishedAt !== null && article.publishedAt <= now;
}

export async function getArticles(options: { includeUnpublished?: boolean } = {}) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  const rows = includeUnpublished
    ? await db.select().from(articles).orderBy(desc(articles.updatedAt))
    : await db
        .select()
        .from(articles)
        .where(and(eq(articles.published, true), lte(articles.publishedAt, now)))
        .orderBy(desc(articles.publishedAt));

  return rows.map(toArticle).filter((article): article is Article => article !== null);
}

export function getPublishedArticles() {
  return getArticles({ includeUnpublished: false });
}

export function getVisibleArticles() {
  return getArticles({ includeUnpublished: includeUnpublishedInDevelopment });
}

export async function getArticlesByCategory(
  category: Article["category"],
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  const rows = includeUnpublished
    ? await db
        .select()
        .from(articles)
        .where(eq(articles.category, category))
        .orderBy(desc(articles.updatedAt))
    : await db
        .select()
        .from(articles)
        .where(
          and(
            eq(articles.category, category),
            eq(articles.published, true),
            lte(articles.publishedAt, now),
          ),
        )
        .orderBy(desc(articles.publishedAt));

  return rows.map(toArticle).filter((article): article is Article => article !== null);
}

export async function getArticlesByAuthor(
  authorSlug: string,
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  const rows = includeUnpublished
    ? await db
        .select()
        .from(articles)
        .where(eq(articles.writtenByAuthorSlug, authorSlug))
        .orderBy(desc(articles.updatedAt))
    : await db
        .select()
        .from(articles)
        .where(
          and(
            eq(articles.writtenByAuthorSlug, authorSlug),
            eq(articles.published, true),
            lte(articles.publishedAt, now),
          ),
        )
        .orderBy(desc(articles.publishedAt));

  return rows.map(toArticle).filter((article): article is Article => article !== null);
}

export async function getRelatedArticles(article: Article, limit = 3) {
  const articles = await getArticles({ includeUnpublished: includeUnpublishedInDevelopment });
  return articles
    .filter((candidate) => candidate.id !== article.id && candidate.category === article.category)
    .slice(0, limit);
}

export async function getArticleBySlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return undefined;

  const rows = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  const article = rows[0] ? toArticle(rows[0]) : null;
  if (!article) return undefined;

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  return includeUnpublished || isPublicArticle(article) ? article : undefined;
}

export function getAllArticles() {
  return getArticles({ includeUnpublished: true });
}
