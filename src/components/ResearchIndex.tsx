"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, FileText, AlertTriangle } from "lucide-react";
import type { ResearchNote } from "@/lib/types";
import { SectionHeading } from "./ArchitectureBento";

const BASE_CATEGORIES = ["All", "Microstructure", "Execution", "Risk"];

export default function ResearchIndex({ notes }: { notes: ResearchNote[] }) {
  const [active, setActive] = useState("All");
  const [selected, setSelected] = useState<ResearchNote | null>(null);

  const categories = useMemo(() => {
    const extra = Array.from(new Set(notes.map((n) => n.category))).filter(
      (c) => !BASE_CATEGORIES.includes(c),
    );
    return [...BASE_CATEGORIES, ...extra];
  }, [notes]);

  const filtered = useMemo(
    () =>
      active === "All" ? notes : notes.filter((n) => n.category === active),
    [notes, active],
  );

  return (
    <section
      id="research"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
    >
      <SectionHeading
        eyebrow="Research Index"
        title="Published notes, open methodology."
        subtitle="Illustrative research notes spanning microstructure, execution, and risk. All figures are hypothetical."
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActive(c)}
            className={`mono rounded-md border px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
              active === c
                ? "border-emerald-accent/50 bg-emerald-accent/10 text-emerald-accent"
                : "border-line bg-surface text-ink-muted hover:border-line-hover hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setSelected(n)}
            className="panel group flex flex-col p-5 text-left transition-colors hover:border-line-hover"
          >
            <div className="flex items-center justify-between">
              <span className="mono text-[11px] uppercase tracking-wider text-cyan-accent">
                {n.code}
              </span>
              <span className="badge border-line bg-bg text-ink-faint">
                {n.category}
              </span>
            </div>
            <h3 className="mt-3 flex items-start gap-2 text-sm font-medium text-ink">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" />
              {n.title}
            </h3>
            <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-ink-muted">
              {n.abstract}
            </p>
            <span className="mono mt-4 text-[11px] text-emerald-accent opacity-0 transition-opacity group-hover:opacity-100">
              Open note →
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-ink-muted">
            No published notes in this category.
          </p>
        )}
      </div>

      {selected && (
        <ResearchDrawer note={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}

function ResearchDrawer({
  note,
  onClose,
}: {
  note: ResearchNote;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];

    (focusables()[0] ?? panel)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm"
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        className="relative flex h-full w-full max-w-xl animate-slide-in flex-col border-l border-line bg-surface outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <span className="mono text-[11px] uppercase tracking-[0.18em] text-cyan-accent">
            {note.code} · {note.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex items-start gap-2 rounded-lg border border-amber-accent/30 bg-amber-accent/5 p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-accent" />
            <p className="text-[12px] leading-relaxed text-ink-muted">
              Hypothetical / research-only. This note is illustrative and does
              not constitute investment advice or a guarantee of future results.
            </p>
          </div>

          <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink">
            {note.title}
          </h2>

          <h3 className="mono mt-6 text-[11px] uppercase tracking-[0.18em] text-ink-faint">
            Abstract
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {note.abstract}
          </p>

          {note.methodology_md && (
            <>
              <h3 className="mono mt-6 text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                Methodology
              </h3>
              <pre className="mono mt-2 whitespace-pre-wrap rounded-lg border border-line bg-bg p-4 text-[12px] leading-relaxed text-ink-muted">
                {note.methodology_md}
              </pre>
            </>
          )}

          {note.equation && (
            <>
              <h3 className="mono mt-6 text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                Formula
              </h3>
              <div className="mono mt-2 overflow-x-auto rounded-lg border border-line bg-bg p-4 text-sm text-emerald-accent">
                {note.equation}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}