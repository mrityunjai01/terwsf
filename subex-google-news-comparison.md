# ScanX vs WealthScape: Subex article comparison

## Scope and evidence

Compared:

- WealthScape live article: `https://www.wealthscapefinance.fyi/article/subex-renews-ai-analytics-deal-with-african-mobile-money-platform-worth-1-02-million-ee4d6d70`
- ScanX URL supplied by the user: `https://scanx.trade/stock-market-news/companies/subex-wins-rs-1-02-lakh-work-order-african-fintech-platform-ai/60248707`
- Downloaded file: `~/Downloads/https___scanx.trade_stock-market-news_companies_subex-secures-1-17-million-contract-upgrade-partner-billing-southeast_60330574.html`

Important limitation: the downloaded ScanX file is the saved source of ScanX article `60330574` about a `$1.17 million` contract. It contains the `$1.02 million` article as embedded related/article-state data, but it does **not** contain the exact supplied ScanX URL `60248707`. The embedded `$1.02 million` record has ID `60248510` and slug `subex-wins-contract-worth-about-usd-1-02-million-two-year-ai`.

Therefore, ScanX page-level metadata for the exact supplied URL still needs to be verified from a direct HTML download. The content record below is nevertheless useful for comparing the article data and editorial format.

## Executive conclusion

The strongest WealthScape problem found is not that its article page is blocked or non-indexable. The page is crawlable and has most expected SEO elements. The strongest operational risk is that the article is currently absent from the WealthScape news sitemap because it has passed the strict 48-hour Google News sitemap window.

Other concerns are consistency and editorial-quality issues that can weaken classification or trust:

1. The WealthScape HTML title does not exactly match its visible H1 or JSON-LD headline.
2. The article is classified as `Markets`, while ScanX classifies the same story as `companies` and the subject is a company contract.
3. WealthScape describes the deal as a renewal/extension, while the ScanX embedded record calls it a new contract. The source filing should decide the wording, and both sites should describe the event consistently.
4. WealthScape's image alt text contains promotional/generated wording rather than a factual image description.
5. WealthScape labels the source `BSE India RSS`, although the linked source is a BSE corporate-filing PDF.
6. The WealthScape article is much thinner than the ScanX article template: it has no visible H2 sections, data table, key-highlights block, or FAQ.

None of these alone proves why Google News selected ScanX. Google News inclusion is not determined solely by schema markup. Google also considers crawl/discovery timing, source-level history, topical classification, originality, quality, and whether the page is eligible and available when Google crawls it.

## Side-by-side comparison

| Area | ScanX embedded `$1.02m` record | WealthScape live page | Concern |
|---|---|---|---|
| Article identity | `Subex wins contract worth about USD 1.02 million for two-year AI analytics services` | `Subex renews AI analytics deal with African mobile money platform worth $1.02 million` | Different framing; verify which wording matches the BSE filing. |
| Article ID/URL | ID `60248510`; slug `subex-wins-contract-worth-about-usd-1-02-million-two-year-ai` | Slug ends `ee4d6d70` | Not the same URL or database record. The supplied ScanX ID `60248707` was not present in the downloaded file. |
| Publication timestamp | `2026-12-31T07:41:58.667Z` in embedded record | `2026-12-31T07:54:00.457Z` | ScanX record is about 12 minutes earlier, giving it an earlier discovery window. |
| Category | `companies` | Visible category and JSON-LD: `Markets` | Classification mismatch. Company contract should likely use the controlled `Companies` category. |
| Source | Embedded record: `LiveSquawk` | Visible source: `BSE India RSS`; link resolves to a BSE PDF | Source naming is inconsistent and should identify the actual source accurately. |
| Author | `Naman Sharma` / display name `Naman S` | Written by `Ajeet Sharma`; reviewed by `Lefel Lawej` | Different editorial identity and review model. WealthScape author pages and credentials should be checked. |
| Read time | `0 min` in ScanX record | `2 min` on WealthScape | ScanX's value is clearly poor metadata, so this is not a reason to imitate ScanX. |
| Content structure | H2 sections, Markdown table, bullets, and FAQ questions are present in the embedded article content | Paragraphs only; no visible H2, table, highlights, or FAQ | WealthScape is less structured and provides fewer explicit topical signals. |
| Source link in body | Embedded content links to ScanX's Subex company page; source field says LiveSquawk | WealthScape links to the BSE filing PDF | WealthScape has the stronger primary-source destination, but its label should be corrected. |
| Robots/canonical | The saved file shows a canonical for the outer `60330574` page; exact target page metadata unavailable | `index, follow, max-image-preview:large`; canonical points to the WealthScape URL | WealthScape's basic indexability signals look correct. Exact ScanX target metadata remains unverified. |
| Structured data | Exact target JSON-LD not available in the saved file | `NewsArticle` JSON-LD is present and broadly matches visible content | Schema presence is not the missing piece by itself. |
| News sitemap | Not available from the supplied ScanX snapshot | Current WealthScape `/news-sitemap.xml` does not contain this article | This is the clearest current discoverability issue. |

## WealthScape-specific concerns

### 1. Current news-sitemap exclusion

At the time of inspection, the WealthScape article had:

- `datePublished`: `2026-12-31T07:54:00.457Z`
- inspection time: approximately `2027-01-02T08:18:20Z`
- age: slightly more than 48 hours

The live `/news-sitemap.xml` did not contain the article. The repository implementation correctly applies a 48-hour cutoff, so exclusion after that point is expected. However, verify that the article was present in the sitemap during its first 48 hours. If it was not, Google may have had less opportunity to discover it as a news story.

The route currently uses:

```ts
const cutoff = Date.now() - 48 * 60 * 60 * 1000;
```

This is consistent with the repository requirements. Do not extend the window merely to keep this article in the news sitemap.

### 2. Title and headline mismatch

WealthScape currently emits:

- HTML title: `Subex renews African mobile money AI analytics deal worth $1.02 million | WealthScape Finance`
- H1: `Subex renews AI analytics deal with African mobile money platform worth $1.02 million`
- JSON-LD `headline`: same as the H1

The title, H1, Open Graph title, Twitter title, and JSON-LD headline should use one consistent editorial headline. The site name can remain in the `<title>` suffix, but the article headline itself should not change between fields.

### 3. Category mismatch

WealthScape renders the story under `Markets`, and its JSON-LD says:

```json
"articleSection": "Markets"
```

The ScanX record categorizes the story as `companies`. The story concerns a specific company contract, so `Companies` is the more natural controlled category under this repository's taxonomy. If `Markets` is intentionally used, the editorial rationale should be consistent across the page, category URL, internal links, sitemap context, and structured data.

### 4. Renewal/extension versus new contract

WealthScape's headline and body describe a two-year extension/renewal. The ScanX embedded record says:

> Subex has secured a new contract worth about USD 1.02 million...

This is a material factual distinction. Check the BSE filing and select one precise description:

- a new contract;
- a renewal/extension of an existing contract; or
- a new two-year order associated with an existing customer relationship.

Do not let the headline say `renews` while the source only establishes a new order, or vice versa.

### 5. Source-label mismatch

WealthScape visibly says `Source: BSE India RSS`, but the hyperlink is a BSE corporate-filing PDF. A better label would be something such as `BSE India corporate filing` or the exact filing source name.

The page should also make clear whether the article is a summary of the filing, a report based on a licensed feed, or original analysis. The repository requirements call for source name, URL, publication date, and retrieval context where applicable.

### 6. Generated or promotional image alt text

The WealthScape hero image alt text ends with language equivalent to:

> stock market news visual for intent-driven, unique proprietary research

That is not a factual description of the image. It reads like prompt or SEO-generation residue. Replace it with a concise description of what the image actually depicts. This is primarily an accessibility and trust concern, not a known standalone Google News exclusion reason.

### 7. Thin article presentation

The WealthScape page has a headline, dek, byline/reviewer line, hero image, paragraphs, and source link. It does not visibly include the richer structure described in the repository's article template:

- key highlights;
- H2 sections;
- an accessible data table;
- a clearly labeled conclusion/investor takeaway;
- FAQ where genuinely useful;
- related links beyond the generic related-coverage area.

This is not a strict Google News eligibility checklist, but it makes the page less differentiated and less useful than the ScanX presentation. Add structure only when it adds factual value; do not manufacture sections or claims.

### 8. Source-supported context needs review

WealthScape includes additional context about other Subex Africa contracts, company history, and management commentary. Each additional number, date, quote, and comparison should be traceable to a source. The linked BSE filing may not support every contextual statement. Unsupported context can reduce trust even when the main contract fact is accurate.

### 9. Article freshness and update handling

WealthScape has:

- `datePublished`: December 31, 2026
- `dateModified`: January 1, 2027

The news sitemap correctly uses the original publication date rather than resetting it to the update date. Confirm that the January 1 modification was material and that the visible update timestamp describes the change. Updating a story should not be used to extend Google News eligibility.

## ScanX-specific observations from the downloaded snapshot

The ScanX page appears to have several weak or unusual signals despite the user's observation that Google News surfaced it:

- the embedded target record says `readtime: "0 min"`;
- the target record says `publish_tag: false`;
- the target record names `LiveSquawk` as the source;
- the record has a generic author identity (`Naman Sharma` / `Naman S`);
- the article content is heavily templated, with a contract table, bullet highlights, and FAQ questions;
- the downloaded file is not the exact target URL and therefore cannot prove the exact target page's canonical, robots, or JSON-LD output.

This is important: ScanX's apparent inclusion demonstrates that Google News can surface a page despite weak-looking fields such as `0 min` read time. It does **not** prove that every ScanX page-level signal is better than WealthScape's, nor that WealthScape should copy those fields.

## Likely priority order

1. Verify whether the WealthScape article was present in `/news-sitemap.xml` during its first 48 hours.
2. Make the title, H1, Open Graph title, Twitter title, JSON-LD headline, and news-sitemap title identical.
3. Correct the category to `Companies` if that is the editorially accurate controlled category.
4. Verify the BSE filing and resolve `new contract` versus `renewal/extension`.
5. Correct the source label and remove generated promotional wording from image alt text.
6. Add useful article structure and source-supported context.
7. Use Google Search Console URL Inspection to check whether the WealthScape URL is indexed, crawled, or excluded, and inspect the News tab or Search appearance data if available.

## What this comparison does not establish

This comparison does not establish that the WealthScape article is manually or algorithmically banned from Google News. It establishes that the page has ordinary indexability and structured-data signals, while currently missing from the time-limited news sitemap and containing several consistency/editorial-quality concerns. A definitive Google News diagnosis requires Search Console data and the exact ScanX target HTML.
