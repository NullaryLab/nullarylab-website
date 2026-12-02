import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

// RFC 9116 security.txt, generated dynamically so contact + canonical URLs
// follow NEXT_PUBLIC_CONTACT_EMAIL / NEXT_PUBLIC_SITE_URL.
export async function GET() {
  const expires = new Date(
    Date.now() + 365 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const body = [
    `Contact: mailto:${CONTACT_EMAIL}`,
    `Expires: ${expires}`,
    `Preferred-Languages: en`,
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    ``,
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}