import { Github, Star, ArrowUpRight, Lock } from "lucide-react";
import { GITHUB_ORG_URL } from "@/lib/site";
import { GITHUB_FALLBACK_NOTICE } from "@/lib/mockData";
import type { GitHubRepo, OssRoadmapItem } from "@/lib/types";
import { SectionHeading } from "./ArchitectureBento";

const STATUS_STYLES: Record<string, string> = {
  IN_PREP: "border-amber-accent/40 bg-amber-accent/10 text-amber-accent",
  AUDITING: "border-cyan-accent/40 bg-cyan-accent/10 text-cyan-accent",
  RELEASED: "border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent",
};

export default function OpenSource({
  repos,
  roadmap,
}: {
  repos: GitHubRepo[];
  roadmap: OssRoadmapItem[];
}) {
  return (
    <section
      id="open-source"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
    >
      <SectionHeading
        eyebrow="Open Source"
        title="Public tooling, an auditable roadmap."
        subtitle="Live public repositories appear here when published. Upcoming releases are tracked on the roadmap below."
      />

      <div className="mt-10">
        {repos.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((r) => (
              <a
                key={r.id}
                href={r.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="panel group flex flex-col p-5 transition-colors hover:border-line-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="mono inline-flex items-center gap-2 text-sm text-ink">
                    <Github className="h-4 w-4 text-ink-muted" />
                    {r.name}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-ink-faint transition-colors group-hover:text-emerald-accent" />
                </div>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted">
                  {r.description ?? "No description provided."}
                </p>
                <div className="mono mt-4 flex items-center gap-4 text-[11px] text-ink-faint">
                  {r.language && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-cyan-accent" />
                      {r.language}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {r.stargazers_count}
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="panel flex items-start gap-3 p-5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" />
            <p className="text-sm leading-relaxed text-ink-muted">
              {GITHUB_FALLBACK_NOTICE}
            </p>
          </div>
        )}
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            Release Roadmap
          </h3>
          <a
            href={GITHUB_ORG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mono text-[11px] text-ink-faint transition-colors hover:text-emerald-accent"
          >
            github.com/NullaryLab
          </a>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {roadmap.map((item) => (
            <div key={item.id} className="panel flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="mono truncate text-sm text-ink">
                  {item.repo_name}
                </span>
                <span
                  className={`badge shrink-0 ${
                    STATUS_STYLES[item.status] ??
                    "border-line bg-bg text-ink-muted"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted">
                {item.description}
              </p>
              <span className="mono mt-4 text-[11px] text-ink-faint">
                {item.language}
              </span>
            </div>
          ))}
          {roadmap.length === 0 && (
            <p className="text-sm text-ink-muted">
              No roadmap items published yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}