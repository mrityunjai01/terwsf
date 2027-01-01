import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/src/db/client";
import { authors } from "@/src/db/schema";

export type AuthorRole = "writer" | "reviewer" | "both";

export type EditorialAuthor = {
  slug: string;
  name: string;
  role: AuthorRole;
  bio: string;
  verified: boolean;
  credentials: string | null;
  expertise: string | null;
  location: string | null;
};

export type ArticleAuthor = Pick<EditorialAuthor, "slug" | "name" | "bio">;

export async function getAuthors() {
  if (!db) return [];
  return db.select().from(authors).where(eq(authors.verified, true)).orderBy(authors.name);
}

export async function getAuthorsBySlugs(slugs: readonly string[]) {
  if (slugs.length === 0) return new Map<string, ArticleAuthor>();
  const rows = db
    ? await db
        .select()
        .from(authors)
        .where(and(inArray(authors.slug, slugs), eq(authors.verified, true)))
    : [];

  return new Map(rows.map(({ slug, name, bio }) => [slug, { slug, name, bio }] as const));
}

export async function getAuthorBySlug(slug: string) {
  if (!db) return undefined;
  const rows = await db
    .select()
    .from(authors)
    .where(and(eq(authors.slug, slug), eq(authors.verified, true)))
    .limit(1);
  return rows[0];
}
