import { eq, inArray } from "drizzle-orm";
import { db } from "@/src/db/client";
import { authors } from "@/src/db/schema";

export type AuthorRole = "writer" | "reviewer" | "both";

export type EditorialAuthor = {
  slug: string;
  name: string;
  role: AuthorRole;
  bio: string;
};

export type ArticleAuthor = Pick<EditorialAuthor, "slug" | "name" | "bio">;

// Replace these approved editorial identities with the publication's verified staff details.
export const EDITORIAL_AUTHORS: readonly EditorialAuthor[] = [
  { slug: "anika-shah", name: "Anika Shah", role: "both", bio: "Finance and markets editor." },
  {
    slug: "daniel-ortiz",
    name: "Daniel Ortiz",
    role: "writer",
    bio: "Technology and enterprise reporter.",
  },
  {
    slug: "leila-hassan",
    name: "Leila Hassan",
    role: "writer",
    bio: "Companies and earnings reporter.",
  },
  {
    slug: "marcus-lee",
    name: "Marcus Lee",
    role: "reviewer",
    bio: "Senior markets editor and fact reviewer.",
  },
  {
    slug: "sofia-patel",
    name: "Sofia Patel",
    role: "both",
    bio: "Data and macroeconomics editor.",
  },
  {
    slug: "ajeet-sharma",
    name: "Ajeet Sharma",
    role: "writer",
    bio: "Multimedia storytelling through text, photography, video, and audio.",
  },
  {
    slug: "deep-pandey",
    name: "Deep Pandey",
    role: "writer",
    bio: "Investigative journalism grounded in credible evidence.",
  },
  {
    slug: "reet-kumar",
    name: "Reet Kumar",
    role: "writer",
    bio: "News gathering and reporting with accurate sourcing and research.",
  },
  {
    slug: "lily-jsallwon",
    name: "Lily Jsallwon",
    role: "writer",
    bio: "Editorial and content development for publication.",
  },
  {
    slug: "lefel-lawej",
    name: "Lefel Lawej",
    role: "reviewer",
    bio: "Fact-checking and verification for accurate, credible information.",
  },
  {
    slug: "oled-ilag",
    name: "Oled Ilag",
    role: "reviewer",
    bio: "Newsroom experience across editorial workflows and production deadlines.",
  },
] as const;

export const AUTHOR_BY_SLUG = Object.fromEntries(
  EDITORIAL_AUTHORS.map((author) => [author.slug, author]),
) as Record<string, EditorialAuthor>;

export async function getAuthors() {
  if (!db) return EDITORIAL_AUTHORS;
  return db.select().from(authors).orderBy(authors.name);
}

export async function getAuthorsBySlugs(slugs: readonly string[]) {
  if (slugs.length === 0) return new Map<string, ArticleAuthor>();
  const rows = db
    ? await db.select().from(authors).where(inArray(authors.slug, slugs))
    : EDITORIAL_AUTHORS.filter((author) => slugs.includes(author.slug));

  return new Map(rows.map(({ slug, name, bio }) => [slug, { slug, name, bio }] as const));
}

export async function getAuthorBySlug(slug: string) {
  if (!db) return AUTHOR_BY_SLUG[slug];
  const rows = await db.select().from(authors).where(eq(authors.slug, slug)).limit(1);
  return rows[0];
}
