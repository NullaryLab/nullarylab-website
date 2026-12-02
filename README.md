# NullaryLab Website

Quantitative Finance Research and Trading Systems — a dark-mode, full-stack
Next.js (App Router) site with an authenticated `/admin` CMS, backed by
Supabase.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS** — "Terminal Precision" design system
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) — Postgres, Auth, RLS
- **Lucide React** icons, **Zod** validation, optional **Resend** email alerts
- Deploys to **Vercel**

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

The site builds and renders **without** Supabase configured — it falls back to
local mock data so you can preview the UI immediately. The `/admin` area shows a
setup notice until Supabase is connected.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Run `supabase/schema.sql` in the Supabase **SQL Editor** (creates tables,
   RLS policies, indexes, and seed data).
4. Create an admin user: **Authentication → Users → Add user** with a confirmed
   email + password (public registration is disabled).
5. Restart `npm run dev` and sign in at `/admin`.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for live data | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | for live data | Publishable/anon key |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for metadata/sitemap/robots (default `https://nullarylab.vercel.app`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Contact inbox for footer, legal pages, security.txt, alerts |
| `GITHUB_TOKEN` | no | Raises GitHub API rate limits for the org repo fetch |
| `RESEND_API_KEY` | no | Enables email alerts on new inquiries |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | no | Rate limiting (fail-open when unset) |
| `RATE_LIMIT_SALT` | no | Salt for hashing client IPs used as rate-limit keys |
| `SENTRY_DSN` | no | Error monitoring (no-op when unset) |
| `SUPABASE_DB_URL` | CI only | Postgres connection string for the backup workflow secret |

> Do **not** hardcode `nullarylab.org`. Set `NEXT_PUBLIC_SITE_URL` and
> `NEXT_PUBLIC_CONTACT_EMAIL` to your real values before going live.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run start      # serve production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run test       # vitest unit tests
npm run test:e2e   # playwright e2e smoke
```

## Testing

- **Unit (Vitest)** — `npm run test`. Covers Zod schemas and rate-limit fail-open.
- **E2E (Playwright)** — `npm run test:e2e`. Boots a production build and runs
  smoke tests (health, `/admin` redirect, login form, inquiry validation).
  First run needs browsers: `npx playwright install --with-deps chromium`.

## Production hardening

- **Rate limiting** (Upstash Redis, optional): inquiry + login throttling; fails open when unset.
- **Error monitoring** (Sentry, optional): no-op when `SENTRY_DSN` is unset.
- **CSP** + security headers in `next.config.ts`.
- **CI** (`.github/workflows/ci.yml`): typecheck, lint, unit tests, build, e2e.
- **Backups** (`.github/workflows/backup.yml`): scheduled `pg_dump` → artifact (needs `SUPABASE_DB_URL` secret).
- **Tests**: Vitest unit (`tests/*.test.ts`) + Playwright E2E (`tests/e2e`).

## Deployment (Vercel)

1. Import the repo into Vercel (framework preset: **Next.js**).
2. Add the environment variables above.
3. Deploy. The default `*.vercel.app` domain is used until you add a custom one.
4. Set the GitHub Actions repository variable `SITE_URL` to the deployed URL so
   the keep-alive workflow can ping `/api/health`.

## Project structure

```
src/
  app/            # App Router: pages, layouts, sitemap, robots, opengraph, api
  components/     # UI components (public + admin)
  lib/            # supabase clients, data access, validation, rate limit, site config
  actions/        # Server Actions (inquiries, research, roadmap, config, auth, inbox)
supabase/schema.sql
tests/            # vitest unit + playwright e2e
.github/workflows/  # ci, keep-alive, backup
```

## Compliance & security

- Footer regulatory disclaimer, `/privacy`, `/terms`, and
  `/.well-known/security.txt`.
- Inquiry form: Zod validation + honeypot anti-spam + privacy consent.
- Security headers configured in `next.config.ts`.
- All `/admin` mutations run through Server Actions validated with
  `supabase.auth.getUser()` and `revalidatePath('/')`.