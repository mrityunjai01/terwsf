import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: `${site.url}/about` },
};

export default function AboutPage() {
  return (
    <TrustPage
      eyebrow="About the publication"
      title="About WealthScape Finance"
      intro="WealthScape Finance publishes concise coverage of markets, companies, technology, the economy, and policy."
    >
      <h2>Editorial scope</h2>
      <p>
        Our articles are classified as news, analysis, opinion, or reportage. Published stories
        identify their source, writer, reviewer, publication time, and update time.
      </p>
      <h2>Independence</h2>
      <p>
        WealthScape Finance is not affiliated with, endorsed by, or operated by Fidelity
        Investments, Wealthscape, or Wealthscape Investor.
      </p>
      <h2>Publisher information</h2>
      <p>
        • Grievance Redressal Details: Rajneesh Gharepen, 104B, Suhas Nagar Colony, Bhusawal,
        Jalgaon-425201, grievance@wealthscapefinance.fyi • Wealthscape Finance Consultancy India as
        a licensed digital platform (ICL9358)
      </p>
    </TrustPage>
  );
}
