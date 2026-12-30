CREATE INDEX "articles_published_updated_idx" ON "articles" USING btree ("published", "updated_at");
