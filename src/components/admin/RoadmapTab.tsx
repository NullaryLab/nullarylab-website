"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Trash2,
  Plus,
  Pencil,
  CheckCircle2,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  saveRoadmapItem,
  reorderRoadmap,
  deleteRoadmapItem,
} from "@/actions/roadmap";
import type { ActionState } from "@/actions/_state";
import type { OssRoadmapItem } from "@/lib/types";

const initial: ActionState = { ok: true, message: "" };
const STATUSES = ["IN_PREP", "AUDITING", "RELEASED"] as const;

export default function RoadmapTab({ items }: { items: OssRoadmapItem[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(items);
  const [editing, setEditing] = useState<OssRoadmapItem | "new" | null>(null);
  const [state, formAction, pending] = useActionState(saveRoadmapItem, initial);

  useEffect(() => setRows(items), [items]);
  useEffect(() => {
    if (state.ok && state.message) router.refresh();
  }, [state, router]);

  async function move(index: number, dir: -1 | 1) {
    const next = [...rows];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    await reorderRoadmap(next.map((r) => r.id));
    router.refresh();
  }

  async function onDelete(id: string) {
    await deleteRoadmapItem(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-ink">OSS roadmap</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Add, edit, reorder, and set release status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="mono inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" />
          Add item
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
              {editing === "new" ? "New roadmap item" : `Edit ${editing.repo_name}`}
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

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="repo_name"
              defaultValue={editing === "new" ? "" : editing.repo_name}
              placeholder="repo-name"
              className="mono rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
            />
            <input
              name="language"
              defaultValue={editing === "new" ? "TypeScript" : editing.language}
              placeholder="Language"
              className="rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
            />
          </div>

          <textarea
            name="description"
            defaultValue={editing === "new" ? "" : editing.description}
            placeholder="Description"
            rows={2}
            className="w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <select
              name="status"
              defaultValue={editing === "new" ? "IN_PREP" : editing.status}
              className="rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              name="github_url"
              defaultValue={
                editing === "new" ? "" : editing.github_url ?? ""
              }
              placeholder="https://github.com/..."
              className="rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60 sm:col-span-2"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-accent px-4 py-2 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save item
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
        {rows.map((r, i) => (
          <div key={r.id} className="panel flex items-center gap-3 p-4">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="text-ink-muted hover:text-ink disabled:opacity-30"
                aria-label="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === rows.length - 1}
                className="text-ink-muted hover:text-ink disabled:opacity-30"
                aria-label="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="mono truncate text-sm text-ink">
                  {r.repo_name}
                </span>
                <span className="badge border-line bg-bg text-ink-faint">
                  {r.status}
                </span>
                <span className="mono text-[11px] text-ink-faint">
                  {r.language}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[13px] text-ink-muted">
                {r.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setEditing(r)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-ink"
                aria-label="Edit"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(r.id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-amber-accent"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-sm text-ink-muted">No roadmap items yet.</p>
        )}
      </div>
    </div>
  );
}