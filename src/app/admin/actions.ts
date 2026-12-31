"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articles } from "@/src/db/schema";
import { requireAdminRole } from "@/src/lib/admin-auth";

export async function publishArticle(formData: FormData) {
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
  redirect("/admin");
}
