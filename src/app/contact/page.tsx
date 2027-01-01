import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: `${site.url}/contact` },
};

export default function ContactPage() {
  return (
    <TrustPage
      eyebrow="Get in touch"
      title="Contact WealthScape Finance"
      intro="Contact information for editorial corrections, source concerns, and other publisher inquiries."
    >
      <h2>Editorial matters</h2>
      <p>
        Please contact us for inquiries <strong>info@wealthscapefinance.fyi</strong>
      </p>
      <h2>What to include</h2>
      <p>
        For a correction or source concern, include the article URL, the specific claim, the
        supporting source, and your preferred way to receive a response.
      </p>
    </TrustPage>
  );
}
