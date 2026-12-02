import Image from "next/image";
import { Github } from "lucide-react";
import {
  CONTACT_EMAIL,
  GITHUB_ORG_URL,
  SITE_TAGLINE,
} from "@/lib/site";

const DISCLAIMER =
  "NullaryLab operates strictly for proprietary research and internal systematic trading. Nothing on this website constitutes investment advice, a solicitation, or an offer to buy or sell any financial instrument. Simulated or backtested metrics are illustrative only and do not guarantee future results.";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Image
              src="/assets/nullarylab-logo-01.svg"
              alt="NullaryLab"
              width={120}
              height={38}
              className="h-7 w-auto"
            />
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {SITE_TAGLINE}
            </p>
            <a
              href={GITHUB_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mono mt-4 inline-flex items-center gap-2 text-[11px] text-ink-faint transition-colors hover:text-emerald-accent"
            >
              <Github className="h-3.5 w-3.5" />
              github.com/NullaryLab
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <h3 className="mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                Legal
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a href="/privacy" className="text-ink-muted hover:text-ink">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="text-ink-muted hover:text-ink">
                    Terms of Use
                  </a>
                </li>
                <li>
                  <a
                    href="/.well-known/security.txt"
                    className="text-ink-muted hover:text-ink"
                  >
                    Security
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                Contact
              </h3>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-ink-muted hover:text-ink"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li>
                  <a href="#contact" className="text-ink-muted hover:text-ink">
                    Collaboration
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-10 max-w-4xl text-[11px] leading-relaxed text-ink-faint">
          {DISCLAIMER}
        </p>

        <p className="mono mt-6 text-[11px] text-ink-faint">
          © {new Date().getFullYear()} NullaryLab. All rights reserved.
        </p>
      </div>
    </footer>
  );
}