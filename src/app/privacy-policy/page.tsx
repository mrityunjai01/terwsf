import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  alternates: { canonical: `${site.url}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <TrustPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="This page describes how WealthScape Finance should document its treatment of visitor and editorial data."
    >
      <h2>Policy status</h2>
      <p>
        Third-Party Cookies Notice Our website does not directly create, collect, or store cookies
        for tracking or advertising purposes. However, please note that certain third-party
        services, tools, or embedded content integrated into our website (such as analytics
        providers, external links, maps, videos, or other third-party platforms) may independently
        use cookies or similar technologies. These third parties may collect certain technical
        information about your visit in accordance with their own privacy policies and cookie
        practices. We do not control the cookies or data collection activities of these external
        services. By continuing to use our website, you acknowledge that third-party services may
        operate independently and may apply their own cookie policies. For further information about
        how third parties handle your data, we recommend reviewing their respective privacy
        policies. If you have any questions regarding this notice, please contact us through our
        website&apos;s contact page.
      </p>
    </TrustPage>
  );
}
