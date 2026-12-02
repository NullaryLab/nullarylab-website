"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import * as Sentry from "@sentry/nextjs";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getClientIp, hashToken, limitLogin } from "@/lib/rateLimit";
import type { ActionState } from "./_state";

const SESSION_START_COOKIE = "nl_admin_start";
const SESSION_ACTIVE_COOKIE = "nl_admin_active";
const ABSOLUTE_MS = 12 * 60 * 60 * 1000;

export async function signIn(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Supabase is not configured. Set the env vars to enable admin login.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, message: "Email and password are required." };
  }

  // Throttle login attempts per IP+email (fail-open when Upstash is unset).
  const ip = getClientIp(await headers());
  const limit = await limitLogin(ip, email);
  if (!limit.ok) {
    return {
      ok: false,
      message: "Too many sign-in attempts. Please try again later.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // Do not leak account state (no "email not confirmed" / enumeration).
    Sentry.captureMessage("admin_login_failed", {
      level: "warning",
      extra: {
        ipHash: ip ? hashToken(ip) : "",
        emailHash: hashToken(email),
      },
    });
    return { ok: false, message: "Invalid email or password." };
  }

  // Absolute session start marker for the 12h cap.
  const cookieStore = await cookies();
  cookieStore.set(SESSION_START_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    path: "/admin",
    maxAge: Math.floor(ABSOLUTE_MS / 1000),
  });

  revalidatePath("/admin");

  // MFA: password-only sessions (aal1) must enroll or challenge TOTP.
  const { data: claimsData } = await supabase.auth.getClaims();
  const aal = (claimsData?.claims as { aal?: string } | undefined)?.aal;
  if (aal !== "aal2") {
    redirect("/admin/mfa");
  }
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_START_COOKIE);
  cookieStore.delete(SESSION_ACTIVE_COOKIE);
  revalidatePath("/admin");
  redirect("/admin/login");
}