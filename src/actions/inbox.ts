"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "./_state";

function fail(message: string): ActionState {
  return { ok: false, message };
}

export async function setInquiryRead(
  id: string,
  isRead: boolean,
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("inquiries")
    .update({ is_read: isRead })
    .eq("id", id);
  if (error) return fail(error.message);

  revalidatePath("/admin");
  await logAudit("inquiry.read", id, { is_read: isRead });
  return { ok: true, message: isRead ? "Marked as read." : "Marked as unread." };
}

export async function deleteInquiry(id: string): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) return fail(error.message);

  revalidatePath("/admin");
  await logAudit("inquiry.delete", id);
  return { ok: true, message: "Inquiry deleted." };
}