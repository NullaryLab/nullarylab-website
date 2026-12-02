import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type AalClaims = { aal?: string };

/**
 * Returns the authenticated user or null.
 * Validates via getUser() (contacts Supabase Auth) — never trust the cookie
 * alone inside Server Actions.
 */
export async function getAuthUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Authenticator Assurance Level from the session's JWT claims
 * ("aal1" | "aal2" | null). `aal` is not on the User object in this SDK
 * version, so read it from getClaims().
 */
export async function getAal(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as AalClaims | undefined;
  return claims?.aal ?? null;
}

export async function requireUser() {
  return getAuthUser();
}

/**
 * Returns the user only when the session is at AAL2 (MFA satisfied).
 * All admin mutations must use this.
 */
export async function requireAdmin() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.auth.getClaims();
  const aal = (data?.claims as AalClaims | undefined)?.aal;
  return aal === "aal2" ? user : null;
}