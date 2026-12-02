# NullaryLab — Technical Documentation

Quantitative Finance Research and Trading Systems website. This document is the
developer reference; see `README.md` (setup), `OPERATION.md` (runbook), and
`ADMIN.md` (CMS guide) for task-oriented docs.

---

## 1. Overview

A dark-mode, full-stack marketing + research site with an authenticated CMS.
Public content is server-rendered from Supabase with a local mock fallback so the
site builds and renders before Supabase is connected. All admin mutations run
through Server Actions guarded by Supabase Auth (email/password + **TOTP MFA**).

- **Live URL (default):** `https://nullarylab.vercel.app`
- **Admin:** `/admin` (login `/admin/login`, MFA `/admin/mfa`)

---

## 2. Tech stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, RSC) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + custom "Terminal Precision" tokens |
| Data/Auth | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Postgres + RLS |
| Validation | Zod 4 |
| Icons | Lucide React |
| Email | Resend (optional) |
| Rate limiting | Upstash Redis + in-memory fallback |
| Monitoring | Sentry (`@sentry/nextjs` 11) |
| Tests | Vitest (unit) + Playwright (E2E) |
| Hosting | Vercel |

---

## 3. Architecture & request flow

```
Browser
  ├─ /  ─────────────► RSC page (src/app/page.tsx)
  │                    └─ data via src/lib/data.ts (Supabase or mock)
  ├─ /privacy,/terms ─► static legal pages
  ├─ /admin/login ───► Server Action signIn (rate-limited, generic errors)
  ├─ /admin/mfa ─────► TOTP enroll/challenge → AAL2
  └─ /admin ─────────► middleware (session + AAL2 gate) → Dashboard (tabs)
                        └─ Server Actions → requireAdmin() → Supabase → revalidatePath('/')
```

- **Public reads**: `src/lib/data.ts` — falls back to `src/lib/mockData.ts` when Supabase env vars are absent.
- **Admin writes**: `src/actions/*` — each calls `requireAdmin()` (getUser + `aal === "aal2"`), Zod-validates, mutates via Supabase, then `revalidatePath('/')`.
- **Session**: `src/middleware.ts` refreshes the session, enforces idle 30 min / absolute 12 h, and gates AAL2.
- **Audit**: `src/lib/audit.ts` logs every mutation to `admin_audit_log`.

---

## 4. Directory structure

```
src/
  app/
    layout.tsx              # metadata, fonts, metadataBase
    page.tsx                # home (composes sections)
    globals.css             # Tailwind + dot-grid/ambient background
    icon / favicon          # public/favicon.svg (banner)
    opengraph-image.tsx     # generated OG image (Satori)
    sitemap.ts robots.ts    # SEO
    privacy/ terms/         # legal pages
    admin/ login/ mfa/ page # CMS
    api/health/route.ts     # DB ping (cached)
    .well-known/security.txt/route.ts
    global-error.tsx
  components/               # public + admin UI
  lib/
    site.ts                 # env-derived SITE_URL / CONTACT_EMAIL
    data.ts mockData.ts     # data access + fallback
    supabase/{client,server,config}.ts
    auth.ts                 # getAuthUser/getAal/requireAdmin
    rateLimit.ts audit.ts validation.ts github.ts types.ts
  actions/                  # Server Actions (auth, inquiries, research, roadmap, config, inbox)
  instrumentation.ts sentry.*.config.ts
supabase/schema.sql
tests/ (unit + e2e)
.github/workflows/ (ci, keep-alive, backup)
```

---

## 5. Design system ("Terminal Precision")

| Token | Value |
| --- | --- |
| Background | `#090A0F` |
| Surface | `#11131A` (raised `#151823`) |
| Border | `1px solid #1E2230` (hover `#2E344B`) |
| Text | `#F3F4F6` / muted `#9CA3AF` / faint `#6B7280` |
| Accent | Emerald `#00E599` (open/live), Cyan `#38BDF8` (proprietary/telemetry), Amber `#F59E0B` (status) |
| Fonts | Inter (UI/headings), JetBrains Mono `tabular-nums` (metrics/IDs/equations) |
| Background | radial dot-grid 24px + top ambient glow |

Logo: `public/assets/nullarylab-logo-01.svg`; favicon: `public/favicon.svg`.

---

## 6. Data model (`supabase/schema.sql`)

| Table | Key columns | Notes |
| --- | --- | --- |
| `research_notes` | id, code, title, category, abstract, methodology_md, equation, published, created_at | public read where `published = true` |
| `oss_roadmap` | id, repo_name, description, language, status (`IN_PREP`/`AUDITING`/`RELEASED`), github_url, sort_order, created_at | public read |
| `site_config` | key (pk), value, updated_at | `core_status`, `announcement`; `updated_at` trigger |
| `inquiries` | id, name, email, topic, message, is_read, created_at | public INSERT only |
| `admin_audit_log` | id, actor_id, actor_email, action, target, detail jsonb, ip_hash, created_at | authenticated read/insert (`actor_id = auth.uid()`) |

**RLS**: `anon` → SELECT published notes / roadmap / config, INSERT inquiries.
`authenticated` → full `ALL` on the four content tables; read+insert on audit log.

---

## 7. Server Actions (`src/actions/`)

| File | Actions | Guard |
| --- | --- | --- |
| `auth.ts` | `signIn` (rate-limited, generic errors, sets session start), `signOut` | public / session |
| `inquiries.ts` | `submitInquiry` (Zod + honeypot + rate limit + optional Resend) | public |
| `research.ts` | `saveResearchNote`, `toggleResearchPublished`, `deleteResearchNote` | `requireAdmin` |
| `roadmap.ts` | `saveRoadmapItem`, `reorderRoadmap`, `deleteRoadmapItem` | `requireAdmin` |
| `config.ts` | `saveSiteConfig`, `deleteSiteConfig` | `requireAdmin` |
| `inbox.ts` | `setInquiryRead`, `deleteInquiry` | `requireAdmin` |

All admin actions call `logAudit(...)` and `revalidatePath('/')`.

---

## 8. Admin panel

- **Login** (`/admin/login`): email + password; generic `Invalid email or password.`; rate-limited.
- **MFA** (`/admin/mfa`): TOTP enroll (QR) on first login, challenge thereafter; verified → AAL2.
- **Dashboard** (`/admin`): tabs — Telemetry & Config, Research Notes, OSS Roadmap, Inquiries (paginated, read/unread).
- **Session**: idle 30 min / absolute 12 h (`nl_admin_active`, `nl_admin_start`, httpOnly).
- **Audit**: every mutation recorded in `admin_audit_log`.

---

## 9. Security

- **Headers** (`next.config.ts`): `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, baseline `Content-Security-Policy`.
- **AuthZ**: `requireAdmin()` (AAL2) on every mutation; middleware AAL2 gate.
- **Rate limiting** (`src/lib/rateLimit.ts`): Upstash + per-instance memory fallback; login fails closed, inquiry fails open; hashed keys (no raw IPs).
- **Input**: Zod 4 schemas; honeypot `website` field on the public form.
- **Images**: `dangerouslyAllowSVG` for local `/public` SVGs only.
- **Audit**: insert failures → Sentry; 90-day retention documented.
- **Legal**: footer disclaimer, `/privacy`, `/terms`, dynamic `/.well-known/security.txt`, `robots` disallows `/admin`.

---

## 10. SEO & endpoints

- `src/app/sitemap.ts` → `/`, `/privacy`, `/terms`.
- `src/app/robots.ts` → `Disallow: /admin`, sitemap URL.
- `src/app/opengraph-image.tsx` → 1200×630 generated image.
- `metadataBase` from `NEXT_PUBLIC_SITE_URL`.
- `GET /api/health` → 200 healthy / 503 (cached 60s; used by keep-alive).

---

## 11. Environment variables

| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase |
| `NEXT_PUBLIC_SITE_URL` | metadata/sitemap/robots base |
| `NEXT_PUBLIC_CONTACT_EMAIL` | contact/security/alerts |
| `GITHUB_TOKEN` | optional GitHub rate limit |
| `RESEND_API_KEY` | optional inquiry email alerts |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RATE_LIMIT_SALT` | rate limiting |
| `SENTRY_DSN` (+ `NEXT_PUBLIC_SENTRY_DSN`) | monitoring |
| `SUPABASE_DB_URL` | CI backup secret only |

See `.env.example`.

---

## 12. Testing

- **Unit (Vitest)** — `npm run test`: Zod schemas, rate-limit fail-open, `getClientIp`.
- **E2E (Playwright)** — `npm run test:e2e`: health, `/admin` redirect, login form, inquiry validation. First run: `npx playwright install --with-deps chromium`.
- **Static checks** — `npm run typecheck`, `npm run lint`, `npm run build`.

---

## 13. CI/CD & ops

- `.github/workflows/ci.yml` — typecheck → lint → test → build + Playwright e2e.
- `.github/workflows/keep-alive.yml` — 5-day cron → `/api/health`.
- `.github/workflows/backup.yml` — weekly `pg_dump` → artifact (`SUPABASE_DB_URL` secret).
- Deploys: Vercel (preview per PR, production on `main`).

---

## 14. Known limitations / accepted risks

- `postcss` (build-time, via Next 15) — 1 high + 1 moderate remain in `npm audit`; fix needs Next 16.
- CSP uses `'unsafe-inline'` (nonce-less baseline).
- HSTS not set (no custom domain yet).
- Password policy enforced in Supabase Auth (not app-side).
- Rate-limit memory fallback is per-instance (weaker than Redis but fail-closed for login).
- Audit log needs periodic pruning (see `schema.sql`).

---

## 15. Related docs

- `README.md` — local setup & Supabase connection.
- `OPERATION.md` — runbook, env, backups, troubleshooting.
- `ADMIN.md` — CMS usage & admin security.