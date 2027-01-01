import {
  boolean,
  bigint,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
});

export const authors = pgTable("authors", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull(),
  verified: boolean("verified").notNull().default(false),
  credentials: text("credentials"),
  expertise: text("expertise"),
  location: text("location"),
});

export const tags = pgTable("tags", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull().unique(),
});

export const articles = pgTable(
  "articles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    dek: text("dek").notNull(),
    body: text("body").notNull(),
    section: text("section").notNull(),
    category: text("category").notNull().default("corporate-news"),
    articleType: text("article_type").notNull(),
    writtenByAuthorSlug: text("written_by_author_slug")
      .notNull()
      .references(() => authors.slug),
    reviewedByAuthorSlug: text("reviewed_by_author_slug")
      .notNull()
      .references(() => authors.slug),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    heroImageUrl: text("hero_image_url").notNull(),
    heroImageAlt: text("hero_image_alt").notNull(),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
  },
  (table) => [
    index("articles_published_idx").on(table.published, table.publishedAt),
    index("articles_published_updated_idx").on(table.published, table.updatedAt),
    index("articles_section_idx").on(table.section),
  ],
);

export const articleRevisions = pgTable("article_revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  articleId: uuid("article_id").notNull(),
  body: text("body").notNull(),
  revisionNumber: integer("revision_number").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const articleCategories = pgTable(
  "article_categories",
  {
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    categorySlug: text("category_slug")
      .notNull()
      .references(() => categories.slug, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.articleId, table.categorySlug] }),
    index("article_categories_category_idx").on(table.categorySlug),
  ],
);

export const articleTags = pgTable(
  "article_tags",
  {
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    tagSlug: text("tag_slug")
      .notNull()
      .references(() => tags.slug, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.articleId, table.tagSlug] }),
    index("article_tags_tag_idx").on(table.tagSlug),
  ],
);

// Market Pulse contract. Keep these names aligned with
// scrapestaging/sql/006_market_pulse.sql; quote writes remain server-side.
export const marketPulseCurrentQuotes = pgTable(
  "market_pulse_current_quotes",
  {
    symbol: text("symbol").primaryKey(),
    displayName: text("display_name").notNull(),
    exchange: text("exchange").notNull(),
    currency: text("currency").notNull(),
    price: numeric("price", { precision: 20, scale: 8 }).notNull(),
    previousClose: numeric("previous_close", { precision: 20, scale: 8 }),
    change: numeric("change", { precision: 20, scale: 8 }),
    changePercent: numeric("change_percent", { precision: 12, scale: 6 }),
    provider: text("provider").notNull(),
    dataMode: text("data_mode").notNull(),
    cadenceSeconds: integer("cadence_seconds").notNull(),
    quoteTimestamp: timestamp("quote_timestamp", { withTimezone: true }).notNull(),
    observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
    ingestedAt: timestamp("ingested_at", { withTimezone: true }).notNull().defaultNow(),
    updateSequence: bigint("update_sequence", { mode: "number" }).notNull().default(0),
    lastError: text("last_error"),
  },
  (table) => [index("market_pulse_current_freshness_idx").on(table.quoteTimestamp)],
);

export const marketPulseSnapshots = pgTable(
  "market_pulse_snapshots",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
    symbol: text("symbol").notNull(),
    displayName: text("display_name").notNull(),
    exchange: text("exchange").notNull(),
    currency: text("currency").notNull(),
    price: numeric("price", { precision: 20, scale: 8 }).notNull(),
    previousClose: numeric("previous_close", { precision: 20, scale: 8 }),
    change: numeric("change", { precision: 20, scale: 8 }),
    changePercent: numeric("change_percent", { precision: 12, scale: 6 }),
    provider: text("provider").notNull(),
    dataMode: text("data_mode").notNull(),
    cadenceSeconds: integer("cadence_seconds").notNull(),
    quoteTimestamp: timestamp("quote_timestamp", { withTimezone: true }).notNull(),
    observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
    ingestedAt: timestamp("ingested_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("market_pulse_snapshots_symbol_time_idx").on(table.symbol, table.quoteTimestamp),
  ],
);

export const marketInstruments = pgTable("market_instruments", {
  symbol: text("symbol").primaryKey(),
  name: text("name").notNull(),
  exchange: text("exchange").notNull(),
  currency: text("currency").notNull().default("INR"),
  cadenceSeconds: integer("cadence_seconds").notNull(),
  active: boolean("active").notNull().default(true),
  synthetic: boolean("synthetic").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const marketQuotes = pgTable(
  "market_quotes",
  {
    symbol: text("symbol")
      .primaryKey()
      .references(() => marketInstruments.symbol, { onDelete: "cascade" }),
    price: numeric("price", { precision: 20, scale: 8 }).notNull(),
    previousClose: numeric("previous_close", { precision: 20, scale: 8 }),
    change: numeric("change", { precision: 20, scale: 8 }),
    changePercent: numeric("change_percent", { precision: 12, scale: 6 }),
    asOf: timestamp("as_of", { withTimezone: true }).notNull(),
    source: text("source").notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("market_quotes_as_of_idx").on(table.asOf)],
);

export const marketQuoteSnapshots = pgTable(
  "market_quote_snapshots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    symbol: text("symbol")
      .notNull()
      .references(() => marketInstruments.symbol, { onDelete: "cascade" }),
    price: numeric("price", { precision: 20, scale: 8 }).notNull(),
    previousClose: numeric("previous_close", { precision: 20, scale: 8 }),
    change: numeric("change", { precision: 20, scale: 8 }),
    changePercent: numeric("change_percent", { precision: 12, scale: 6 }),
    asOf: timestamp("as_of", { withTimezone: true }).notNull(),
    source: text("source").notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("market_quote_snapshots_symbol_captured_idx").on(table.symbol, table.capturedAt),
  ],
);
