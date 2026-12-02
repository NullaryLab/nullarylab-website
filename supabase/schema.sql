-- ============================================================================
-- NullaryLab — Supabase schema / migration
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- Idempotent-ish: safe to re-run for local development.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.research_notes (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  title text not null,
  category text not null default 'Microstructure',
  abstract text not null default '',
  methodology_md text not null default '',
  equation text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.oss_roadmap (
  id uuid primary key default gen_random_uuid(),
  repo_name text not null,
  description text not null default '',
  language text not null default 'TypeScript',
  status text not null default 'IN_PREP',
  github_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint oss_roadmap_status_check
    check (status in ('IN_PREP', 'AUDITING', 'RELEASED'))
);

create table if not exists public.site_config (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null,
  actor_email text not null default '',
  action text not null,
  target text not null default '',
  detail jsonb not null default '{}'::jsonb,
  ip_hash text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes (support the public read paths + admin inbox)
-- ---------------------------------------------------------------------------

create index if not exists research_notes_published_idx
  on public.research_notes (published, created_at desc);

create index if not exists oss_roadmap_sort_idx
  on public.oss_roadmap (sort_order asc, created_at asc);

create index if not exists inquiries_inbox_idx
  on public.inquiries (is_read, created_at desc);

create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at maintenance for site_config
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_config_set_updated_at on public.site_config;
create trigger site_config_set_updated_at
  before update on public.site_config
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.research_notes enable row level security;
alter table public.oss_roadmap enable row level security;
alter table public.site_config enable row level security;
alter table public.inquiries enable row level security;
alter table public.admin_audit_log enable row level security;

-- research_notes: public can read published notes; authenticated full access.
drop policy if exists research_notes_public_read on public.research_notes;
create policy research_notes_public_read
  on public.research_notes
  for select
  to anon
  using (published = true);

drop policy if exists research_notes_auth_all on public.research_notes;
create policy research_notes_auth_all
  on public.research_notes
  for all
  to authenticated
  using (true)
  with check (true);

-- oss_roadmap: public read; authenticated full access.
drop policy if exists oss_roadmap_public_read on public.oss_roadmap;
create policy oss_roadmap_public_read
  on public.oss_roadmap
  for select
  to anon
  using (true);

drop policy if exists oss_roadmap_auth_all on public.oss_roadmap;
create policy oss_roadmap_auth_all
  on public.oss_roadmap
  for all
  to authenticated
  using (true)
  with check (true);

-- site_config: public read; authenticated full access.
drop policy if exists site_config_public_read on public.site_config;
create policy site_config_public_read
  on public.site_config
  for select
  to anon
  using (true);

drop policy if exists site_config_auth_all on public.site_config;
create policy site_config_auth_all
  on public.site_config
  for all
  to authenticated
  using (true)
  with check (true);

-- inquiries: public can INSERT only; authenticated full access.
drop policy if exists inquiries_public_insert on public.inquiries;
create policy inquiries_public_insert
  on public.inquiries
  for insert
  to anon
  with check (true);

drop policy if exists inquiries_auth_all on public.inquiries;
create policy inquiries_auth_all
  on public.inquiries
  for all
  to authenticated
  using (true)
  with check (true);

-- admin_audit_log: authenticated can read + append; no anon access.
drop policy if exists admin_audit_log_auth_read on public.admin_audit_log;
create policy admin_audit_log_auth_read
  on public.admin_audit_log
  for select
  to authenticated
  using (true);

drop policy if exists admin_audit_log_auth_insert on public.admin_audit_log;
create policy admin_audit_log_auth_insert
  on public.admin_audit_log
  for insert
  to authenticated
  with check (actor_id = auth.uid());

-- Retention: prune old audit rows (run manually or via pg_cron).
--   delete from public.admin_audit_log where created_at < now() - interval '90 days';
-- Optional pg_cron schedule (requires the pg_cron extension):
--   select cron.schedule('audit-retention', '0 4 * * *',
--     $$ delete from public.admin_audit_log where created_at < now() - interval '90 days' $$);

-- ---------------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------------

insert into public.site_config (key, value)
values
  ('core_status', 'CORE: ACTIVE // OSS: PUBLIC'),
  ('announcement',
   'Initial open-source market data tooling is in preparation. Core systematic engines remain proprietary.')
on conflict (key) do nothing;

insert into public.research_notes
  (code, title, category, abstract, methodology_md, equation, published)
values
  ('NL-001',
   'Order Flow Imbalance as a Short-Horizon Signal',
   'Microstructure',
   'We study how normalized order flow imbalance (OFI) predicts short-horizon price moves across synthetic limit order book reconstructions. Results are illustrative and derived from simulated data.',
   E'1. Reconstruct a synthetic LOB from a Poisson order arrival model.\n2. Compute OFI over rolling windows of 50/100/200 events.\n3. Fit a regularized linear model and evaluate out-of-sample on a held-out simulation seed.',
   'OFI_t = Σ_{i∈L} q_i − Σ_{j∈B} q_j',
   true),
  ('NL-002',
   'Implementation Shortfall Under Simulated Latency',
   'Execution',
   'An illustrative framework for decomposing implementation shortfall into delay, spread, and impact components under a synthetic latency model. All figures are hypothetical.',
   E'1. Simulate arrivals with a configurable latency distribution.\n2. Decompose shortfall vs. a synthetic arrival price benchmark.\n3. Report component contributions across latency regimes.',
   'IS = (P_exec − P_arrival)·Q + Σ fees',
   true),
  ('NL-003',
   'Tail-Risk Bounds for Levered Factor Portfolios',
   'Risk',
   'We outline conservative tail-risk bounds for levered factor portfolios using synthetic return draws. This note is a research illustration and not investment advice.',
   E'1. Draw synthetic factor returns from a heavy-tailed model.\n2. Apply leverage and compute empirical CVaR.\n3. Compare against Gaussian benchmarks.',
   'CVaR_α = E[ L | L ≥ VaR_α ]',
   true)
on conflict do nothing;

insert into public.oss_roadmap
  (repo_name, description, language, status, github_url, sort_order)
values
  ('nullary-market-data',
   'Open-source market data ingestion and normalization primitives.',
   'TypeScript', 'IN_PREP', null, 1),
  ('nullary-risk-primitives',
   'Reproducible risk primitives: VaR, CVaR, and factor decompositions.',
   'Python', 'AUDITING', null, 2),
  ('nullary-research-toolkit',
   'Research tooling for reproducible, notebook-first investigations.',
   'Jupyter', 'IN_PREP', null, 3)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Done. Create an admin user via Supabase Auth (Dashboard > Authentication >
-- Users > Add user) with a confirmed email/password. Public registration is
-- disabled; only seeded/authenticated users can mutate content.
-- ---------------------------------------------------------------------------