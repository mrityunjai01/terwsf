import type { Article } from "@/src/types/article";

export const CATEGORIES: readonly Article["category"][] = [
  "Markets",
  "Companies",
  "Technology",
  "Economy",
  "Policy",
] as const;

export const CATEGORY_DESCRIPTIONS: Record<Article["category"], string> = {
  Markets: "Prices, rates, and market-moving developments",
  Companies: "Companies, earnings, and business developments",
  Technology: "Technology companies, platforms, and industry change",
  Economy: "Macroeconomics, policy, and economic indicators",
  Policy: "Regulation, public policy, and institutional change",
};

export function categorySlug(category: Article["category"]) {
  return category.toLowerCase();
}
