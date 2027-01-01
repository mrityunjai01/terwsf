ALTER TABLE "authors" ADD COLUMN IF NOT EXISTS "verified" boolean DEFAULT false NOT NULL;
ALTER TABLE "authors" ADD COLUMN IF NOT EXISTS "credentials" text;
ALTER TABLE "authors" ADD COLUMN IF NOT EXISTS "expertise" text;
ALTER TABLE "authors" ADD COLUMN IF NOT EXISTS "location" text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'articles_written_by_author_fk'
  ) THEN
    ALTER TABLE "articles"
      ADD CONSTRAINT "articles_written_by_author_fk"
      FOREIGN KEY ("written_by_author_slug") REFERENCES "authors"("slug") NOT VALID;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'articles_reviewed_by_author_fk'
  ) THEN
    ALTER TABLE "articles"
      ADD CONSTRAINT "articles_reviewed_by_author_fk"
      FOREIGN KEY ("reviewed_by_author_slug") REFERENCES "authors"("slug") NOT VALID;
  END IF;
END $$;
