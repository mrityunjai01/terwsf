"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articles, authors } from "@/src/db/schema";
import { requireAdminRole } from "@/src/lib/admin-auth";
import { ARTICLE_COLLECTION_CACHE_TAG } from "@/src/lib/cached-articles";

export async function publishArticle(formData: FormData) {
  await requireAdminRole(["admin", "editor"]);

  const articleId = formData.get("articleId");
  if (typeof articleId !== "string" || !articleId) {
    throw new Error("An article ID is required.");
  }
  if (!db) {
    throw new Error("The database is not configured.");
  }

  const source = await db
    .select({
      writtenByAuthorSlug: articles.writtenByAuthorSlug,
      reviewedByAuthorSlug: articles.reviewedByAuthorSlug,
    })
    .from(articles)
    .where(eq(articles.id, articleId))
    .limit(1);
  if (source.length !== 1) throw new Error("Article was not found.");
  const authorSlugs = [source[0].writtenByAuthorSlug, source[0].reviewedByAuthorSlug];
  const verifiedAuthors = await db
    .select({ slug: authors.slug })
    .from(authors)
    .where(and(inArray(authors.slug, authorSlugs), eq(authors.verified, true)));
  if (
    verifiedAuthors.length !== new Set(authorSlugs).size ||
    verifiedAuthors.some((author) => !author.slug)
  ) {
    throw new Error("Both written-by and reviewed-by authors must exist before publication.");
  }

  const now = new Date();
  const updated = await db
    .update(articles)
    .set({ published: true, publishedAt: now, updatedAt: now })
    .where(eq(articles.id, articleId))
    .returning({ id: articles.id });

  if (updated.length !== 1) {
    throw new Error("Article was not found or is already published.");
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
  revalidatePath("/news-sitemap.xml");
  revalidateTag(ARTICLE_COLLECTION_CACHE_TAG);
  redirect("/admin");
}

export async function unpublishArticle(formData: FormData) {
  await requireAdminRole(["admin", "editor"]);

  const articleId = formData.get("articleId");
  if (typeof articleId !== "string" || !articleId) {
    throw new Error("An article ID is required.");
  }
  if (!db) {
    throw new Error("The database is not configured.");
  }

  const now = new Date();
  const updated = await db
    .update(articles)
    .set({ published: false, publishedAt: null, updatedAt: now })
    .where(eq(articles.id, articleId))
    .returning({ id: articles.id });

  if (updated.length !== 1) {
    throw new Error("Article was not found or is already unpublished.");
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
  revalidatePath("/news-sitemap.xml");
  revalidateTag(ARTICLE_COLLECTION_CACHE_TAG);
  redirect("/admin");
}
