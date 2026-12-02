"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Trash2,
  Plus,
  Pencil,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  saveResearchNote,
  toggleResearchPublished,
  deleteResearchNote,
} from "@/actions/research";
import type { ActionState } from "@/actions/_state";
import type { ResearchNote } from "@/lib/types";

const initial: ActionState = { ok: true, message: "" };
const CATEGORIES = ["Microstructure", "Execution", "Risk"];

export default function ResearchTab({ notes }: { notes: ResearchNote[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(notes);
  const [editing, setEditing] = useState<ResearchNote | "new" | null>(null);
  const [state, formAction, pending] = useActionState(saveResearchNote, initial);

  useEffect(() => setRows(notes), [notes]);
  useEffect(() => {
    if (state.ok && state.message) router.refresh();
  }, [state, router]);

  async function onToggle(n: ResearchNote) {
    await toggleResearchPublished(n.id, !n.published);
    router.refresh();
  }
  async function onDelete(id: string) {
    await deleteResearchNote(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-ink">Research notes</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Create, edit, publish, and remove notes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="mono inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" />
          New note
        </button>
      </div>

      {editing && (
        <form
          action={formAction}
          className="panel space-y-3 p-5"
          key={editing === "new" ? "new" : editing.id}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-ink">
              {editing === "new" ? "New note" : `Edit ${editing.code}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-ink-muted hover:text-ink"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {editing !== "new" && (
            <input type="hidden" name="id" value={editing.id} />
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              name="code"
              defaultValue={editing === "new" ? "" : editing.code}
              placeholder="NL-004"
              className="mono rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
            />
            <select
              name="category"
              defaultValue={
                editing === "new" ? "Microstructure" : editing.category
              }
              className="rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60 sm:col-span-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            name="title"
            defaultValue={editing === "new" ? "" : editing.title}
            placeholder="Note title"
            className="w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
          />

          <textarea
            name="abstract"
            defaultValue={editing === "new" ? "" : editing.abstract}
            placeholder="Abstract"
            rows={3}
            className="w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
          />

          <textarea
            name="methodology_md"
            defaultValue={editing === "new" ? "" : editing.methodology_md}
            placeholder="Methodology (markdown / plain text)"
            rows={3}
            className="mono w-full rounded-md border border-line bg-bg px-3 py-2 text-[12px] text-ink outline-none focus:border-emerald-accent/60"
          />

          <input
            name="equation"
            defaultValue={editing === "new" ? "" : editing.equation}
            placeholder="Formula / equation"
            className="mono w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
          />

          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              name="published"
              defaultChecked={
                editing === "new" ? false : editing.published
              }
              className="h-4 w-4 accent-[#00E599]"
            />
            Published
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-4 py-2 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save note
            </button>
            {state.message && (
              <span
                className={`flex items-center gap-1.5 text-sm ${
                  state.ok ? "text-emerald-accent" : "text-amber-accent"
                }`}
              >
                {state.ok && <CheckCircle2 className="h-4 w-4" />}
                {state.message}
              </span>
            )}
          </div>
        </form>
      )}

      <div className="space-y-2">
        {rows.map((n) => (
          <div
            key={n.id}
            className="panel flex items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="mono text-[11px] uppercase tracking-wider text-cyan-accent">
                  {n.code}
                </span>
                <span className="badge border-line bg-bg text-ink-faint">
                  {n.category}
                </span>
                <span
                  className={`badge ${
                    n.published
                      ? "border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent"
                      : "border-line bg-bg text-ink-faint"
                  }`}
                >
                  {n.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="mt-1 truncate text-sm text-ink">{n.title}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onToggle(n)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-emerald-accent"
                aria-label="Toggle published"
              >
                {n.published ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditing(n)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-ink"
                aria-label="Edit"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(n.id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-amber-accent"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-sm text-ink-muted">No research notes yet.</p>
        )}
      </div>
    </div>
  );
}