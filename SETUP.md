# NullaryLab — Setup Guide

Step-by-step instructions to run the site locally and connect Supabase. For a
technical overview see `DOCUMENTATION.md`; for hosting/ops see `OPERATION.md`.

## Prerequisites

- **Node.js 20+** and npm
- A **Supabase** account (free tier is fine)
- Optional: [Vercel](https://vercel.com) (hosting), [Upstash](https://upstash.com)
  Redis (distributed rate limiting), [Resend](https://resend.com) (email alerts),
  [Sentry](https://sentry.io) (error monitoring)

## 1. Install & run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The site builds and renders **without** Supabase
configured — it falls back to local mock data (`src/lib/mockData.ts`) so you can
preview the UI immediately. `/admin` shows a setup notice until Supabase is
connected.

## 2. Connect Supabase

1. Create a project at [supabase.com](https://supabase.com). Note the **Project
   URL** and **Publishable/anon key** (Project Settings → API).
2. Set them in `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
   ```
3. Open the Supabase **SQL Editor**, paste [`supabase/schema.sql`](supabase/schema.sql),
   and run it. This creates the tables, RLS policies, indexes, and seed rows.
4. Create the first admin user: **Authentication → Users → Add user**, with a
   **confirmed** email + password. (Public sign-up is disabled; admins are added
   manually.)
5. Restart `npm run dev` and sign in at `/admin/login`. On first login you are
   prompted to enrol a **TOTP authenticator** (Google Authenticator, 1Password,
   etc.) at `/admin/mfa`; complete it to reach the dashboard.

### Optional Supabase Auth settings

- **Auth → Providers**: email/password is on by default; keep public registration
  **off**.
- **Auth → MFA**: TOTP must be enabled (the app requires AAL2). Enrolment happens
  in-app at `/admin/mfa`.
- **Auth → URL Configuration**: set the Site URL to your deployed origin so
  redirects work in production.

## 3. Environment variables

Copy `.env.example` → `.env.local` (local) and add the same keys in
**Vercel → Settings → Environment Variables** (production). Only the two Supabase
values are required; everything else is optional.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **yes (for live data)** | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **yes (for live data)** | Publishable/anon key |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for metadata/sitemap/robots (default `https://nullarylab.vercel.app`) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Contact inbox for footer, legal pages, security.txt, alerts |
| `GITHUB_TOKEN` | no | Raises GitHub API rate limits for the org repo fetch |
| `RESEND_API_KEY` | no | Enables email alerts on new inquiries |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | no | Distributed rate limiting. When unset, an in-memory per-instance fallback is used (login still fails closed) |
| `RATE_LIMIT_SALT` | no | Salt for hashing client IPs used as rate-limit keys |
| `SENTRY_DSN` | no | Error monitoring (no-op when unset) |
| `SUPABASE_DB_URL` | CI only | Postgres connection string for the backup workflow secret |

> Do **not** hardcode `nullarylab.org`. Set `NEXT_PUBLIC_SITE_URL` and
> `NEXT_PUBLIC_CONTACT_EMAIL` to your real values before going live.

## 4. Deploy to Vercel

1. Import the repo into Vercel (framework preset: **Next.js**).
2. Add the environment variables above (Settings → Environment Variables).
3. Deploy. The default `*.vercel.app` domain is used until you add a custom one.
4. Set the GitHub Actions repository variable `SITE_URL` to the deployed URL so
   the keep-alive workflow can ping `/api/health`.

## 5. Verify

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run test        # vitest unit tests
npm run build       # production build
```

Then open `/admin/login` and confirm you can sign in and reach the dashboard.

## Troubleshooting

- **`/admin` shows a setup notice** — Supabase env vars are unset or the schema
  has not been run. Complete steps 2–3.
- **Login loops back to `/admin/mfa`** — TOTP enrolment is incomplete; finish the
  authenticator setup.
- **Login rejected repeatedly** — rate limit tripped; wait for the window to
  reset (or clear the Upstash/memory counter).
- **Data edits do not appear on the public page** — the note/item is not
  `published` / visible, or `revalidatePath('/')` needs a refresh.