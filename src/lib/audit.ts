import { headers } from "next/headers";
import * as Sentry from "@sentry/nextjs";
import { createClient } from "@/lib/supabase/server";
import { getClientIp, hashToken } from "@/lib/rateLimit";

/**
 * Best-effort admin audit logging. Never throws — auditing must not break
 * the underlying mutation. Requires an AAL2 session.
 */
export async function logAudit(
  action: string,
  target = "",
  detail: Record<string, unknown> = {},
): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data: claimsData } = await supabase.auth.getClaims();
    const aal = (claimsData?.claims as { aal?: string } | undefined)?.aal;
    if (aal !== "aal2") return;

    const ip = getClientIp(await headers());

    await supabase.from("admin_audit_log").insert({
      actor_id: user.id,
      actor_email: user.email ?? "",
      action,
      target,
      detail,
      ip_hash: ip ? hashToken(ip) : "",
    });
  } catch (err) {
    // Never break the mutation, but surface the failure for visibility.
    Sentry.captureException(err);
  }
}