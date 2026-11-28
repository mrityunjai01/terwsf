import type { Article } from "@/src/types/article";

export const CATEGORIES: readonly Article["category"][] = [
  "Markets",
  "Companies",
  "Technology",
  "Economy",
  "Policy",
] as const;

export function categorySlug(category: Article["category"]) {
  return category.toLowerCase();
}
