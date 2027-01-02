# Repository instructions

## Authoritative product and technical requirements

Treat these repository Markdown documents as authoritative requirements for implementation and review:

- `FINANCE_NEWS_ARCHITECTURE.md`
- `SEO_NEWS_GUIDE.md`
- `ARTICLE_TEMPLATE_REFERENCE.md`

Do not rewrite, weaken, or reinterpret those requirements unless the user explicitly asks for a documentation change. When code conflicts with them, fix the code or report the conflict; do not silently change the guides.

## Non-negotiable rules

- Keep the application free of demo, fabricated, placeholder, or sample article data.
- Use Supabase PostgreSQL through Drizzle ORM.
- Keep `PRODUCTION_TRANSACTION_POOLER_URL` server-only for the production Vercel runtime.
- Keep `NON_PRODUCTION_TRANSACTION_POOLER_URL` server-only for local and preview runtime traffic.
- Keep `MIGRATION_SESSION_POOLER_URL` for Drizzle migrations and CI only.
- Keep `DIRECT_CONNECTION_URL` unused and unconfigured.
- `published: false` content may be previewed only with local `CONTENT_MODE=dev_unpublished`.
- Production must always be published-only, regardless of environment-variable mistakes.
- Regular and news sitemaps must include published, past-dated articles only; never include unpublished content.
- News sitemaps must enforce the two-day Google News eligibility window and the 1,000-entry-per-file limit.
- Keep `writtenBy` and `reviewedBy` as separate editorial fields and use the approved authors in `src/lib/authors.ts`.
- Treat the database `authors` and `categories` tables as the source of truth for editorial identities and taxonomy. Use the existing `written_by_author_slug` and `reviewed_by_author_slug` fields for article attribution and `article_categories` for category associations; do not invent author identities or category records.
- Every approved author must have a permanent `/authors/[slug]` profile page. Empty profiles must remain `noindex` until they have useful published work.
- Use `NewsArticle` schema by article type/category, plus matching author, reviewer, image, date, canonical, and breadcrumb metadata.
- Terraform infrastructure lives in `terra/`; Drizzle owns database migrations.
- Keep `wealthscapefinance.fyi` as the production canonical domain and `localhost:3006` as the local development URL.

## Subagent instructions

Subagents must read and follow this file and the three authoritative Markdown guides before making code changes. They must report any implementation conflict against those guides and must not update the guides merely to make an implementation appear compliant.
