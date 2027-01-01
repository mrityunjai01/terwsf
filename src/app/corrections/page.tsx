import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Corrections",
  alternates: { canonical: `${site.url}/corrections` },
};

export default function CorrectionsPage() {
  return (
    <TrustPage
      eyebrow="Accuracy"
      title="Corrections"
      intro="We correct material errors and preserve an accurate record of changes to published coverage."
    >
      <h2>How corrections work</h2>
      <p>
        When a published article contains a material error, the article is corrected, its updated
        timestamp is changed, and the correction is described where appropriate. We do not change an
        original publication date merely to make an older story appear fresh.
      </p>
      <h2>Correction record</h2>
      <p>No correction entries have been published on this page yet.</p>
    </TrustPage>
  );
}
