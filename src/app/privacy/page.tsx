import type { Metadata } from "next";
import LegalShell, { LegalSection } from "@/components/LegalShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NullaryLab collects, uses, and protects data — aligned with GDPR, CCPA, and the Philippine Data Privacy Act (RA 10173).",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <p>
        This Privacy Policy explains what data NullaryLab (&ldquo;we&rdquo;,
        &ldquo;us&rdquo;) collects through this website, why we collect it, and
        the rights you have over your data.
      </p>

      <LegalSection heading="Data we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-ink">Inquiry submissions.</strong> When you
            use the collaboration form, your name, email, topic, and message are
            stored in our Supabase <code className="mono">inquiries</code> table
            so we can respond and route your request.
          </li>
          <li>
            <strong className="text-ink">Server logs.</strong> Our hosting
            provider (Vercel) processes standard technical logs (such as IP
            address, user agent, and request metadata) for security and
            reliability.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="What we do not do">
        <p>
          We do not use third-party advertising trackers, and we do not sell or
          rent your personal data. This site uses only essential cookies, so no
          intrusive cookie consent banner is required.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights">
        <p>
          Depending on your jurisdiction, you may have rights to access,
          correct, or delete your personal data, and to object to or restrict
          processing. We honor requests under the EU/UK GDPR, the California
          Consumer Privacy Act (CCPA), and the Philippine Data Privacy Act of
          2012 (RA 10173).
        </p>
        <p>
          To request access to or deletion of your data, contact us at{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-ink underline underline-offset-2"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="Data retention & security">
        <p>
          Inquiry data is retained only as long as needed to handle your request
          or meet legal obligations. Access to stored data is protected by
          authentication and database row-level security.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          Questions about this policy? Email{" "}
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