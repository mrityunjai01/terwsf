"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/src/db/client";
import { articles } from "@/src/db/schema";

export async function publishArticle(formData: FormData) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The development admin area is not available in production.");
  }

  const articleId = formData.get("articleId");
  if (typeof articleId !== "string" || !articleId) {
    throw new Error("An article ID is required.");
  }
  if (!db) {
    throw new Error("The database is not configured.");
  }

  const now = new Date();
  await db
    .update(articles)
    .set({ published: true, publishedAt: now, updatedAt: now })
    .where(eq(articles.id, articleId));

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
  revalidatePath("/news-sitemap.xml");
}
