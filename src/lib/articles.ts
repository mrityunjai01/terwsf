import { and, desc, eq, lte, type SQL } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articleCategories, articles, categories } from "@/src/db/schema";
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

type ArticleCategoryRow = typeof categories.$inferSelect;

function toArticle(
  row: typeof articles.$inferSelect,
  categoryRows: ArticleCategoryRow[],
): Article | null {
  const writtenBy = AUTHOR_BY_SLUG[row.writtenByAuthorSlug];
  const reviewedBy = AUTHOR_BY_SLUG[row.reviewedByAuthorSlug];
  const articleCategories = categoryRows.filter(Boolean);
  const primaryCategory = articleCategories[0];
  if (!writtenBy || !reviewedBy || !primaryCategory) return null;
  const body = parseBody(row.body);
  const readingTimeMinutes = Math.max(
    1,
    Math.ceil(body.join(" ").trim().split(/\s+/).filter(Boolean).length / 200),
  );

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    body,
    section: row.section,
    articleType: row.articleType as Article["articleType"],
    category: primaryCategory.name as Article["category"],
    categories: articleCategories.map((category) => ({
      slug: category.slug,
      name: category.name as Article["category"],
      description: category.description,
    })),
    writtenBy,
    reviewedBy,
    sourceName: row.sourceName,
    sourceUrl: row.sourceUrl,
    heroImageUrl: row.heroImageUrl,
    heroImageAlt: row.heroImageAlt,
    published: row.published,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    readingTimeMinutes,
    seoTitle: row.seoTitle ?? undefined,
    seoDescription: row.seoDescription ?? undefined,
  };
}

async function fetchArticles(where?: SQL) {
  if (!db) return [];

  const query = db
    .select({ article: articles, category: categories })
    .from(articles)
    .leftJoin(articleCategories, eq(articleCategories.articleId, articles.id))
    .leftJoin(categories, eq(categories.slug, articleCategories.categorySlug));
  const rows = where
    ? await query.where(where).orderBy(desc(articles.updatedAt))
    : await query.orderBy(desc(articles.updatedAt));
  const grouped = new Map<
    string,
    { article: typeof articles.$inferSelect; categories: ArticleCategoryRow[] }
  >();
  for (const row of rows) {
    const existing = grouped.get(row.article.id);
    if (existing) {
      if (row.category) existing.categories.push(row.category);
    } else {
      grouped.set(row.article.id, {
        article: row.article,
        categories: row.category ? [row.category] : [],
      });
    }
  }
  return Array.from(grouped.values())
    .map(({ article, categories: articleCategoryRows }) => toArticle(article, articleCategoryRows))
    .filter((article): article is Article => article !== null);
}

export function isPublicArticle(article: Article, now = new Date()) {
  return article.published && article.publishedAt !== null && article.publishedAt <= now;
}

export async function getArticles(options: { includeUnpublished?: boolean } = {}) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  return fetchArticles(
    includeUnpublished
      ? undefined
      : and(eq(articles.published, true), lte(articles.publishedAt, now)),
  );
}

export function getPublishedArticles() {
  return getArticles({ includeUnpublished: false });
}

export function getVisibleArticles() {
  return getArticles({ includeUnpublished: includeUnpublishedInDevelopment });
}

export async function getLatestArticles(limit = 5) {
  const articles = await getVisibleArticles();
  return articles
    .sort((left, right) => {
      const leftTime = left.publishedAt?.getTime() ?? 0;
      const rightTime = right.publishedAt?.getTime() ?? 0;
      return rightTime - leftTime;
    })
    .slice(0, limit);
}

export async function getArticlesByCategory(
  category: Article["category"],
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  const categoryFilter = eq(categories.name, category);
  return fetchArticles(
    includeUnpublished
      ? categoryFilter
      : and(categoryFilter, eq(articles.published, true), lte(articles.publishedAt, now)),
  );
}

export async function getArticlesByAuthor(
  authorSlug: string,
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  return fetchArticles(
    includeUnpublished
      ? eq(articles.writtenByAuthorSlug, authorSlug)
      : and(
          eq(articles.writtenByAuthorSlug, authorSlug),
          eq(articles.published, true),
          lte(articles.publishedAt, now),
        ),
  );
}

export async function getRelatedArticles(article: Article, limit = 3) {
  const articles = await getArticles({ includeUnpublished: includeUnpublishedInDevelopment });
  return articles
    .filter(
      (candidate) =>
        candidate.id !== article.id &&
        candidate.categories.some((category) => category.name === article.category),
    )
    .slice(0, limit);
}

export async function getArticleBySlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {},
) {
  if (!db) return undefined;

  const rows = await db
    .select({ article: articles, category: categories })
    .from(articles)
    .leftJoin(articleCategories, eq(articleCategories.articleId, articles.id))
    .leftJoin(categories, eq(categories.slug, articleCategories.categorySlug))
    .where(eq(articles.slug, slug));
  const row = rows[0];
  const article = row
    ? toArticle(
        row.article,
        rows.flatMap((item) => (item.category ? [item.category] : [])),
      )
    : null;
  if (!article) return undefined;

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  return includeUnpublished || isPublicArticle(article) ? article : undefined;
}

export function getAllArticles() {
  return getArticles({ includeUnpublished: true });
}
