import type {
  ResearchNote,
  OssRoadmapItem,
  SiteConfigRow,
} from "./types";

/**
 * Local fallback data used when Supabase env vars are not configured.
 * Keeps the marketing site fully renderable during initial preview.
 * No private/proprietary details are exposed here.
 */

const SEED_TS = "2026-01-01T00:00:00.000Z";

export const MOCK_SITE_CONFIG: SiteConfigRow[] = [
  {
    key: "core_status",
    value: "CORE: ACTIVE // OSS: PUBLIC",
    updated_at: SEED_TS,
  },
  {
    key: "announcement",
    value:
      "Initial open-source market data tooling is in preparation. Core systematic engines remain proprietary.",
    updated_at: SEED_TS,
  },
];

export const MOCK_RESEARCH_NOTES: ResearchNote[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    code: "NL-001",
    title: "Order Flow Imbalance as a Short-Horizon Signal",
    category: "Microstructure",
    abstract:
      "We study how normalized order flow imbalance (OFI) predicts short-horizon price moves across synthetic limit order book reconstructions. Results are illustrative and derived from simulated data.",
    methodology_md:
      "1. Reconstruct a synthetic LOB from a Poisson order arrival model.\n2. Compute OFI over rolling windows of 50/100/200 events.\n3. Fit a regularized linear model and evaluate out-of-sample on a held-out simulation seed.",
    equation: "OFI_t = Σ_{i∈L} q_i − Σ_{j∈B} q_j",
    published: true,
    created_at: SEED_TS,
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    code: "NL-002",
    title: "Implementation Shortfall Under Simulated Latency",
    category: "Execution",
    abstract:
      "An illustrative framework for decomposing implementation shortfall into delay, spread, and impact components under a synthetic latency model. All figures are hypothetical.",
    methodology_md:
      "1. Simulate arrivals with a configurable latency distribution.\n2. Decompose shortfall vs. a synthetic arrival price benchmark.\n3. Report component contributions across latency regimes.",
    equation:
      "IS = (P_exec − P_arrival)·Q + Σ fees",
    published: true,
    created_at: SEED_TS,
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    code: "NL-003",
    title: "Tail-Risk Bounds for Levered Factor Portfolios",
    category: "Risk",
    abstract:
      "We outline conservative tail-risk bounds for levered factor portfolios using synthetic return draws. This note is a research illustration and not investment advice.",
    methodology_md:
      "1. Draw synthetic factor returns from a heavy-tailed model.\n2. Apply leverage and compute empirical CVaR.\n3. Compare against Gaussian benchmarks.",
    equation: "CVaR_α = E[ L | L ≥ VaR_α ]",
    published: true,
    created_at: SEED_TS,
  },
];

export const MOCK_OSS_ROADMAP: OssRoadmapItem[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    repo_name: "nullary-market-data",
    description:
      "Open-source market data ingestion and normalization primitives.",
    language: "TypeScript",
    status: "IN_PREP",
    github_url: null,
    sort_order: 1,
    created_at: SEED_TS,
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    repo_name: "nullary-risk-primitives",
    description:
      "Reproducible risk primitives: VaR, CVaR, and factor decompositions.",
    language: "Python",
    status: "AUDITING",
    github_url: null,
    sort_order: 2,
    created_at: SEED_TS,
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    repo_name: "nullary-research-toolkit",
    description:
      "Research tooling for reproducible, notebook-first investigations.",
    language: "Jupyter",
    status: "IN_PREP",
    github_url: null,
    sort_order: 3,
    created_at: SEED_TS,
  },
];

export const GITHUB_FALLBACK_NOTICE =
  "Core repositories remain private. Initial open-source tooling is currently in preparation.";