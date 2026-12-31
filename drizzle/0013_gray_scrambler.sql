-- The market tables and article index are already owned by earlier migrations.
-- Keep this reconciliation migration safe for databases where they were
-- applied externally, while still adding the current article category field
-- to a fresh database.
ALTER TABLE "articles"
  ADD COLUMN IF NOT EXISTS "category" text DEFAULT 'corporate-news' NOT NULL;
