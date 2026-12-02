import {
  createServerClient,
  type CookieOptions,
} from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  isSupabaseConfigured,
} from "@/lib/supabase/config";

const SESSION_START_COOKIE = "nl_admin_start";
const SESSION_ACTIVE_COOKIE = "nl_admin_active";
const IDLE_MS = 30 * 60 * 1000; // 30 minutes
const ABSOLUTE_MS = 12 * 60 * 60 * 1000; // 12 hours

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Without Supabase configured (local preview), skip auth so the app renders.
  if (!isSupabaseConfigured()) {
    return response;
  }

  const supabase = createServerClient(
    SUPABASE_URL as string,
    SUPABASE_PUBLISHABLE_KEY as string,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: { name: string; value: string; options: CookieOptions }[],
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refresh + validate the session. getUser() contacts Supabase Auth.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // `aal` lives in the JWT claims, not on the User object in this SDK version.
  const { data: claimsData } = await supabase.auth.getClaims();
  const aal = (claimsData?.claims as { aal?: string } | undefined)?.aal ?? null;

  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const isMfa = pathname.startsWith("/admin/mfa");
  const isAdmin = pathname.startsWith("/admin");

  // --- Session expiry (absolute 12h + idle 30m) ---
  if (user && !isLogin) {
    const now = Date.now();
    const startRaw = request.cookies.get(SESSION_START_COOKIE)?.value;
    const activeRaw = request.cookies.get(SESSION_ACTIVE_COOKIE)?.value;
    const start = startRaw ? Number(startRaw) : NaN;
    const active = activeRaw ? Number(activeRaw) : NaN;

    const absoluteExpired = Number.isFinite(start) && now - start > ABSOLUTE_MS;
    const idleExpired = Number.isFinite(active) && now - active > IDLE_MS;

    if (absoluteExpired || idleExpired) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      const redirectResponse = NextResponse.redirect(url);
      // Carry cleared auth cookies onto the redirect response.
      response.cookies.getAll().forEach((c) =>
        redirectResponse.cookies.set(c.name, c.value, c),
      );
      redirectResponse.cookies.delete(SESSION_START_COOKIE);
      redirectResponse.cookies.delete(SESSION_ACTIVE_COOKIE);
      return redirectResponse;
    }

    // Refresh idle marker.
    response.cookies.set(SESSION_ACTIVE_COOKIE, String(now), {
      httpOnly: true,
      sameSite: "lax",
      path: "/admin",
      maxAge: Math.floor(IDLE_MS / 1000),
    });
  }

  // --- Unauthenticated access ---
  if (!user && isAdmin && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // --- Logged in on login page ---
  if (user && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = aal === "aal2" ? "/admin" : "/admin/mfa";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // --- MFA gate: aal1 users must complete MFA first ---
  if (user && isAdmin && !isLogin && !isMfa && aal !== "aal2") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/mfa";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};