import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

// Cache the DB result per instance so repeated pings (keep-alive cron, uptime
// monitors) don't hit Supabase on every request.
const CACHE_MS = 60_000;
let cache: { at: number; ok: boolean } | null = null;

// Lightweight DB ping so an external cron (GitHub Actions) can keep the
// Supabase free-tier project active. Performs a single SELECT on site_config.
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, status: "no_supabase" },
      { status: 503 },
    );
  }

  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) {
    return NextResponse.json(
      { ok: cache.ok, status: cache.ok ? "healthy" : "db_error", cached: true },
      { status: cache.ok ? 200 : 503 },
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_config")
      .select("key")
      .limit(1);
    const ok = !error;
    cache = { at: now, ok };
    return NextResponse.json(
      { ok, status: ok ? "healthy" : "db_error" },
      { status: ok ? 200 : 503 },
    );
  } catch {
    cache = { at: now, ok: false };
    return NextResponse.json(
      { ok: false, status: "unreachable" },
      { status: 503 },
    );
  }
}