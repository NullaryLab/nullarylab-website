const DEFAULT_SITE_URL = "https://nullarylab.vercel.app";
const DEFAULT_CONTACT_EMAIL = "nullarylab@outlook.com";

function normalizeUrl(raw: string | undefined): string {
  const fallback = DEFAULT_SITE_URL;
  if (!raw) return fallback;
  try {
    const url = new URL(raw);
    return url.origin + (url.pathname === "/" ? "" : url.pathname);
  } catch {
    return fallback;
  }
}

export const SITE_URL = normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || DEFAULT_CONTACT_EMAIL;

export const SITE_NAME = "NullaryLab";
export const SITE_TAGLINE =
  "Quantitative Finance Research and Trading Systems";
export const SITE_DESCRIPTION =
  "NullaryLab advances quantitative trading through research and engineering — proprietary systematic trading engines internally, open-source market data systems, risk primitives, and research tooling for the quantitative community.";

export const GITHUB_ORG_URL = "https://github.com/NullaryLab";
export const GITHUB_REPOS_API =
  "https://api.github.com/orgs/NullaryLab/repos?sort=updated&per_page=6";

export const SECURITY_CONTACT = `mailto:${CONTACT_EMAIL}`;