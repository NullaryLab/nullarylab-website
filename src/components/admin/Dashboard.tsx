"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, ExternalLink } from "lucide-react";
import { signOut } from "@/actions/auth";
import type {
  ResearchNote,
  OssRoadmapItem,
  SiteConfigRow,
  Inquiry,
} from "@/lib/types";
import TelemetryTab from "./TelemetryTab";
import ResearchTab from "./ResearchTab";
import RoadmapTab from "./RoadmapTab";
import InquiriesTab from "./InquiriesTab";

type TabKey = "telemetry" | "research" | "roadmap" | "inquiries";

const TABS: { key: TabKey; label: string }[] = [
  { key: "telemetry", label: "Telemetry & Config" },
  { key: "research", label: "Research Notes" },
  { key: "roadmap", label: "OSS Roadmap" },
  { key: "inquiries", label: "Inquiries" },
];

export default function Dashboard({
  email,
  notes,
  roadmap,
  config,
  inquiries,
}: {
  email: string;
  notes: ResearchNote[];
  roadmap: OssRoadmapItem[];
  config: SiteConfigRow[];
  inquiries: Inquiry[];
}) {
  const [tab, setTab] = useState<TabKey>("telemetry");
  const unread = inquiries.filter((i) => !i.is_read).length;

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/assets/nullarylab-logo-01.svg"
              alt="NullaryLab"
              width={120}
              height={38}
              className="h-7 w-auto"
            />
            <span className="badge border-line bg-surface text-ink-faint">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="mono inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-[11px] uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View site
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="mono inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-[11px] uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <p className="mono text-[11px] uppercase tracking-wider text-ink-faint">
          Signed in as {email}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 border-b border-line pb-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`mono inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                tab === t.key
                  ? "border-emerald-accent/50 bg-emerald-accent/10 text-emerald-accent"
                  : "border-line bg-surface text-ink-muted hover:border-line-hover hover:text-ink"
              }`}
            >
              {t.label}
              {t.key === "inquiries" && unread > 0 && (
                <span className="rounded-full bg-amber-accent px-1.5 text-[10px] font-semibold text-bg">
                  {unread}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "telemetry" && <TelemetryTab config={config} />}
          {tab === "research" && <ResearchTab notes={notes} />}
          {tab === "roadmap" && <RoadmapTab items={roadmap} />}
          {tab === "inquiries" && <InquiriesTab inquiries={inquiries} />}
        </div>
      </div>
    </div>
  );
}