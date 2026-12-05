# Testing & QA

Last updated: 2026-12-05

## 1. Testing status

FreelancersBix currently has **no automated test framework**.

Confirmed absent:

- No `test` script in `package.json`.
- No Jest, Vitest, Playwright, or Cypress config.
- No `*.test.*` or `*.spec.*` files in first-party source.
- No `__tests__`, `tests`, `test`, `spec`, `e2e`, or `cypress` directories outside dependencies.
- No test libraries in `package.json`.

All verification is currently manual plus build/lint/format checks. Any test files under `node_modules/**` belong to installed packages and are not project tests.

## 2. Quality commands

Run from the repository root:

```bash
npm run format:check
npm run lint
npm run build
```

Formatting can be applied with:

```bash
npm run format
```

Historical deployment evidence in `DEPLOYMENT_REPORT_2026-10-08.md` reports:

- `npm run format`: clean
- `npm run lint`: 0 errors, 2 pre-existing warnings
- `npm run build`: success

Those results were recorded at the time of that deployment and have not been re-run as part of this documentation.

## 3. Local QA environment

Use:

<http://localhost:3002>

Start with:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3002
```

For production-like local verification:

```bash
npm run build
npm run db:migrate
npm run start -- -p 3002
```

## 4. Public route smoke matrix

| Route                               | Expected result                                   |
| ----------------------------------- | ------------------------------------------------- |
| `/`                                 | 200, home sections render, no console errors      |
| `/about`                            | 200, about metadata and sections render           |
| `/services`                         | 200, service categories and subnav render         |
| `/services/academic-and-research`   | 200, service sections render                      |
| `/services/business-and-consulting` | 200, service sections render                      |
| `/services/foreign-accounting`      | 200, service sections render                      |
| `/services/business-and-startup`    | 200, service sections render                      |
| `/services/content-and-writing`     | 200, service sections render                      |
| `/services/data-and-research`       | 200, service sections render                      |
| `/services/digital-support`         | 200, service sections render                      |
| `/careers`                          | 200, career content and form render               |
| `/faq`                              | 200, FAQ content and JSON-LD present              |
| `/contact`                          | 200, quote wizard and contact message form render |
| `/insights`                         | 200 placeholder, noindex                          |
| `/case-studies`                     | 200 placeholder, noindex                          |
| `/security`                         | 200 placeholder, noindex                          |
| `/privacy-policy`                   | 200 placeholder, noindex                          |
| `/terms-of-service`                 | 200 placeholder, noindex                          |
| unknown route                       | 404 page renders                                  |
| `/admin` unauthenticated            | 307 redirect to `/admin/login`                    |
| `/robots.txt`                       | 200                                               |
| `/sitemap.xml`                      | 200                                               |
| Legacy Render URL with a path/query | 308 to the current URL, preserving path and query |

Quick check:

```bash
curl -I http://localhost:3002/
curl -I http://localhost:3002/contact
curl -I http://localhost:3002/robots.txt
curl -I http://localhost:3002/sitemap.xml
curl -I http://localhost:3002/admin
```

## 5. SEO checks

- Canonical URLs use `NEXT_PUBLIC_SITE_URL`.
- `robots.txt` allows `/` and disallows `/admin` and `/api`.
- `sitemap.xml` includes public routes.
- `NOINDEX_ROUTES` are excluded from sitemap and marked noindex.
- Home has Organization and WebSite JSON-LD.
- Service pages with breadcrumbs emit `BreadcrumbList` JSON-LD.
- FAQ page emits `FAQPage` JSON-LD.
- Open Graph image resolves: `/images/og-default.png`.
- Google verification file resolves: `/googlebe8a921b82a1a412.html`.

## 6. API functional checks

### Quote success

Use values that match `lib/validation/quote.ts` exactly:

```bash
curl -X POST http://localhost:3002/api/quote \
  -H "Content-Type: application/json" \
  -d '{
    "service":"Business Research & Consulting",
    "title":"Market entry research",
    "description":"We need structured research across three markets.",
    "deadline":"2–4 Weeks",
    "budget":"$2,000 – $5,000",
    "currency":"USD",
    "structure":"Multi-Milestone Project",
    "contactName":"QA Tester",
    "contactEmail":"qa@example.com",
    "preferredChannel":"Email",
    "consent":true,
    "website":""
  }'
```

Expected `200`:

```json
{ "success": true, "trackerId": "FBX-123456" }
```

### Contact success

```bash
curl -X POST http://localhost:3002/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"QA Tester","email":"qa@example.com","subject":"QA check","message":"Manual verification message.","consent":true,"website":""}'
```

Expected `200` with `{ "success": true, "id": "<uuid>" }`.

### Career success

```bash
curl -X POST http://localhost:3002/api/careers \
  -H "Content-Type: application/json" \
  -d '{"name":"QA Tester","email":"qa@example.com","discipline":"tech","experience":"3-5","role":"Frontend Engineer","summary":"Manual QA application.","website":""}'
```

Expected `200` with `{ "success": true, "id": "<uuid>" }`.

### API failure matrix

| Case                              | Expected                            |
| --------------------------------- | ----------------------------------- |
| Invalid JSON                      | `400 VALIDATION_ERROR`              |
| Missing required fields           | `400 VALIDATION_ERROR` with details |
| Invalid enum value                | `400 VALIDATION_ERROR`              |
| `consent: false` on quote/contact | `400 VALIDATION_ERROR`              |
| Non-empty `website` honeypot      | `400 VALIDATION_ERROR`              |
| Body over 256 KiB                 | `400 VALIDATION_ERROR`              |
| Too many requests                 | `429 RATE_LIMITED`                  |
| `DATABASE_URL` unset              | `503 SERVER_ERROR`                  |
| `GET /api/quote`                  | `405 METHOD_NOT_ALLOWED`            |
| Unauthenticated admin GET         | `401 UNAUTHORIZED`                  |
| Cross-origin admin PATCH          | `403 FORBIDDEN`                     |
| Unknown admin record UUID         | `404 NOT_FOUND`                     |

## 7. Admin checks

1. Open `/admin/login` unauthenticated: login form renders.
2. Submit wrong credentials: `401 INVALID_CREDENTIALS` or mapped form error.
3. Submit correct credentials: redirect to `/admin`, `fbx_admin_session` cookie is set.
4. Confirm cookie attributes:
   - HTTP-only
   - SameSite `lax`
   - Path `/`
   - Secure in production
   - 7-day max age
5. Open `/admin/me` equivalent via `GET /api/admin/me`: returns admin identity/role.
6. Open dashboard: counts and recent items render.
7. Open each list and detail page: submitted QA records are visible.
8. On a quote detail page hosted on the public custom domain, click **Accept for next steps**: status becomes `IN_REVIEW`, the button shows **Accepted**, and the page refreshes. This also confirms the same-origin check accepts the browser-facing `Host` behind a reverse proxy.
9. Change a quote status via the dropdown: PATCH succeeds and badge/list updates.
10. Revert QA data to avoid polluting production records.
11. Log out: cookie cleared; protected pages redirect; APIs return `401`.
12. Request admin APIs with fake cookie: `401`.
13. Confirm admin pages emit noindex robots metadata.

## 8. Database checks

```bash
npm run db:status
npm run db:migrate
npm run db:status
```

Verify:

- Migrations `0001_init.sql` and `0002_admin.sql` are recorded.
- QA rows exist in `quote_requests`, `contacts`, and `career_applications`.
- Quote rows have `FBX-` tracker references.
- New rows have `NEW` status.
- Admin session rows store token hashes, not raw tokens.
- `schema_migrations` contains applied filenames/checksums.

Do not edit applied migrations in place. Add a new migration and update `db/schema.sql`.

## 9. Frontend/accessibility checks

- Skip link appears on keyboard focus and jumps to `#main-content`.
- Header services dropdown works with mouse and keyboard.
- Escape closes desktop services dropdown and mobile menu.
- Mobile menu locks body scroll and unlocks on close.
- Forms show field-level errors and do not submit invalid data.
- Quote wizard can navigate back/edit before submit.
- Submit buttons show busy state and are disabled while submitting.
- FAQs open/close with native `<details>`.
- Chat opens/closes, Escape closes it, suggested prompts work.
- Focus outline is visible on interactive elements.
- Reduced-motion mode simplifies animations.
- At mobile widths, reveal content is visible and forms are usable.

## 10. Security checks

- Security headers present: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`.
- HSTS present in production only.
- No Google origins in CSP unless `NEXT_PUBLIC_GA_ID` is set.
- Admin cookie is not readable from JavaScript.
- Public forms reject honeypot submissions.
- Rate limit triggers after configured attempts.
- Admin PATCH cross-origin requests are rejected.
- No secrets appear in client bundle or source.
- No raw session tokens or passwords appear in logs.

## 11. Integration checks

- GA script loads only when `NEXT_PUBLIC_GA_ID` is configured.
- Without GA ID, no gtag network request occurs.
- Without `RESEND_API_KEY`, quote notifications log a skip and no email is sent.
- With Resend configured, a submitted quote arrives at `QUOTE_NOTIFICATION_EMAIL`, `reply_to` is the submitter, and failures are logged without failing the public POST.
- With Resend configured, changing a quote to `IN_REVIEW` emails the submitter with the acceptance message and quote reference.
- With Resend configured, changing a quote to `CANCELLED` emails the submitter with the not-accepted message.
- Re-saving the same status sends no email, and changing to `CONTACTED` or `COMPLETED` sends no status email.
- No file bytes are uploaded; only filenames/sizes are submitted.
- Chat widget makes no network calls.
- MCP is not configured; no MCP tools are expected.

## 12. Historical production QA evidence

`DEPLOYMENT_REPORT_2026-10-08.md` reports that the following were checked on Render:

- Public routes and SEO routes returned 200.
- `/admin` redirected to `/admin/login`.
- Unknown routes returned 404.
- `POST /api/contact`, `POST /api/careers`, and `POST /api/quote` persisted records.
- Admin login set a Secure/HttpOnly cookie.
- Admin list/detail pages showed test records.
- Status PATCH worked and was reverted.
- Logout cleared the session and APIs returned 401.
- Notification was skipped because `RESEND_API_KEY` was unset.

Treat this as historical evidence only. Use `API.md` for current response shapes. In particular, quote success uses a `trackerId`, not the stale UUID example in that report.

## 13. Recommended future automation

If automated tests are added, prioritize:

1. Unit tests for `lib/validation/**` enums and error paths.
2. Unit tests for `lib/auth/password.ts` and session helpers.
3. Route handler tests with mocked stores for success/failure/error shapes.
4. Integration tests against a temporary PostgreSQL database and migrations.
5. Playwright smoke tests for public routes, forms, admin login, and mobile navigation.
6. CI jobs for format check, lint, build, and smoke tests.
