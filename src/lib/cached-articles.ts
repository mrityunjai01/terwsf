import "server-only";

import { unstable_cache } from "next/cache";
import {
  getArticlesByCategory,
  getLatestArticles,
  getPublishedArticles,
  getVisibleArticles,
} from "@/src/lib/articles";
import type { Article } from "@/src/types/article";

export const ARTICLE_COLLECTION_CACHE_TAG = "article-collections";
export const PUBLIC_ARTICLE_LIST_LIMIT = 30;

function hydrateArticle(article: Article): Article {
  return {
    ...article,
    publishedAt: article.publishedAt ? new Date(article.publishedAt) : null,
    updatedAt: new Date(article.updatedAt),
  };
}

function hydrateArticles(articles: Article[]) {
  return articles.map(hydrateArticle);
}

const loadCachedLatestArticles = unstable_cache(
  () => getLatestArticles(15),
  ["latest-articles", "15"],
  { revalidate: 120, tags: [ARTICLE_COLLECTION_CACHE_TAG] },
);

export function getCachedLatestArticles() {
  return loadCachedLatestArticles().then(hydrateArticles);
}

const loadCachedVisibleArticles = unstable_cache(
  (limit: number) => getVisibleArticles({ limit }),
  ["visible-articles"],
  { revalidate: 120, tags: [ARTICLE_COLLECTION_CACHE_TAG] },
);

export function getCachedVisibleArticles(limit = PUBLIC_ARTICLE_LIST_LIMIT) {
  return loadCachedVisibleArticles(limit).then(hydrateArticles);
}

const loadCachedPublishedArticles = unstable_cache(
  () => getPublishedArticles(),
  ["published-articles"],
  { revalidate: 120, tags: [ARTICLE_COLLECTION_CACHE_TAG] },
);

export function getCachedPublishedArticles() {
  return loadCachedPublishedArticles().then(hydrateArticles);
}

const loadCachedArticlesByCategory = unstable_cache(
  (category: Article["category"], limit: number) => getArticlesByCategory(category, { limit }),
  ["articles-by-category"],
  { revalidate: 120, tags: [ARTICLE_COLLECTION_CACHE_TAG] },
);

export function getCachedArticlesByCategory(
  category: Article["category"],
  limit = PUBLIC_ARTICLE_LIST_LIMIT,
) {
  return loadCachedArticlesByCategory(category, limit).then(hydrateArticles);
}
