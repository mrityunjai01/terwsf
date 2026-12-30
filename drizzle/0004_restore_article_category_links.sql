-- Seed the editorial taxonomy and restore the join-table associations used by
-- the application read path. The ingestion worker stores a normalized section
-- on each article; existing rows use that value for the initial association.

INSERT INTO "categories" ("slug", "name", "description") VALUES
  ('markets', 'Markets', 'Prices, rates, and market-moving developments'),
  ('companies', 'Companies', 'Companies, earnings, and business developments'),
  ('technology', 'Technology', 'Technology companies, platforms, and industry change'),
  ('economy', 'Economy', 'Macroeconomics, policy, and economic indicators'),
  ('policy', 'Policy', 'Regulation, public policy, and institutional change')
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "article_categories" ("article_id", "category_slug")
SELECT
  a."id",
  CASE lower(trim(a."section"))
    WHEN 'technology' THEN 'technology'
    WHEN 'economy' THEN 'economy'
    WHEN 'policy' THEN 'policy'
    WHEN 'companies' THEN 'companies'
    ELSE 'markets'
  END
FROM "articles" AS a
ON CONFLICT ("article_id", "category_slug") DO NOTHING;
