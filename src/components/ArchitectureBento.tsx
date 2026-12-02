import {
  Cpu,
  ShieldHalf,
  Database,
  FlaskConical,
  Lock,
  Unlock,
} from "lucide-react";

const CORE = [
  {
    icon: Cpu,
    title: "Automated Trading Engines",
    desc: "Proprietary, closed-loop execution and signal systems operating on internal infrastructure.",
  },
  {
    icon: ShieldHalf,
    title: "Alpha & Risk Frameworks",
    desc: "In-house alpha research and portfolio risk construction. Parameters and models remain private.",
  },
];

const TOOLING = [
  {
    icon: Database,
    title: "Market Data Systems",
    desc: "Open-source ingestion, normalization, and storage primitives for reproducible market data pipelines.",
  },
  {
    icon: FlaskConical,
    title: "Reproducible Research Primitives",
    desc: "Notebook-first tooling for VaR, CVaR, and factor decompositions the community can audit and extend.",
  },
];

export default function ArchitectureBento() {
  return (
    <section
      id="architecture"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
    >
      <SectionHeading
        eyebrow="System Architecture"
        title="Two tracks, one engineering discipline."
        subtitle="A strict boundary separates proprietary core systems from the open-source tooling we release to the community."
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <GroupHeader
            icon={Lock}
            label="PROPRIETARY // CORE"
            tone="cyan"
            note="Internal only"
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CORE.map((c) => (
              <Card key={c.title} icon={c.icon} title={c.title} desc={c.desc} tone="cyan" />
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <GroupHeader
            icon={Unlock}
            label="OPEN SOURCE // TOOLING"
            tone="emerald"
            note="Public"
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TOOLING.map((c) => (
              <Card key={c.title} icon={c.icon} title={c.title} desc={c.desc} tone="emerald" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function GroupHeader({
  icon: Icon,
  label,
  tone,
  note,
}: {
  icon: typeof Lock;
  label: string;
  tone: "cyan" | "emerald";
  note: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={`mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] ${
          tone === "cyan" ? "text-cyan-accent" : "text-emerald-accent"
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="badge border-line bg-bg text-ink-faint">{note}</span>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  desc,
  tone,
}: {
  icon: typeof Lock;
  title: string;
  desc: string;
  tone: "cyan" | "emerald";
}) {
  return (
    <div className="rounded-lg border border-line bg-surface-raised p-4 transition-colors hover:border-line-hover">
      <Icon
        className={`h-5 w-5 ${
          tone === "cyan" ? "text-cyan-accent" : "text-emerald-accent"
        }`}
      />
      <h3 className="mt-3 text-sm font-medium text-ink">{title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{desc}</p>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-2xl">
      <span className="mono text-[11px] uppercase tracking-[0.2em] text-emerald-accent">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{subtitle}</p>
      )}
    </div>
  );
}