"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Mail,
  MailOpen,
  MailCheck,
  Inbox,
} from "lucide-react";
import { setInquiryRead, deleteInquiry } from "@/actions/inbox";
import type { Inquiry } from "@/lib/types";

export default function InquiriesTab({ inquiries }: { inquiries: Inquiry[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(inquiries);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 20;

  useEffect(() => setRows(inquiries), [inquiries]);
  useEffect(() => setPage(0), [filter]);

  async function toggleRead(i: Inquiry) {
    await setInquiryRead(i.id, !i.is_read);
    router.refresh();
  }
  async function onDelete(id: string) {
    await deleteInquiry(id);
    router.refresh();
  }

  const filtered = filter === "unread" ? rows.filter((r) => !r.is_read) : rows;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-ink">Inquiries inbox</h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Incoming collaboration messages.
          </p>
        </div>
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`mono rounded-md border px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                filter === f
                  ? "border-emerald-accent/50 bg-emerald-accent/10 text-emerald-accent"
                  : "border-line bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && (
        <div className="panel flex flex-col items-center justify-center gap-2 p-10 text-center">
          <Inbox className="h-6 w-6 text-ink-faint" />
          <p className="text-sm text-ink-muted">
            {filter === "unread" ? "No unread inquiries." : "No inquiries yet."}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {visible.map((i) => (
          <div
            key={i.id}
            className={`panel p-4 ${i.is_read ? "" : "border-l-2 border-l-emerald-accent"}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-ink">{i.name}</span>
                  <span className="badge border-line bg-bg text-ink-faint">
                    {i.topic}
                  </span>
                  {!i.is_read && (
                    <span className="badge border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent">
                      New
                    </span>
                  )}
                </div>
                <a
                  href={`mailto:${i.email}`}
                  className="mono mt-1 inline-flex items-center gap-1.5 text-[12px] text-cyan-accent hover:underline"
                >
                  <Mail className="h-3 w-3" />
                  {i.email}
                </a>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleRead(i)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-emerald-accent"
                  aria-label="Toggle read"
                >
                  {i.is_read ? (
                    <Mail className="h-4 w-4" />
                  ) : (
                    <MailOpen className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(i.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted hover:text-amber-accent"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-[13px] leading-relaxed text-ink-muted">
              {i.message}
            </p>
            <p className="mono mt-3 flex items-center gap-1.5 text-[11px] text-ink-faint">
              <MailCheck className="h-3 w-3" />
              {new Date(i.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="mono text-[11px] uppercase tracking-wider text-ink-faint">
            Page {currentPage + 1} / {pageCount}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="mono rounded-md border border-line bg-surface px-3 py-1.5 text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={currentPage >= pageCount - 1}
              className="mono rounded-md border border-line bg-surface px-3 py-1.5 text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}