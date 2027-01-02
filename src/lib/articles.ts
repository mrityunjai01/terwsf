import { and, desc, eq, lte, type SQL } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articleCategories, articles, categories } from "@/src/db/schema";
import { getAuthorsBySlugs, type ArticleAuthor } from "@/src/lib/authors";
import { includeUnpublishedInDevelopment } from "@/src/lib/content-config";
import { CATEGORIES } from "@/src/lib/taxonomy";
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

const ARTICLE_TYPES: readonly Article["articleType"][] = [
  "NewsArticle",
  "AnalysisNewsArticle",
  "OpinionNewsArticle",
  "ReportageNewsArticle",
];

function isArticleType(value: string): value is Article["articleType"] {
  return ARTICLE_TYPES.includes(value as Article["articleType"]);
}

function isArticleCategory(value: string): value is Article["category"] {
  return CATEGORIES.includes(value as Article["category"]);
}

function toArticle(
  row: typeof articles.$inferSelect,
  categoryRows: ArticleCategoryRow[],
  authorRows: ReadonlyMap<string, ArticleAuthor>,
): Article | null {
  const writtenBy = authorRows.get(row.writtenByAuthorSlug);
  const reviewedBy = authorRows.get(row.reviewedByAuthorSlug);
  const articleCategories = categoryRows.filter(
    (category): category is ArticleCategoryRow & { name: Article["category"] } =>
      Boolean(category) && isArticleCategory(category.name),
  );
  const primaryCategory = articleCategories[0];
  if (
    !writtenBy ||
    !reviewedBy ||
    !primaryCategory ||
    !isArticleType(row.articleType) ||
    !row.heroImageUrl.trim() ||
    !row.heroImageAlt.trim()
  ) {
    return null;
  }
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
    articleType: row.articleType,
    category: primaryCategory.name,
    categories: articleCategories.map((category) => ({
      slug: category.slug,
      name: category.name,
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

async function fetchArticles(where?: SQL, limit?: number) {
  if (!db) return [];

  const query = db
    .select({ article: articles, category: categories })
    .from(articles)
    .leftJoin(articleCategories, eq(articleCategories.articleId, articles.id))
    .leftJoin(categories, eq(categories.slug, articleCategories.categorySlug));
  const orderedQuery = where
    ? query.where(where).orderBy(desc(articles.updatedAt))
    : query.orderBy(desc(articles.updatedAt));
  const rows = limit === undefined ? await orderedQuery : await orderedQuery.limit(limit);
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
  const groupedValues = Array.from(grouped.values());
  const authorRows = await getAuthorsBySlugs(
    groupedValues.flatMap(({ article }) => [
      article.writtenByAuthorSlug,
      article.reviewedByAuthorSlug,
    ]),
  );
  return groupedValues
    .map(({ article, categories: articleCategoryRows }) =>
      toArticle(article, articleCategoryRows, authorRows),
    )
    .filter((article): article is Article => article !== null);
}

export function isPublicArticle(article: Article, now = new Date()) {
  return article.published && article.publishedAt !== null && article.publishedAt <= now;
}

export function getArticleDisplayTitle(article: Pick<Article, "title" | "seoTitle">) {
  return article.seoTitle ?? article.title;
}

export async function getArticles(options: { includeUnpublished?: boolean; limit?: number } = {}) {
  if (!db) return [];

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  const now = new Date();
  return fetchArticles(
    includeUnpublished
      ? undefined
      : and(eq(articles.published, true), lte(articles.publishedAt, now)),
    options.limit,
  );
}

export function getPublishedArticles() {
  return getArticles({ includeUnpublished: false });
}

export function getVisibleArticles() {
  return getArticles({ includeUnpublished: includeUnpublishedInDevelopment });
}

export async function getLatestArticles(limit = 15) {
  return getArticles({ includeUnpublished: includeUnpublishedInDevelopment, limit });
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
  const authorRows = row
    ? await getAuthorsBySlugs([row.article.writtenByAuthorSlug, row.article.reviewedByAuthorSlug])
    : new Map();
  const article = row
    ? toArticle(
        row.article,
        rows.flatMap((item) => (item.category ? [item.category] : [])),
        authorRows,
      )
    : null;
  if (!article) return undefined;

  const includeUnpublished = options.includeUnpublished ?? includeUnpublishedInDevelopment;
  return includeUnpublished || isPublicArticle(article) ? article : undefined;
}

export function getAllArticles() {
  return getArticles({ includeUnpublished: true });
}

/**
 * Admin needs to see imported records even when they are not yet valid public
 * Article objects. Keep this read path raw so editorial users can repair
 * missing categories, authors, article types, or media metadata.
 */
export async function getRawArticlesForAdmin() {
  if (!db) return [];
  return db.select().from(articles).orderBy(desc(articles.updatedAt));
}
