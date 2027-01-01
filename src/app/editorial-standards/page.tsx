import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Editorial standards",
  alternates: { canonical: `${site.url}/editorial-standards` },
};

export default function EditorialStandardsPage() {
  return (
    <TrustPage
      eyebrow="How we work"
      title="Editorial standards"
      intro="Our editorial standards explain how stories are sourced, written, reviewed, corrected, and labeled."
    >
      <h2>Sources and attribution</h2>
      <p>
        We identify the source of reported facts and link to the underlying filing, release,
        exchange, tribunal, or licensed feed where available.
      </p>
      <h2>Writing and review</h2>
      <p>
        Every public article resolves to a verified database author for both the written-by and
        reviewed-by fields. These roles remain separate even when one person performs both
        functions.
      </p>
      <h2>Article labels</h2>
      <p>
        Articles display their editorial type—NewsArticle, AnalysisNewsArticle, OpinionNewsArticle,
        or ReportageNewsArticle—when that value is present in the article record.
      </p>
      <h2>Finance content</h2>
      <p>
        We distinguish reported facts, source claims, analysis, and forward-looking statements.
        Nothing on this site is a promise of returns or personalized investment advice.
      </p>
    </TrustPage>
  );
}
