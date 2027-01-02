import postgres from "postgres";

const VALID_ARTICLE_TYPES = new Set([
  "NewsArticle",
  "AnalysisNewsArticle",
  "OpinionNewsArticle",
  "ReportageNewsArticle",
]);
const VALID_CATEGORIES = new Set(["Markets", "Companies", "Technology", "Economy", "Policy"]);

function getRuntimeDatabaseUrl(value) {
  const url = new URL(value);
  if (url.hostname.endsWith(".pooler.supabase.com") && url.port === "5432") {
    url.port = "6543";
  }
  return url.toString();
}

function validateArticle(row) {
  const reasons = [];
  const categories = row.categories ?? [];

  if (!row.written_author_verified) reasons.push("writtenBy is missing or unverified");
  if (!row.reviewed_author_verified) reasons.push("reviewedBy is missing or unverified");
  if (!categories.some((category) => VALID_CATEGORIES.has(category.name))) {
    reasons.push("no controlled category association");
  }
  if (!VALID_ARTICLE_TYPES.has(row.article_type)) {
    reasons.push(`invalid articleType: ${row.article_type}`);
  }
  if (!row.hero_image_url?.trim()) reasons.push("heroImageUrl is empty");
  if (!row.hero_image_alt?.trim()) reasons.push("heroImageAlt is empty");

  return reasons;
}

function formatDate(value) {
  return value instanceof Date ? value.toISOString() : (value ?? "null");
}

async function main() {
  const databaseUrl =
    process.env.VERCEL_ENV === "production"
      ? process.env.PRODUCTION_TRANSACTION_POOLER_URL
      : process.env.NON_PRODUCTION_TRANSACTION_POOLER_URL;
  if (!databaseUrl) {
    throw new Error(
      "A transaction-pooler URL is required. This validator is read-only.",
    );
  }

  const sql = postgres(getRuntimeDatabaseUrl(databaseUrl), {
    max: 1,
    prepare: false,
    ssl: "require",
  });

  try {
    const rows = await sql`
      SELECT
        a.id,
        a.slug,
        a.published,
        a.published_at,
        a.article_type,
        a.hero_image_url,
        a.hero_image_alt,
        writer.verified AS written_author_verified,
        reviewer.verified AS reviewed_author_verified,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object('slug', c.slug, 'name', c.name)
          ) FILTER (WHERE c.slug IS NOT NULL),
          '[]'::json
        ) AS categories
      FROM articles AS a
      LEFT JOIN authors AS writer ON writer.slug = a.written_by_author_slug
      LEFT JOIN authors AS reviewer ON reviewer.slug = a.reviewed_by_author_slug
      LEFT JOIN article_categories AS ac ON ac.article_id = a.id
      LEFT JOIN categories AS c ON c.slug = ac.category_slug
      GROUP BY a.id, writer.verified, reviewer.verified
      ORDER BY a.published DESC, a.published_at DESC NULLS LAST, a.slug
    `;

    const checked = rows.map((row) => ({ ...row, reasons: validateArticle(row) }));
    const published = checked.filter((row) => row.published);
    const publishedFailures = published.filter((row) => row.reasons.length > 0);
    const now = Date.now();
    const publicRows = published.filter(
      (row) => row.published_at instanceof Date && row.published_at.getTime() <= now,
    );
    const recentRows = publicRows.filter(
      (row) => now - row.published_at.getTime() <= 48 * 60 * 60 * 1000,
    );
    const jsonOutput = process.argv.includes("--json");

    if (jsonOutput) {
      console.log(
        JSON.stringify(
          {
            checked: checked.length,
            published: published.length,
            publishedFailures: publishedFailures.length,
            publishedPastDated: publicRows.length,
            recentPastDated48Hours: recentRows.length,
            failures: publishedFailures.map((row) => ({
              slug: row.slug,
              publishedAt: formatDate(row.published_at),
              reasons: row.reasons,
            })),
          },
          null,
          2,
        ),
      );
    } else {
      console.log(`Checked ${checked.length} articles.`);
      console.log(
        `Published: ${published.length}; published failures: ${publishedFailures.length}; ` +
          `past-dated public: ${publicRows.length}; news-eligible (48h): ${recentRows.length}.`,
      );
      if (publishedFailures.length > 0) {
        console.log("\nPublished articles failing Article validation:");
        for (const row of publishedFailures) {
          console.log(`- ${row.slug} (${formatDate(row.published_at)})`);
          for (const reason of row.reasons) console.log(`  - ${reason}`);
        }
      }
    }

    if (publishedFailures.length > 0) process.exitCode = 1;
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
