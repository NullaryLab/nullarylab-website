"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/auth";
import { siteConfigSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "./_state";

function fail(message: string): ActionState {
  return { ok: false, message };
}

export async function saveSiteConfig(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");

  const parsed = siteConfigSchema.safeParse({
    key: String(formData.get("key") ?? ""),
    value: String(formData.get("value") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: "A key is required." };
  }

  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase.from("site_config").upsert(
    {
      key: parsed.data.key,
      value: parsed.data.value,
    },
    { onConflict: "key" },
  );
  if (error) return fail(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("config.upsert", parsed.data.key);
  return { ok: true, message: "Configuration saved." };
}

export async function deleteSiteConfig(key: string): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase.from("site_config").delete().eq("key", key);
  if (error) return fail(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("config.delete", key);
  return { ok: true, message: "Configuration deleted." };
}