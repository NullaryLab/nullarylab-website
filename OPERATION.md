# OPERATION.md — NullaryLab Website Runbook

Operational guide for running, deploying, and maintaining the NullaryLab website
(Next.js App Router + Supabase + Vercel).

---

## 1. Architecture at a glance

| Layer | Technology | Notes |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) | Static where possible, dynamic under `/admin` |
| Language | TypeScript | `npm run typecheck` |
| Styling | Tailwind CSS | "Terminal Precision" tokens in `tailwind.config.ts` |
| Data/Auth | Supabase (Postgres + Auth + RLS) | `@supabase/ssr` |
| Mutations | Server Actions | Auth-validated, `revalidatePath('/')` |
| Email | Resend (optional) | Alerts on new inquiries |
| Hosting | Vercel | `.vercel.app` domain until custom domain added |
| Keep-alive | GitHub Actions | Pings `/api/health` every 5 days |

Request flow: public pages read via `src/lib/data.ts` (graceful mock fallback when
Supabase env vars are absent). `/admin/*` is guarded by `src/middleware.ts`
(session refresh + `getUser()`), and every mutation re-validates
`supabase.auth.getUser()` inside the Server Action.

---

## 2. Environment variables

Copy `.env.example` → `.env.local` (local) or set in Vercel (production).

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for live data | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | for live data | Publishable/anon key (RLS-protected) |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for metadata/sitemap/robots/OG. Default `https://nullarylab.vercel.app` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Contact inbox for footer, `/privacy`, `/terms`, `security.txt`, alerts |
| `GITHUB_TOKEN` | no | Raises GitHub API rate limits for the org repo fetch |
| `RESEND_API_KEY` | no | Enables email alerts on new inquiries |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | no | Rate limiting (fail-open when unset) |
| `RATE_LIMIT_SALT` | no | Salt for hashing client IPs used as rate-limit keys |
| `SENTRY_DSN` | no | Error monitoring (no-op when unset) |
| `SUPABASE_DB_URL` | CI only | Postgres connection string for the backup workflow secret |

> Never hardcode `nullarylab.org`. Set `NEXT_PUBLIC_SITE_URL` and
> `NEXT_PUBLIC_CONTACT_EMAIL` to real values before launch.

---

## 3. First-time Supabase setup

1. Create a project at <https://supabase.com>.
2. **SQL Editor** → run the full contents of `supabase/schema.sql`.
   - Creates `research_notes`, `oss_roadmap`, `site_config`, `inquiries`.
   - Enables RLS + policies, indexes, `updated_at` trigger, and seed rows.
3. **Authentication → Users → Add user**: create the admin with a confirmed
   email + password. Public registration is disabled — this is the only login.
4. Copy the project URL + publishable key into the env vars above.
5. Restart the app; sign in at `/admin`.
6. **Harden Auth** (Supabase → Authentication → Policies): set a strong password
   policy (min 12, mixed case + number + symbol). MFA (TOTP) is enforced in-app
   (AAL2 required); each operator enrolls on first login and uses recovery codes.

### RLS behavior (enforced in DB)

- `anon`: `SELECT` published `research_notes`, all `oss_roadmap`, all
  `site_config`; `INSERT` on `inquiries` only.
- `authenticated`: full `ALL` on all four tables; `SELECT` + `INSERT` on
  `admin_audit_log` (insert requires `actor_id = auth.uid()`).

---

## 4. Local development

```bash
npm install
cp .env.example .env.local   # optional for UI-only preview
npm run dev                  # http://localhost:3000
```

Without Supabase env vars the site renders with mock data and `/admin` shows a
setup notice. `npm run build && npm run start` runs the production build locally.

### Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `eslint .` |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E (builds + serves) |

E2E first run needs browsers: `npx playwright install --with-deps chromium`.

---

## 5. Deploying to Vercel

1. Import the repo into Vercel (preset **Next.js**).
2. Add all environment variables (§2).
3. Deploy. The default `*.vercel.app` URL is used until a custom domain is added.
4. **GitHub Actions variable**: set repository variable `SITE_URL` to the
   deployed URL (Settings → Secrets and variables → Actions → Variables) so the
   keep-alive workflow can reach `/api/health`.
5. (Optional) Add `RESEND_API_KEY` and verify the sender on Resend's free tier.

Recommended Vercel settings: leave framework preset auto-detected; no build
command override needed. The app is edge/Node hybrid automatically.

---

## 6. Keep-alive (Supabase free tier)

`.github/workflows/keep-alive.yml` runs on `cron: "0 0 */5 * *"` (every 5 days)
and `curl`s `${{ vars.SITE_URL }}/api/health`, which performs a single
`SELECT` on `site_config`. This prevents the free-tier DB from auto-pausing.

- If the workflow fails with "SITE_URL is not set", add the repository variable.
- Manual trigger: Actions tab → **Keep Alive** → Run workflow.

---

## 7. Admin operations (`/admin`)

Tabs and what they do:

- **Telemetry & Config** — edit `site_config` rows (e.g. `core_status`,
  `announcement`). Upsert by `key`, delete, or add new keys.
- **Research Notes** — create/edit/delete, toggle `published`. Only published
  notes appear on the public Research Index.
- **OSS Roadmap** — add/edit/delete, reorder (arrows), set status
  `IN_PREP | AUDITING | RELEASED`.
- **Inquiries** — view messages, mark read/unread, delete. Unread count shows as
  a badge on the tab.

All mutations call `revalidatePath('/')` so the public site reflects changes
immediately.

### Reset admin access

If the password is lost: Supabase → Authentication → Users → select user →
**Reset password** (or delete and re-add the user).

---

## 8. Content update checklist

1. Publish/unpublish a research note (Research tab).
2. Update `core_status` / `announcement` (Telemetry tab).
3. Adjust roadmap items and ordering (OSS Roadmap tab).
4. Confirm the change on `/` (hard refresh if cached; public page revalidates
   hourly and on mutation).
5. For contact email / site URL changes, update the env vars
   (`NEXT_PUBLIC_CONTACT_EMAIL` / `NEXT_PUBLIC_SITE_URL`) and redeploy — env is
   the single source of truth (there is no `contact_email` row in `site_config`).

---

## 9. Security & compliance surface

- **Headers** (`next.config.ts`): `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`,
  and a baseline `Content-Security-Policy` (allows Next inline hydration).
- **Inquiry form**: Zod validation + hidden honeypot (`website`) + privacy
  consent link to `/privacy`. Bots that fill the honeypot are silently dropped.
- **Auth**: middleware refreshes the session and redirects unauthenticated
  `/admin` traffic to `/admin/login`; Server Actions re-check `getUser()`.
- **Legal**: footer regulatory disclaimer, `/privacy` (GDPR/CCPA/RA 10173),
  `/terms`, and dynamic `/.well-known/security.txt`
  (`mailto:` from `NEXT_PUBLIC_CONTACT_EMAIL`).
- **Robots**: `robots.ts` disallows `/admin`.
- **Admin auth**: TOTP MFA required (AAL2) via `requireAdmin()` on every action;
  idle 30 min / absolute 12 h session expiry in middleware; generic login errors;
  failed logins emit Sentry + log; every mutation writes `admin_audit_log`.

### Security contact

`security.txt` is generated at `/.well-known/security.txt` with a rolling
`Expires` (now + 1 year) and `Canonical` from `NEXT_PUBLIC_SITE_URL`.

---

## 10. Monitoring & health

- **Health endpoint**: `GET /api/health` → `200 {"ok":true,"status":"healthy"}`
  when Supabase is reachable, `503` otherwise (also `503` when Supabase is not
  configured). Used by the keep-alive workflow and suitable for uptime monitors.
- **Logs**: Vercel → Project → Logs (runtime + build). Supabase → Logs Explorer
  for DB/API.
- **GitHub repo fetch**: failures (404 / rate limit / empty) are swallowed and
  the UI shows the fallback notice; roadmap cards carry upcoming releases.

---

## 11. Troubleshooting

| Symptom | Cause / Fix |
| --- | --- |
| `/admin` shows "Supabase not configured" | Set the two `NEXT_PUBLIC_SUPABASE_*` vars and redeploy/restart. |
| Login fails with "Invalid login credentials" | Confirm the user exists in Supabase Auth and the password is correct. |
| `/api/health` returns 503 | Supabase env vars missing or DB unreachable; check Vercel env + Supabase project status. |
| Public data not updating | Confirm RLS policies applied (run `schema.sql`); check `published = true` for notes. |
| GitHub section shows fallback notice | Org has no public repos, or API rate-limited (add `GITHUB_TOKEN`). |
| Inquiry saved but no email | `RESEND_API_KEY` unset (saved silently) or Resend sender not verified. |
| Keep-alive failing | Set repo variable `SITE_URL`; confirm `/api/health` returns 200. |
| Admin stuck at `/admin/mfa` | Complete TOTP challenge; if device lost, use recovery code or reset factors in Supabase Auth. |
| Admin session drops frequently | Idle 30 min / absolute 12 h policy — sign in again; adjust in `src/middleware.ts` if needed. |
| Need a change history | Query `admin_audit_log` in Supabase (actor, action, target, created_at). |
| Build fails on OG image | Keep `opengraph-image.tsx` Satori-safe (flex display, ASCII only). |

---

## 12. Routine maintenance

- Rotate `GITHUB_TOKEN` / `RESEND_API_KEY` periodically.
- Review `inquiries` inbox and clear spam (honeypot blocks most).
- Re-run `supabase/schema.sql` after schema changes (policies are idempotent).
- After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` and redeploy so
  metadata, sitemap, robots, and `security.txt` use the new origin.
- Pin/upgrade Next.js to patched releases (current build uses 15.5.x).

---

## 13. Rate limiting (Upstash)

- `src/lib/rateLimit.ts` creates Upstash sliding-window limiters (5 / 10 min).
- Applied in `submitInquiry` (per IP) and `signIn` (per IP+email).
- Client IP is **salted-hashed** (`RATE_LIMIT_SALT`) before use as a Redis key —
  raw IPs are never stored.
- **Fail-open**: if Upstash env vars are unset or Redis errors, requests proceed.
- Free tier: <https://upstash.com>. Set the two `UPSTASH_*` vars in Vercel.

## 14. Error monitoring (Sentry)

- `@sentry/nextjs` with `instrumentation.ts` + `sentry.*.config.ts`.
- No-op when `SENTRY_DSN` is unset. Set `SENTRY_DSN` (and optionally
  `SENTRY_ORG`/`SENTRY_PROJECT`/`SENTRY_AUTH_TOKEN`) in Vercel.

## 15. Backups & restore

- `.github/workflows/backup.yml` runs weekly (Mon 03:00 UTC) + manual dispatch.
- Requires `SUPABASE_DB_URL` repository **secret** (Postgres connection string).
- Produces `nullarylab.dump.gz` artifact (30-day retention).
- Restore locally:
  ```bash
  gunzip -c nullarylab.dump.gz > nullarylab.dump
  pg_restore --clean --if-exists --dbname "$SUPABASE_DB_URL" nullarylab.dump
  ```

## 16. CI/CD

- `.github/workflows/ci.yml` runs on push/PR: `typecheck` → `lint` → `test` → `build`, plus a Playwright `e2e` job.
- Preview deployments: Vercel. Production: Vercel `main` branch.
- `SITE_URL` repo variable must be set for keep-alive (§6).

---

## 17. Accepted risks & hardening notes

- **Dependencies**: `npm audit --omit=dev` is down to 2 items — `postcss` (high, build-time, transitive via Next 15). Fixing requires a Next 16 major; accepted for now. Re-audit after Next upgrades.
- **CSP**: baseline allows `'unsafe-inline'` for Next hydration (nonce-less). Move to nonces in a future pass.
- **HSTS**: not set (no custom domain). Add `Strict-Transport-Security` when a domain is attached.
- **Password policy**: enforced in Supabase Auth (min 12, mixed). Keep it configured.
- **Rate limiting**: Upstash with per-instance in-memory fallback. Login fails closed (memory limiter); inquiry fails open. Distributed brute force across many IPs remains a residual risk — monitor Sentry `admin_login_failed`.
- **Audit log**: insert failures are reported to Sentry; prune rows >90 days (see `supabase/schema.sql` for the query / optional pg_cron).
- **SVG images**: `images.dangerouslyAllowSVG` is enabled for local `/public` SVGs only — do not serve remote/user SVGs through next/image.