"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/auth";
import { roadmapItemSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "./_state";

function fail(message: string): ActionState {
  return { ok: false, message };
}

export async function saveRoadmapItem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");

  const parsed = roadmapItemSchema.safeParse({
    repo_name: String(formData.get("repo_name") ?? ""),
    description: String(formData.get("description") ?? ""),
    language: String(formData.get("language") ?? "TypeScript"),
    status: String(formData.get("status") ?? "IN_PREP"),
    github_url: String(formData.get("github_url") ?? ""),
    sort_order: Number(formData.get("sort_order") ?? 0),
  });

  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] = [...(errors[key] ?? []), issue.message];
    }
    return { ok: false, message: "Please correct the fields.", errors };
  }

  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const id = String(formData.get("id") ?? "").trim();

  const payload = {
    repo_name: parsed.data.repo_name,
    description: parsed.data.description,
    language: parsed.data.language || "TypeScript",
    status: parsed.data.status,
    github_url: parsed.data.github_url ? parsed.data.github_url : null,
    sort_order: parsed.data.sort_order ?? 0,
  };

  if (id) {
    const { error } = await supabase
      .from("oss_roadmap")
      .update(payload)
      .eq("id", id);
    if (error) return fail(error.message);
  } else {
    const { error } = await supabase.from("oss_roadmap").insert(payload);
    if (error) return fail(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit(
    id ? "roadmap.update" : "roadmap.create",
    id || parsed.data.repo_name,
    { status: parsed.data.status },
  );
  return { ok: true, message: id ? "Roadmap item updated." : "Roadmap item added." };
}

export async function reorderRoadmap(
  orderedIds: string[],
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  for (let i = 0; i < orderedIds.length; i++) {
    const { error } = await supabase
      .from("oss_roadmap")
      .update({ sort_order: i + 1 })
      .eq("id", orderedIds[i]);
    if (error) return fail(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("roadmap.reorder", `${orderedIds.length} items`);
  return { ok: true, message: "Order updated." };
}

export async function deleteRoadmapItem(id: string): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase.from("oss_roadmap").delete().eq("id", id);
  if (error) return fail(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("roadmap.delete", id);
  return { ok: true, message: "Roadmap item deleted." };
}