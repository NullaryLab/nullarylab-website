# ADMIN.md — NullaryLab Admin Panel Guide

How to access and operate the authenticated CMS at `/admin`.

---

## 1. Access

- **URL:** `https://<your-domain>/admin` (or `http://localhost:3000/admin` locally).
- Unauthenticated visits are redirected to **`/admin/login`** by `src/middleware.ts`.
- **Login:** email + password via Supabase Auth, then **TOTP two-factor** (required). There is **no public registration** — the admin user is created in Supabase (Authentication → Users → Add user).
- **First login:** after the password step you are sent to `/admin/mfa` to **enroll** an authenticator app (scan the QR / enter the 6-digit code). Every later login requires a TOTP **challenge**.
- Login attempts are rate-limited (Upstash, when configured). Sessions expire after **30 min idle** or **12 h absolute**; expired sessions are signed out and redirected to `/admin/login`.
- The header shows the signed-in email plus **View site** and **Sign out**.

> If you see "Supabase not configured", set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and run `supabase/schema.sql`.

---

## 2. What the panel can do

The dashboard is a tabbed interface. Every mutation runs as a Server Action that re-validates `supabase.auth.getUser()` and calls `revalidatePath('/')`, so the public site reflects changes immediately.

### A. Telemetry & Config
- View all `site_config` rows (e.g. `core_status`, `announcement`).
- **Edit** a row's value inline and save (upsert by `key`).
- **Delete** a row.
- **Add** a new key/value pair.
- `core_status` drives the live telemetry pill in the navbar; `announcement` is available for site messaging.

### B. Research Notes
- View all notes (drafts + published).
- **Create** a note with: `code`, `category` (Microstructure / Execution / Risk), `title`, `abstract`, `methodology_md`, `equation`.
- **Edit** any note.
- **Toggle published** (eye icon) — only published notes appear on the public Research Index.
- **Delete** a note.

### C. OSS Roadmap
- View roadmap items in order.
- **Add** an item: `repo_name`, `description`, `language`, `status`, `github_url` (optional), `sort_order`.
- **Edit** any item.
- **Reorder** with the up/down arrows (persists `sort_order`).
- **Set status** badge: `IN_PREP`, `AUDITING`, `RELEASED`.
- **Delete** an item.
- These cards render in the public Open Source section.

### D. Inquiries
- View incoming collaboration messages (newest first).
- **Filter** All / Unread; unread count shows as a badge on the tab.
- **Mark read / unread**.
- **Delete** a message.
- **Reply** via the `mailto:` link on each inquiry.
- Paginated (20 per page) to stay fast at volume.

---

## 3. Common tasks

| Task | Where |
| --- | --- |
| Publish a research note | Research Notes → New/Edit → check **Published** → Save |
| Change the navbar status pill | Telemetry & Config → edit `core_status` value → Save |
| Post an announcement | Telemetry & Config → edit/add `announcement` |
| Add an upcoming repo | OSS Roadmap → Add item → set status `IN_PREP` |
| Move a roadmap item up | OSS Roadmap → ↑ arrow |
| Clear spam inquiries | Inquiries → filter Unread → Delete |
| Reply to an inquiry | Inquiries → click the email address |

---

## 4. Behavior & guarantees

- **MFA (AAL2) on every action:** each Server Action calls `requireAdmin()` (getUser + `aal === "aal2"`); aal1 or unauthenticated calls are rejected.
- **Auth on every action:** `requireAdmin()` wraps `supabase.auth.getUser()`; unauthorized calls are rejected.
- **Session expiry:** idle 30 min / absolute 12 h enforced in middleware.
- **Audit log:** every mutation writes an `admin_audit_log` row (actor, action, target, ip_hash, created_at). Query in Supabase; authenticated-only RLS.
- **Failed logins:** surfaced via Sentry + structured log (hashed ip/email); login errors are generic ("Invalid email or password.") to prevent enumeration.
- **Fresh public data:** mutations call `revalidatePath('/')` (and `/admin`).
- **Validation:** inputs are Zod-validated server-side before hitting Supabase.
- **RLS:** authenticated role has full access; the public role is read-only (except inserting inquiries).
- **Preview mode:** without Supabase env vars the panel shows a setup notice and mutations are disabled.

---

## 5. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Redirected to `/admin/login` every time | Session cookie issue — sign in again; ensure Supabase env vars are set. |
| "Supabase not configured" | Set the two `NEXT_PUBLIC_SUPABASE_*` vars, run `schema.sql`, restart. |
| "Invalid login credentials" | Confirm the user exists in Supabase Auth and the password is correct. |
| "Invalid email or password." | Generic message (by design) — check credentials; account state is not revealed. |
| Stuck on `/admin/mfa` | Complete TOTP enrollment/challenge; codes are time-based (~30s). |
| Lost authenticator device | Use a Supabase MFA recovery code, or reset the user's factors in Supabase Auth. |
| "Unauthorized." on save | Session expired or AAL1 — sign out/in and complete MFA. |
| Change not visible on `/` | Hard refresh (public page revalidates hourly + on mutation). |
| Can't reorder roadmap | Arrows persist `sort_order` via a Server Action; check you're signed in. |
| Too many sign-in attempts | Login rate limit (5 / 10 min per IP+email) — wait or add Upstash config. |

---

## 6. Security notes

- Do not share admin credentials; create a dedicated user per operator, each with their own TOTP factor.
- Lost password: Supabase → Authentication → Users → Reset password (or re-add the user).
- Lost MFA device: use a TOTP recovery code, or clear the user's factors in Supabase Auth (then re-enroll on next login).
- Enforce a strong password policy in Supabase Auth (min 12, mixed case + number + symbol).
- Review `admin_audit_log` periodically for unexpected actions; prune rows older than 90 days (query in `supabase/schema.sql`). Insert failures are reported to Sentry.
- The admin area is excluded from `robots.txt` and is not referenced in the public privacy policy.
- All admin data lives in Supabase and is protected by RLS + server-side AAL2 checks.