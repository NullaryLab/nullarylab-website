"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/auth";
import { researchNoteSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "./_state";

function fail(message: string): ActionState {
  return { ok: false, message };
}

export async function saveResearchNote(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");

  const parsed = researchNoteSchema.safeParse({
    code: String(formData.get("code") ?? ""),
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? ""),
    abstract: String(formData.get("abstract") ?? ""),
    methodology_md: String(formData.get("methodology_md") ?? ""),
    equation: String(formData.get("equation") ?? ""),
    published: formData.get("published") === "on",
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
    code: parsed.data.code,
    title: parsed.data.title,
    category: parsed.data.category,
    abstract: parsed.data.abstract,
    methodology_md: parsed.data.methodology_md,
    equation: parsed.data.equation,
    published: parsed.data.published,
  };

  if (id) {
    const { error } = await supabase
      .from("research_notes")
      .update(payload)
      .eq("id", id);
    if (error) return fail(error.message);
  } else {
    const { error } = await supabase.from("research_notes").insert(payload);
    if (error) return fail(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit(
    id ? "research.update" : "research.create",
    id || parsed.data.code,
    { code: parsed.data.code, published: parsed.data.published },
  );
  return { ok: true, message: id ? "Note updated." : "Note created." };
}

export async function toggleResearchPublished(
  id: string,
  published: boolean,
): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("research_notes")
    .update({ published })
    .eq("id", id);
  if (error) return fail(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("research.publish", id, { published });
  return { ok: true, message: published ? "Note published." : "Note unpublished." };
}

export async function deleteResearchNote(id: string): Promise<ActionState> {
  const user = await requireAdmin();
  if (!user) return fail("Unauthorized.");
  if (!isSupabaseConfigured()) return fail("Supabase is not configured.");

  const supabase = await createClient();
  const { error } = await supabase.from("research_notes").delete().eq("id", id);
  if (error) return fail(error.message);

  revalidatePath("/");
  revalidatePath("/admin");
  await logAudit("research.delete", id);
  return { ok: true, message: "Note deleted." };
}