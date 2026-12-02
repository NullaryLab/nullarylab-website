import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

// Lightweight DB ping so an external cron (GitHub Actions) can keep the
// Supabase free-tier project active. Performs a single SELECT on site_config.
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, status: "no_supabase" },
      { status: 503 },
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_config")
      .select("key")
      .limit(1);
    if (error) {
      return NextResponse.json(
        { ok: false, status: "db_error" },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true, status: "healthy" });
  } catch {
    return NextResponse.json(
      { ok: false, status: "unreachable" },
      { status: 503 },
    );
  }
}