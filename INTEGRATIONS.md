# Integrations

Last updated: 2026-12-05

This document lists internal code integrations, external services, and documented-but-unimplemented connections.

## 1. Integration inventory

| Integration                  | Status                          | Configuration                                              | Runtime behavior                                                     |
| ---------------------------- | ------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| PostgreSQL                   | Implemented                     | `DATABASE_URL`                                             | Required for form persistence, admin reads, status updates, sessions |
| Next.js route handlers       | Implemented                     | None                                                       | Backend API under `app/api/**`                                       |
| Zod validation               | Implemented                     | None                                                       | Server-side request validation                                       |
| Google Analytics 4           | Implemented, opt-in             | `NEXT_PUBLIC_GA_ID`                                        | Loads gtag.js only when ID is set                                    |
| Google Fonts via `next/font` | Implemented                     | None at runtime                                            | Fraunces and Inter loaded during build                               |
| Google site verification     | Implemented                     | Static file                                                | `public/googlebe8a921b82a1a412.html`                                 |
| Structured data / SEO        | Implemented                     | `NEXT_PUBLIC_SITE_URL`                                     | JSON-LD, robots, sitemap, canonical metadata                         |
| Rule-based chat widget       | Implemented                     | None                                                       | Local keyword rules, no network calls                                |
| Resend / email notifications | Implemented, opt-in             | `RESEND_API_KEY`, `EMAIL_FROM`, `QUOTE_NOTIFICATION_EMAIL` | New quotes emailed to the quote desk when configured                 |
| File storage / uploads       | Not implemented                 | None                                                       | Only filenames and display sizes accepted                            |
| AI/chat provider             | Not implemented                 | None                                                       | No OpenAI/Botpress/Intercom/Tawk/Crisp integration                   |
| MCP                          | Not implemented                 | None                                                       | No MCP config or dependency                                          |
| Redis/shared rate limit      | Not implemented                 | None                                                       | Rate limits are in-memory and process-local                          |
| Vercel deployment            | Documented                      | Platform settings                                          | Build via `npm run build`                                            |
| Render deployment            | Historical/production reference | Platform env vars                                          | Start via `npm run db:migrate && npm start`                          |

## 2. PostgreSQL

### Source files

- `lib/db/db.ts`
- `lib/db/quote-store.ts`
- `lib/db/contact-store.ts`
- `lib/db/career-store.ts`
- `lib/db/admin-store.ts`
- `db/schema.sql`
- `db/migrations/0001_init.sql`
- `db/migrations/0002_admin.sql`
- `scripts/db-create.mjs`
- `scripts/migrate.mjs`

### Behavior

- Shared `pg.Pool`: `max: 10`, `idleTimeoutMillis: 30_000`.
- Quote store has a duplicated pool, so the process can open up to about 20 connections under load.
- No explicit SSL, connection timeout, or statement timeout in code.
- Without `DATABASE_URL`, public POST endpoints return `503 SERVER_ERROR`.
- No fake/in-memory persistence is used.

### Used by

- Quote requests
- Contact messages
- Career applications
- Admin accounts
- Admin sessions
- Migration state

See `DATABASE.md`.

## 3. Google Analytics 4

### Source files

- `components/analytics/GoogleAnalytics.tsx`
- `next.config.ts`
- `app/(site)/layout.tsx`

### Behavior

- Returns `null` unless `NEXT_PUBLIC_GA_ID` is set.
- Loads `https://www.googletagmanager.com/gtag/js?id=<ID>` with `strategy="afterInteractive"`.
- Initializes `window.dataLayer` and calls `gtag("config", "<ID>")`.
- CSP adds Google origins only when `NEXT_PUBLIC_GA_ID` is configured.

### Setup

Add to `.env.local`:

```env
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

Then rebuild/restart. This variable is implemented but missing from `.env.example`.

## 4. Fonts

### Source

- `app/layout.tsx`
- `tailwind.config.ts`

`Fraunces` and `Inter` are loaded with `next/font/google` and exposed as CSS variables. Production CSP comments describe fonts as self-hosted through `next/font`, but fresh builds may still need network access to Google Fonts unless cached by the build environment.

## 5. Chat widget

### Source

- `components/chat/ChatBot.tsx`
- `data/services.ts`
- `lib/design/site.ts`

### Behavior

- Client component with deterministic keyword rules.
- No model, external service, or network calls.
- Answers come from approved site copy and link to real routes.
- Simulated typing delay: 480 ms.
- Escape closes the panel.
- Suggested prompts call the same local send handler.

Known issue: one rule links to `/foreign-accounting`; the canonical route is `/services/foreign-accounting`.

## 6. Email notifications

### Source

- `lib/notifications/quote-notify.ts`
- `app/api/quote/route.ts`
- `app/api/admin/quotes/route.ts`
- `.env.example`

### Actual behavior

Both `notifyNewQuote()` and `notifyQuoteStatusChange()` are config-gated:

- Without `RESEND_API_KEY`, they log a skip and send nothing:

  ```text
  [quote.notify] notification skipped - no email provider configured (reference=...)
  [quote.status.notify] notification skipped - no email provider configured (reference=...)
  ```

- With `RESEND_API_KEY`, they POST to Resend through `fetch` against the REST API.

| Event                 | Recipient  | `reply_to` | Trigger                         |
| --------------------- | ---------- | ---------- | ------------------------------- |
| New quote stored      | Quote desk | Submitter  | `POST /api/quote` succeeds      |
| Quote accepted        | Submitter  | Quote desk | Status changes into `IN_REVIEW` |
| Quote rejected/closed | Submitter  | Quote desk | Status changes into `CANCELLED` |

- Quote desk recipient: `QUOTE_NOTIFICATION_EMAIL`, defaulting to `databasefreelancers01@gmail.com`.
- Sender: `EMAIL_FROM`, defaulting to `FreelancersBix <onboarding@resend.dev>` for testing. Use a verified domain in production.
- No email is sent when the status is unchanged or changes to another status.
- Delivery failure is logged only; it never fails the public quote request or the admin PATCH because the database write has already succeeded.

No Resend npm package is installed; the integration uses `fetch` against the Resend REST API.

## 7. File uploads

Quote wizard and career form collect file names and display sizes only.

- No `FormData` upload path.
- No object storage integration.
- `public/uploads/` is gitignored and absent.
- Career submissions store `resumeFilename`; bytes are not sent.

Do not claim uploaded files are stored until a storage integration exists.

## 8. SEO integrations

### Source

- `app/layout.tsx`
- `app/robots.ts`
- `app/sitemap.ts`
- `components/seo/StructuredData.tsx`
- `components/seo/BreadcrumbJsonLd.tsx`
- `lib/design/seo.ts`
- `lib/design/site.ts`
- `app/(site)/faq/page.tsx`

### Behavior

- Root metadata uses `SITE.url`.
- `robots.ts` allows `/`, disallows `/admin` and `/api`, and points to `sitemap.xml`.
- `sitemap.ts` filters `NOINDEX_ROUTES`.
- JSON-LD: Organization, WebSite, BreadcrumbList, FAQPage.
- Default OG image: `/images/og-default.png`.
- Google verification file: `/googlebe8a921b82a1a412.html`.

## 9. Deployment integrations

### Vercel

Documented in `docs/vercel-deployment.md`:

- Framework: Next.js auto-detected.
- Install: `npm install`.
- Build: `npm run build`.
- Output: `.next`.
- No `vercel.json` required.
- Public pages do not need DB/email/env vars.

### Render

- Current service: `northbridge-research`
- Production URL: `https://northbridge-research.onrender.com`
- Legacy URL: `https://freelancersbix.onrender.com` permanently redirects to the production URL.
- Build: `npm ci && npm run build`
- Start: `npm run db:migrate && npm start`
- Environment variables: `DATABASE_URL`, `NODE_VERSION`, `NEXT_PUBLIC_SITE_URL`
- Health check: `/`

Existing custom domains were not moved to the new service. `DEPLOYMENT_REPORT_2026-10-08.md` is historical; use `API.md` for current API contracts.

## 10. MCP

No MCP connection exists. See `MCP_CONNECTION.md` for current status and optional future patterns.

## 11. Integration change checklist

When adding or modifying an integration:

1. Classify it as build-time, server runtime, client runtime, or agent tooling.
2. Add env vars to `.env.example` where appropriate.
3. Keep server secrets out of `NEXT_PUBLIC_*` variables.
4. Update CSP in `next.config.ts` only for required client origins.
5. Define failure/degradation behavior.
6. Update `INTEGRATIONS.md`, `SETUP.md`, and `PROJECT_IMPLEMENTATION.md`.
7. Run format, lint, build, and manual smoke tests.
