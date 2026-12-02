"use client";

import { useActionState, useState } from "react";
import { Save, Trash2, Plus, CheckCircle2 } from "lucide-react";
import { saveSiteConfig, deleteSiteConfig } from "@/actions/config";
import type { ActionState } from "@/actions/_state";
import type { SiteConfigRow } from "@/lib/types";

const initial: ActionState = { ok: true, message: "" };

export default function TelemetryTab({ config }: { config: SiteConfigRow[] }) {
  const [state, formAction, pending] = useActionState(saveSiteConfig, initial);
  const [rows, setRows] = useState(config);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  async function onDelete(key: string) {
    setBusyKey(key);
    const res = await deleteSiteConfig(key);
    setBusyKey(null);
    if (res.ok) setRows((prev) => prev.filter((r) => r.key !== key));
  }

  async function onSave(e: React.FormEvent<HTMLFormElement>, key: string) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusyKey(key);
    const res = await saveSiteConfig(initial, fd);
    setBusyKey(null);
    if (res.ok) {
      const value = String(fd.get("value") ?? "");
      setRows((prev) =>
        prev.map((r) => (r.key === key ? { ...r, value } : r)),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="panel p-5">
        <h2 className="text-sm font-medium text-ink">Live configuration</h2>
        <p className="mt-1 text-[13px] text-ink-muted">
          Edit the telemetry status pill and announcements shown across the site.
        </p>

        <div className="mt-4 space-y-3">
          {rows.map((row) => (
            <form
              key={row.key}
              onSubmit={(e) => onSave(e, row.key)}
              className="rounded-lg border border-line bg-surface-raised p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  name="key"
                  value={row.key}
                  readOnly
                  className="mono w-56 rounded-md border border-line bg-bg px-2.5 py-2 text-[12px] text-cyan-accent outline-none"
                />
                <input
                  name="value"
                  defaultValue={row.value}
                  className="flex-1 rounded-md border border-line bg-bg px-2.5 py-2 text-sm text-ink outline-none focus:border-emerald-accent/60"
                />
                <button
                  type="submit"
                  disabled={busyKey === row.key}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink-muted hover:text-emerald-accent disabled:opacity-50"
                  aria-label="Save"
                >
                  <Save className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(row.key)}
                  disabled={busyKey === row.key}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-ink-muted hover:text-amber-accent disabled:opacity-50"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </form>
          ))}
          {rows.length === 0 && (
            <p className="text-sm text-ink-muted">No configuration keys yet.</p>
          )}
        </div>
      </div>

      <form action={formAction} className="panel p-5">
        <h2 className="flex items-center gap-2 text-sm font-medium text-ink">
          <Plus className="h-4 w-4 text-emerald-accent" />
          Add configuration key
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            name="key"
            placeholder="key"
            className="mono rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-emerald-accent/60 sm:w-56"
          />
          <input
            name="value"
            placeholder="value"
            className="flex-1 rounded-md border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-emerald-accent/60"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-accent px-4 py-2.5 text-sm font-medium text-bg hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
        {state.message && (
          <p
            className={`mt-3 flex items-center gap-2 text-sm ${
              state.ok ? "text-emerald-accent" : "text-amber-accent"
            }`}
          >
            {state.ok && <CheckCircle2 className="h-4 w-4" />}
            {state.message}
          </p>
        )}
      </form>
    </div>
  );
}