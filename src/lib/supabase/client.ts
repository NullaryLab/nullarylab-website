"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config";

export function createClient() {
  return createBrowserClient(
    SUPABASE_URL as string,
    SUPABASE_PUBLISHABLE_KEY as string,
  );
}