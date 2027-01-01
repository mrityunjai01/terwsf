import type { Metadata } from "next";
import { TrustPage } from "@/src/app/_components/trust-page";
import { site } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  alternates: { canonical: `${site.url}/terms` },
};

export default function TermsPage() {
  return (
    <TrustPage
      eyebrow="Legal"
      title="Terms of use"
      intro="The terms governing use of WealthScape Finance content must be supplied and verified by the publisher."
    >
      <p>
        The content and services provided by Wealthscape Consultancy India (hereinafter referred as
        Wealthscape), including those offered through various subscriptions or accessible on this
        website, are solely for general informational use. The material available on website(s) or
        provided in form of reports or otherwise does not consider individual financial goals,
        circumstances, or needs of an individual, and should not be interpreted as personalized
        financial or investment advice. Investors are encouraged to seek professional guidance from
        licensed advisors before making any investment decisions based on the insights provided. The
        website, serves as a platform for financial education, company data, and news, offering
        general information only. It does not constitute any form of financial or investment
        advisory service. Links to third-party content are offered solely for informational
        purposes, with no endorsement or guarantee of accuracy from Wealthscape. Reproduction or use
        of any material from this website is strictly prohibited without written consent from
        Wealthscape. Potential investors should note that certain investments or products discussed
        may be accompanied by a product disclosure statement or offer document, which should be
        reviewed prior to making any acquisition decision. Any information related to the past
        performance of investments is not a reliable indicator of future results. All examples of
        potential investment opportunities are for illustrative purposes only and may not be
        applicable to all investors. Wealthscape’s research and reports are general in nature and do
        not represent offers to buy or sell securities. While every effort is made to ensure the
        accuracy and timeliness of the information provided, Wealthscape does not warrant or
        guarantee its completeness or reliability. Investments in securities and other financial
        products inherently involve risk, including the risk of capital loss, and market conditions
        may result in fluctuating outcomes. Investors are advised to carefully evaluate their
        personal objectives, risk tolerance, and financial position before making any decisions.
        Wealthscape assumes no responsibility for any loss or damage arising from the use of its
        services or materials, nor for third-party content linked on its website. This includes
        errors, inaccuracies, or technical issues encountered on the platform. By accessing and
        using this website, users accept the terms of this disclaimer and acknowledge responsibility
        for their investment decisions.
      </p>
    </TrustPage>
  );
}
