# WealthScape Finance

A practical starter for a finance news website built with Next.js App Router, TypeScript, PostgreSQL, Drizzle ORM, and a custom admin area.

## Included

- Server-rendered public homepage and `/article/[slug]` article pages.
- `NewsArticle` JSON-LD on public article pages.
- `max-image-preview:large`, canonical URLs, Open Graph/Twitter metadata, and noindex admin metadata.
- `/sitemap.xml`, `/news-sitemap.xml`, and `/robots.txt` generated with Next.js conventions.
- A starter `/admin` editorial queue. It is intentionally not production authentication; add auth and server-side authorization before deploying private content.
- `published: boolean` as the single publication source of truth. Unpublished or future-dated articles are not listed, rendered, or included in sitemaps.
- Drizzle schema for PostgreSQL, including indexed publication and section fields.

## Local setup

Requirements: Node.js 20+, Terraform 1.6+, and a PostgreSQL database (Supabase for deployed environments or local Postgres for development).

```bash
npm install
cp .env.example .env.local
# Edit .env.local with a real local/preview NON_PRODUCTION_TRANSACTION_POOLER_URL.
npm run dev
```

Open <http://localhost:3006>. The public site is <https://wealthscapefinance.fyi>. The public site and admin dashboard intentionally contain no demo content. `src/lib/articles.ts` reads real article records from Supabase through Drizzle; with an empty database, the UI remains empty.

## Code quality and push checks

```bash
npm run format        # format source files with Prettier
npm run format:check  # verify formatting
npm run lint          # run ESLint and Next.js Core Web Vitals rules
npm run verify        # formatting, lint, and production build
```

Enable the versioned pre-push hook once:

```bash
git config core.hooksPath .githooks
```

After that, a push runs the full verification command before Git sends commits to the upstream repository.

## Environment variables

`.env.example` contains placeholders only. Never commit `.env.local`, production credentials, or real connection strings.

- `PRODUCTION_TRANSACTION_POOLER_URL`: Supabase transaction-pooler PostgreSQL connection string for the deployed production runtime. Keep it server-only.
- `NON_PRODUCTION_TRANSACTION_POOLER_URL`: Supabase transaction-pooler PostgreSQL connection string for local and preview runtime traffic. Keep it server-only.
- `MIGRATION_SESSION_POOLER_URL`: Supabase session-pooler PostgreSQL connection string for Drizzle migrations and CI. Keep it server-only.
- `DIRECT_CONNECTION_URL`: reserved and unused. Do not configure it.
- `NEXT_PUBLIC_SITE_URL`: canonical site origin, such as `https://news.example.com`. This is public and used for canonical URLs, structured data, sitemaps, and robots metadata.
- `CONTENT_MODE`: use `published` by default. Set `dev_unpublished` only in local development to preview unpublished Supabase articles through Drizzle. Production forcibly falls back to published-only content.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, and `ADMIN_ROLE`: server-only credentials for the authenticated `/admin` area. Generate the password hash with `npm run admin:hash -- 'your-password'`. Admin pages and publishing actions enforce the configured role on the server.

The database module imports `server-only` and selects the production or non-production transaction-pooler URL by deployment context. It uses `postgres` + Drizzle with one connection per warm Vercel instance, prepared statements disabled for transaction pooling, and SSL required. Use separate database branches or databases for local, preview, and production environments.

## Drizzle migrations

The Drizzle configuration reads `MIGRATION_SESSION_POOLER_URL` and uses `src/db/schema.ts` as its schema source.

```bash
npm run db:generate  # generate a committed SQL migration after schema changes
npm run db:migrate   # apply committed migrations to the MIGRATION_SESSION_POOLER_URL database
npm run db:studio    # inspect the database locally
```

Run migrations as a controlled release step, not during a request. `drizzle-kit push` is intentionally not part of the standard scripts; use it only for disposable local experimentation. Before production, review generated SQL and make schema changes backward-compatible with the currently deployed app.

## Vercel deployment

### Terraform

Vercel infrastructure is managed from `terra/`. Terraform creates the Vercel project, optional GitHub connection, production branch, runtime environment variables, and optional custom domain. It does not manage the PostgreSQL schema.

```bash
cd terra
cp terraform.tfvars.example terraform.tfvars
# Set TF_VAR_vercel_api_token through a shell or CI secret.
terraform init
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

Run Drizzle migrations separately with `MIGRATION_SESSION_POOLER_URL` supplied only to the migration job:

```bash
MIGRATION_SESSION_POOLER_URL="postgresql://..." npm run db:migrate
```

The production and non-production transaction-pooler variables are used by application runtime traffic. The session-pooler migration variable is used by build/CI migration jobs.

Do not paste secrets into source files, `vercel.json`, Terraform variable files, or committed shell scripts. Keep Terraform state in a protected remote backend when the project is shared. If the project later uses a migration build hook, make it an explicit, reviewed release command and ensure it targets the correct environment.

## Next steps before production

- Replace the in-memory repository with Drizzle queries in a server-only data-access module.
- Add authentication, role-based authorization, CSRF-safe mutations, and audit logs to `/admin`.
- Add ingestion jobs, source licensing checks, corrections history, and editorial review states.
- Add image storage/processing and verify hero-image rights and stable absolute URLs.
- Measure LCP, INP, and CLS for homepage, category, and article templates in field data and CI.

