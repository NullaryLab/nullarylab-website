import type { Metadata } from "next";
import LegalShell, { LegalSection } from "@/components/LegalShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing use of the NullaryLab website, intellectual property, open-source software, and limitation of liability.",
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Use">
      <p>
        By accessing this website you agree to these Terms of Use. If you do not
        agree, please do not use the site.
      </p>

      <LegalSection heading="Intellectual property">
        <p>
          The NullaryLab name, branding, research notes, and proprietary core
          systems are the property of NullaryLab and are all rights reserved.
          Nothing on this site grants you a license to use them except as
          expressly stated.
        </p>
      </LegalSection>

      <LegalSection heading="Open-source software">
        <p>
          Public repositories released by NullaryLab are governed strictly by
          their respective open-source licenses (such as MIT or Apache-2.0).
          Open-source software is provided &ldquo;AS IS&rdquo; without warranty
          of any kind. Review each repository&rsquo;s license before use.
        </p>
      </LegalSection>

      <LegalSection heading="No financial advice">
        <p>
          Nothing on this website constitutes investment advice, a solicitation,
          or an offer to buy or sell any financial instrument. Research notes and
          any simulated or backtested metrics are illustrative only and do not
          guarantee future results.
        </p>
      </LegalSection>

      <LegalSection heading="Limitation of liability">
        <p>
          To the maximum extent permitted by law, NullaryLab shall not be liable
          for any indirect, incidental, or consequential damages arising from
          your use of, or inability to use, this website or its content.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          Questions about these terms? Email{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-ink underline underline-offset-2"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>
    </LegalShell>
  );
}