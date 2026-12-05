# Setup Guide

Last updated: 2026-12-05

This guide covers local development, database setup, admin creation, environment variables, verification, and deployment references for FreelancersBix.

## 1. Prerequisites

- Node.js 20 or 22 recommended. The historical Render deployment used Node 22. There is no `.nvmrc` or `.node-version` file.
- npm matching the installed Node version.
- PostgreSQL for lead capture and admin features.
- A local port 3002, because 3000 and 3001 are occupied by other projects on this machine.

From the repository root:

```bash
npm install
```

`package-lock.json` is present and lockfile version 3. Use `npm ci` for reproducible installs in CI/CD.

## 2. Local development

Run:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3002
```

or simply:

```bash
npm run dev -- -p 3002
```

Open:

<http://localhost:3002>

Verify with:

```bash
curl -I http://localhost:3002/
```

Expected status: `200 OK`.

> `package.json` defines `dev` as plain `next dev`. Port 3002 is not encoded in the script.

## 3. Environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Available placeholders:

| Variable                   | Example / purpose                                                     |
| -------------------------- | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     | `https://freelancersbix.com`; canonical metadata, sitemap, robots     |
| `DATABASE_URL`             | `postgresql://USER:PASSWORD@HOST:5432/freelancersbix`                 |
| `RESEND_API_KEY`           | Enables quote email notifications; skipped when unset                 |
| `QUOTE_NOTIFICATION_EMAIL` | `databasefreelancers01@gmail.com`; quote notification recipient       |
| `EMAIL_FROM`               | Verified Resend sender; defaults to test-only `onboarding@resend.dev` |

Additional implemented variable:

| Variable            | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_GA_ID` | Optional GA4 measurement ID; not listed in `.env.example` |

`scripts/lib/env.mjs` loads:

1. `.env`
2. `.env.local`

`.env.local` overrides `.env`, and existing `process.env` values are not overwritten.

Do not commit `.env`, `.env.local`, or any production credentials.

### Quote email notifications

Quote emails are sent only when `RESEND_API_KEY` is configured. New quotes go to the quote desk; accepted (`IN_REVIEW`) and rejected (`CANCELLED`) status changes go to the original submitter. Set these in `.env.local`:

```env
RESEND_API_KEY=re_your_real_key
QUOTE_NOTIFICATION_EMAIL=databasefreelancers01@gmail.com
EMAIL_FROM="FreelancersBix <quotes@freelancersbix.com>"
```

`EMAIL_FROM` must be a sender verified in Resend. The default `FreelancersBix <onboarding@resend.dev>` is test-only. After changing env vars, restart the dev server or redeploy. Without the key, `[quote.notify] notification skipped` and `[quote.status.notify] notification skipped` are expected; the quote is still stored or updated.

### Canonical URL note

- `.env.example` uses `https://freelancersbix.com`.
- Code fallback in `lib/design/site.ts` is `https://www.freelancersbix.com`.
- Set `NEXT_PUBLIC_SITE_URL` explicitly to avoid ambiguity.

## 4. Database setup

### Create the database

```bash
npm run db:create
```

This uses `scripts/db-create.mjs` and the configured `DATABASE_URL`.

### Apply migrations

```bash
npm run db:migrate
```

### Check migration status

```bash
npm run db:status
```

Migration files live in `db/migrations/**`. Runner behavior:

- Files matching `^\d+_[a-z0-9_]+\.sql$` are sorted and applied in order.
- Each migration runs in a transaction.
- SHA-256 checksums are stored in `schema_migrations`.
- Idempotency is by filename only; editing an applied migration will not reapply it.
- Add a new migration for schema changes and update `db/schema.sql` manually.

Tables created:

- `quote_requests`
- `contacts`
- `career_applications`
- `admins`
- `sessions`
- `schema_migrations`

See `DATABASE.md`.

## 5. Admin setup

Create an admin:

```bash
npm run admin:create -- --email admin@example.com --password '<long password>' --name 'Site Admin' --role admin
```

Password must be at least 12 characters.

Then open:

<http://localhost:3002/admin/login>

Sign in and confirm:

- `/admin` shows the dashboard.
- `/admin/quotes`, `/admin/contacts`, and `/admin/careers` load.
- Logout returns to `/admin/login` and protected APIs return `401`.

See `AUTHENTICATION_SECURITY.md`.

## 6. Verification checklist

### Without database

Public rendering should work:

```bash
curl -I http://localhost:3002/
curl -I http://localhost:3002/services
curl -I http://localhost:3002/contact
curl -I http://localhost:3002/careers
```

Public POST endpoints should fail explicitly if `DATABASE_URL` is missing:

```text
503 { "success": false, "error": "SERVER_ERROR" }
```

### With database

```bash
curl -X POST http://localhost:3002/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Local QA","email":"qa@example.com","subject":"Setup check","message":"This is a local setup smoke test.","consent":true,"website":""}'
```

Expected: `200` with `{ "success": true, "id": "<uuid>" }`.

Then verify the record in `/admin/contacts`.

### Quality commands

```bash
npm run format:check
npm run lint
npm run build
```

There is no automated test script; use the manual matrix in `TESTING_QA.md`.

## 7. Production build locally

```bash
npm run build
npm run start -- -p 3002
```

Before production start with write features:

```bash
npm run db:migrate
```

## 8. Deployment

### Vercel preview

`docs/vercel-deployment.md` documents:

- Framework: Next.js auto-detected.
- Install command: `npm install`.
- Build command: `npm run build`.
- Output directory: `.next`.
- No `vercel.json` required.
- Public rendering does not require database, email, or environment variables.

The repository is hosted at [Souravpreetsingh/northbridge-research](https://github.com/Souravpreetsingh/northbridge-research). Connect it to Vercel if deploying there.

### Render deployment

- Current service: `northbridge-research`
- Current URL: `https://northbridge-research.onrender.com`
- Legacy URL: `https://freelancersbix.onrender.com` permanently redirects to the current URL.
- Build: `npm ci && npm run build`
- Start: `npm run db:migrate && npm start`
- Health check: `/`

The dated `DEPLOYMENT_REPORT_2026-10-08.md` describes the legacy deployment and is historical evidence, not the current deployment reference. Existing custom domains were not moved to the new service.

## 9. Troubleshooting quick reference

| Symptom                   | Likely cause                            | Fix                                                  |
| ------------------------- | --------------------------------------- | ---------------------------------------------------- |
| Port already in use       | 3000/3001 occupied or 3002 reused       | Use a free port or stop the conflicting process      |
| Public POST returns 503   | `DATABASE_URL` missing/unreachable      | Configure it and run migrations                      |
| Admin redirect loop       | invalid/stale session or DB unavailable | Clear `fbx_admin_session`, verify DB, sign in again  |
| PATCH returns 403         | same-origin check failed                | Use the app UI or include allowed origin headers     |
| Rate limit reached        | in-memory limiter triggered             | Wait for the window or restart the process locally   |
| GA not loading            | `NEXT_PUBLIC_GA_ID` unset               | Set it in `.env.local` and rebuild/restart           |
| Email notification absent | `RESEND_API_KEY` unset or Resend error  | Set the key, use a verified `EMAIL_FROM`, check logs |

More details: `DEBUGGING.md`.
