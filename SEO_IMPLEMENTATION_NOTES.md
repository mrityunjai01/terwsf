# SEO implementation notes

This file records implementation learnings from the authoritative repository guides and production checks. The authoritative requirements remain:

- `FINANCE_NEWS_ARCHITECTURE.md`
- `SEO_NEWS_GUIDE.md`
- `ARTICLE_TEMPLATE_REFERENCE.md`

## Current implementation lessons

- Keep local development URLs separate from production canonical URLs. Local development uses `http://localhost:3006`; production uses `https://wealthscapefinance.fyi` without `www`.
- Terraform must provision production `NEXT_PUBLIC_SITE_URL` from a production env file, while local Next.js development reads the local env file.
- `.env.local` is not automatically loaded by Terraform. The Terraform wrapper maps dotenv values to `TF_VAR_*` variables and keeps `VERCEL_API_TOKEN` provider-only.
- `/markets` and `/technology` must be real server-rendered routes before navigation or sitemap links are added.
- Category pages must query real published Drizzle content, use controlled category values, expose canonical metadata, and never render fabricated article data.
- Regular sitemaps should include canonical production URLs for the homepage, indexable category pages, authors, and published articles only.
- News sitemaps must return valid XML, include only published past-dated articles from the last 48 hours, and cap each file at 1,000 entries. Database failures must not produce a broken XML endpoint or fabricated entries.
- `robots.txt` must list both regular and news sitemaps and use the production canonical URL.
- Every article needs a category, separate written-by and reviewed-by authors, accurate dates, source attribution, canonical metadata, and relevant tags. Categories, authors, and tags should be controlled relational data rather than free-form display strings.
- Web Vitals work must consider LCP, INP, and CLS separately for article and archive/category pages. Images need explicit dimensions, responsive sizing, and correct prioritization.

## Review rule

When these notes conflict with an authoritative guide, follow the authoritative guide and report the conflict. Do not add sample, placeholder, or fabricated editorial content to make a page appear complete.
