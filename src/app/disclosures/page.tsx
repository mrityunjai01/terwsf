import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Disclosures",
  alternates: { canonical: `${site.url}/disclosures` },
};

export default function DisclosuresPage() {
  return (
    <TrustPage
      eyebrow="Transparency"
      title="Disclosures"
      intro="Important information about independence, conflicts, sponsorship, and financial content."
    >
      <h2>Brand independence</h2>
      <p>
        WealthScape Finance is not affiliated with, endorsed by, or operated by Fidelity
        Investments, Wealthscape, or Wealthscape Investor.
      </p>
      <h2>Conflicts and sponsorship</h2>
      <p>
        Wealthscape finance is owned and operated by Wealthscape Finance Consultancy as a licensed
        digital platform (ICL9358) under the DBE records. Any material conflict relevant to a story
        is also discussed in that story itself.
      </p>
      <h2>Investment disclaimer</h2>
      <p>
        Market information is provided for journalism and general information. It is not
        individualized investment, legal, tax, or accounting advice, and past performance does not
        guarantee future results.
      </p>
    </TrustPage>
  );
}
