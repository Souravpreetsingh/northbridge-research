# Debugging Guide

Last updated: 2026-11-30

This guide covers common failures in local development, forms, database, admin auth, rate limiting, SEO, deployment, and documentation drift.

## 1. First checks

```bash
node --version
npm --version
npm run format:check
npm run lint
npm run build
npm run db:status
```

Confirm the server URL:

<http://localhost:3002>

Port 3002 is intentional on this machine. Ports 3000 and 3001 are occupied by other projects.

## 2. Quick symptom table

| Symptom                             | Likely cause                             | Fix                                                    |
| ----------------------------------- | ---------------------------------------- | ------------------------------------------------------ |
| Port already in use                 | Another process owns 3002                | Use another port or stop the conflicting process       |
| Public page fails to build          | TypeScript/lint/Tailwind issue           | Run `npm run build` and inspect the first error        |
| Forms return `503 SERVER_ERROR`     | `DATABASE_URL` missing or DB unreachable | Set it in `.env.local`, restart, run migrations        |
| Form returns `400 VALIDATION_ERROR` | Invalid enum/body/honeypot/consent       | Compare payload with `lib/validation/**` and `API.md`  |
| Form returns `429 RATE_LIMITED`     | In-memory limiter triggered              | Wait for the window or restart local server            |
| Admin page redirects to login       | Missing/invalid session                  | Sign in again; verify cookie and DB                    |
| Admin API returns `401`             | No valid session cookie                  | Log in through app or send valid cookie                |
| Admin PATCH returns `403`           | Same-origin check failed                 | Use app UI or correct origin headers                   |
| Admin lists empty                   | No records or wrong database             | Check `DATABASE_URL` and submitted records             |
| GA not loading                      | `NEXT_PUBLIC_GA_ID` unset                | Add ID and rebuild/restart                             |
| Email notification absent           | `RESEND_API_KEY` unset or Resend error   | Configure key/sender and check `[quote.notify]` logs   |
| Chat gives odd link                 | Known `/foreign-accounting` bug          | Canonical route is `/services/foreign-accounting`      |
| `proxy.ts` appears not to run       | It is inert                              | Use auth helpers/layout checks as effective protection |

## 3. Port and server issues

Start locally:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3002
```

If 3002 is occupied on Windows:

```powershell
netstat -ano | findstr :3002
tasklist /FI "PID eq <PID>"
```

Stop only the process that belongs to this project. Do not stop unrelated apps.

Verify:

```bash
curl -I http://localhost:3002/
```

`next.config.ts` sets `outputFileTracingRoot: path.join(__dirname)` because a stray parent-directory `package-lock.json` once caused Next.js to infer the wrong workspace root. If workspace detection behaves oddly, keep that setting.

## 4. Database and migration issues

### `503 SERVER_ERROR` on public POST

The handlers explicitly return `503` when `DATABASE_URL` is absent or the write fails.

Check:

```bash
npm run db:status
```

Verify `.env.local` contains:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/freelancersbix
```

Then:

```bash
npm run db:migrate
```

Restart the dev server after changing env files.

### Migrations not applying

- Runner only accepts files matching `^\d+_[a-z0-9_]+\.sql$`.
- Files are sorted lexicographically.
- Applied filenames are stored in `schema_migrations`.
- Checksums are stored but not compared, so editing an applied migration has no effect.
- Add a new numbered migration instead.

### Schema drift

`db/schema.sql` and `db/migrations/**` are maintained manually. If a fresh database differs from an upgraded database, compare both and add a corrective migration.

### Connection pool exhaustion

- Shared pool max: 10.
- Quote store duplicates the pool: another 10.
- Total possible connections per process: roughly 20.

If the provider caps connections lower, tune pools or use a pooler.

## 5. Validation and form issues

Source of truth: `lib/validation/**`.

For quotes, check exact values in `lib/validation/quote.ts`:

- Services include `Business Research & Consulting`, `Foreign Accounting & Ledger Support`, etc.
- Deadlines use en dash values such as `1–2 Weeks`, `2–4 Weeks`.
- Budgets use en dash values such as `$750 – $2,000`, `$2,000 – $5,000`.
- Structures include `Single Milestone Deliverable`, `Multi-Milestone Project`, `Ongoing Monthly Support`.
- Channels include `Email`, `WhatsApp`, `Call / Zoom`.
- `consent` must be exactly `true`.
- `website` honeypot must be empty/omitted.
- `files` contain `{ name, size }` metadata only and max 8 items.

If a request fails, inspect `details` in the `400 VALIDATION_ERROR` response.

Do not copy sample payloads from `DEPLOYMENT_REPORT_2026-10-08.md`; they are stale. Use `API.md`.

## 6. Admin authentication issues

### Redirect to `/admin/login`

`app/admin/(secure)/layout.tsx` checks the session server-side. Causes:

- No `fbx_admin_session` cookie.
- Cookie expired or invalid.
- Session row missing in DB.
- Admin lookup failed.
- Database unavailable.

Fix by clearing the cookie, verifying `DATABASE_URL`, and signing in again.

### Login fails

- Verify the admin exists: use `npm run admin:create` for a new account.
- Password must be at least 12 characters when created.
- Password hashes use `scrypt$N$r$p$salt$hash`.
- Check server logs for sanitized error messages only.

### Cookie is not set

- Login must succeed first.
- In production, Secure cookies require HTTPS.
- SameSite is `lax`; cross-site embedding will not work by design.

### Session expires unexpectedly

Effective expiry is `last_seen_at + 7 days`. The `expires_at` column is written but not consulted. Sliding activity updates `last_seen_at`.

### Admin API 401 vs 403

- `401 UNAUTHORIZED`: missing/invalid session.
- `403 FORBIDDEN`: PATCH failed same-origin check.
- `404 NOT_FOUND`: record UUID not found after authorization.

### `proxy.ts` confusion

`proxy.ts` contains matcher logic for `/admin/:path*` and `/api/admin/:path*`, but there is no active `middleware.ts` and the generated middleware manifest is empty. Effective protection comes from `authorizeRequest()` in API routes and session checks in the secure admin layout.

## 7. Rate limit issues

- Public forms: 10/hour per IP, 5/hour per email.
- Admin login: 10/15 minutes.
- Limiter is in-memory and per process.
- Client IP comes from `x-forwarded-for`, then `x-real-ip`, then `"unknown"`.
- No `Retry-After` header is returned.

Locally, restarting the process clears buckets. In production with multiple instances, effective limits vary by instance. Use shared storage or an edge limiter for consistent enforcement.

## 8. CSP, analytics, and client script issues

Open browser console:

- CSP violations: check `next.config.ts`.
- `NEXT_PUBLIC_GA_ID` absent: GA intentionally does not load.
- With GA ID set, Google origins are added to CSP.
- Fonts are loaded through `next/font`; fresh builds may need Google Fonts network access.

Do not loosen CSP globally to fix one script. Add only required origins and justify them.

## 9. SEO issues

### Sitemap missing a route

- Check `allRoutes` in `lib/design/site.ts`.
- Check `NOINDEX_ROUTES`; excluded routes are intentional.

### Wrong canonical URLs

Set `NEXT_PUBLIC_SITE_URL` explicitly. Without it, code falls back to `https://www.freelancersbix.com`, while `.env.example` uses `https://freelancersbix.com`.

### Admin/API showing in sitemap

They are not in `allRoutes`. `robots.ts` also disallows `/admin` and `/api`.

## 10. Email, uploads, chat, and MCP

| Feature             | Expected behavior                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| Email notifications | Skipped without `RESEND_API_KEY`; new quotes to the quote desk, accepted/rejected to the submitter |
| File uploads        | Filenames/sizes only; no bytes stored                                                              |
| AI/chat provider    | None; local deterministic rules only                                                               |
| MCP                 | No config or tools; expected                                                                       |

If an email is not arriving:

1. Confirm `RESEND_API_KEY` is set in the runtime environment.
2. Confirm `EMAIL_FROM` is verified in Resend; `onboarding@resend.dev` is test-only.
3. Confirm `QUOTE_NOTIFICATION_EMAIL` is correct; default is `databasefreelancers01@gmail.com`.
4. Check `[quote.notify]` logs for new-quote mail and `[quote.status.notify]` logs for accepted/rejected mail; look for `skipped`, `sent`, or `delivery_failed`.
5. Confirm the status actually changed into `IN_REVIEW` or `CANCELLED`; other statuses do not send a submitter email.
6. Remember that the quote is already stored or updated even if delivery fails.

## 11. Known content bugs

- `ChatBot.tsx` has a link to `/foreign-accounting`; replace with `/services/foreign-accounting`.
- `lib/design/site.ts` says `/services/digital-support` is placeholder-only, but the page is fully implemented.
- `/security` is intentionally a placeholder and noindexed.
- `public/icons` has 203 SVGs while `lib/design/icons.ts` has 204 path definitions; use `MaterialIcon` in React.

## 12. Logging and audit limitations

- Login/status changes log to stdout only.
- No persistent audit table exists.
- Logs may include IP addresses and admin emails; review retention/privacy before shipping logs externally.

## 13. Debug checklist by area

### Public page

1. Check route file and metadata.
2. Check component imports.
3. Check `app/(site)/layout.tsx` chrome.
4. Check Tailwind classes are in configured content globs.
5. Check browser console for hydration/CSP errors.

### API

1. Check method and path.
2. Check body size and JSON validity.
3. Check honeypot.
4. Check Zod schema.
5. Check DB config and migration state.
6. Check rate-limit counters.

### Admin

1. Check cookie.
2. Check DB session/admin rows.
3. Check secure layout.
4. Check `authorizeRequest()`.
5. Check same-origin headers for PATCH.

### Build/deploy

1. `npm ci`
2. `npm run build`
3. `npm run db:migrate`
4. `npm start`
5. Verify health route `/`
6. Verify env vars in platform settings.

## 14. Related documents

- `API.md` — endpoint contracts.
- `DATABASE.md` — schema and migrations.
- `AUTHENTICATION_SECURITY.md` — auth and security behavior.
- `TESTING_QA.md` — verification matrix.
- `SETUP.md` — environment and local startup.
