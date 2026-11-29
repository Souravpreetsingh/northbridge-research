# FreelancersBix — Architecture

Last updated: 2026-11-30

## 1. Overview

FreelancersBix is a single Next.js App Router application written in TypeScript. It serves public marketing pages, public JSON form endpoints, and an authenticated admin console from one deployment.

```mermaid
flowchart TD
  Browser[Browser] --> Next[Next.js App Router]
  Next --> SiteRoute[app/(site)/** public pages]
  Next --> AdminRoute[app/admin/** admin pages]
  Next --> ApiRoute[app/api/** route handlers]
  ApiRoute --> Validation[lib/validation Zod schemas]
  ApiRoute --> Security[lib/security rate limit]
  ApiRoute --> Db[lib/db stores]
  AdminRoute --> Auth[lib/auth session helpers]
  ApiRoute --> Auth
  Db --> Postgres[(PostgreSQL)]
  Next --> Seo[robots.ts / sitemap.ts / JSON-LD]
  Next --> Cdn[public/images + public/icons]
```

There is no standalone backend service. The backend is the set of Next.js route handlers under `app/api/**`.

## 2. Technology stack

| Layer              | Technology                                           |
| ------------------ | ---------------------------------------------------- |
| Framework          | Next.js 15.5.27, App Router                          |
| UI                 | React 19.2.0                                         |
| Language           | TypeScript 5.9.3, strict mode                        |
| Styling            | Tailwind CSS 3.4.19, PostCSS, Autoprefixer           |
| Validation         | Zod 4.6.5                                            |
| Database client    | `pg` 8.x                                             |
| Linting            | ESLint 9.39.5, `eslint-config-next`, Prettier config |
| Hosting references | Vercel and Render deployment docs                    |
| Local port         | 3002 on this machine                                 |

Key config files:

- `next.config.ts` — security headers, CSP, `devIndicators: false`, `outputFileTracingRoot`.
- `tsconfig.json` — strict TS, `@/*` alias, `noEmit`.
- `tailwind.config.ts` — design tokens.
- `postcss.config.mjs` — Tailwind and Autoprefixer.
- `eslint.config.mjs` — Next.js + TypeScript + Prettier compatibility.
- `.prettierrc.json` — formatting rules.

## 3. Route groups

### Public site: `app/(site)/**`

The route group keeps public URLs clean while sharing `app/(site)/layout.tsx`. That layout provides header, footer, page transition, chat, analytics, and site-wide structured data.

Public routes:

- Root: `/`
- Company: `/about`
- Services: `/services` and seven `/services/*` detail routes
- Lead capture: `/contact`
- Careers: `/careers`
- Informational: `/faq`, `/insights`, `/case-studies`, `/security`, `/privacy-policy`, `/terms-of-service`

The five informational placeholder routes are noindexed and excluded from the sitemap.

### Admin: `app/admin/**`

- `app/admin/layout.tsx` is a pass-through wrapper.
- `app/admin/login/page.tsx` renders the login form and redirects already-authenticated admins to `/admin`.
- `app/admin/(secure)/layout.tsx` validates the session server-side and redirects unauthenticated users.
- Secure pages read directly from database stores and render dashboard/list/detail views.

### API: `app/api/**`

Public endpoints:

- `POST /api/quote`
- `POST /api/contact`
- `POST /api/careers`

Admin endpoints:

- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/me`
- `GET|PATCH /api/admin/quotes`
- `GET|PATCH /api/admin/contacts`
- `GET|PATCH /api/admin/careers`

Every route handler uses the Node.js runtime and `dynamic = "force-dynamic"`.

## 4. Request lifecycle

### Public form POST

1. Route handler prunes stale in-memory rate-limit buckets at most once every five minutes.
2. Client IP is derived from `x-forwarded-for`, then `x-real-ip`, then `"unknown"`.
3. IP rate limit is checked.
4. JSON body is read with a 256 KiB cap.
5. Honeypot field `website` is checked.
6. Email rate limit is checked where applicable.
7. Zod schema validates the payload.
8. Handler checks that `DATABASE_URL` exists.
9. Store inserts into PostgreSQL.
10. Optional notification hook runs; currently it only logs a skip message.
11. Structured JSON response is returned.

```mermaid
sequenceDiagram
  Client->>API: POST JSON
  API->>API: IP rate limit
  API->>API: Body size + honeypot
  API->>API: Email rate limit
  API->>API: Zod validation
  API->>DB: Insert record
  DB-->>API: Row / tracker ID
  API-->>Client: { success: true, ... }
```

### Admin API request

1. `authorizeRequest()` reads `fbx_admin_session`.
2. Missing/invalid token returns `401 UNAUTHORIZED`.
3. PATCH routes also check same-origin headers and can return `403 FORBIDDEN`.
4. Store reads or updates PostgreSQL.
5. Structured JSON response is returned.

### Admin page request

1. Secure layout reads the cookie.
2. `getAdminByToken()` hashes the token and looks it up in `sessions`/`admins`.
3. Invalid session redirects to `/admin/login`.
4. Valid session renders the page with server-fetched data.

## 5. Layer responsibilities

| Directory              | Responsibility                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `app/**`               | Routes, layouts, metadata, route handlers                                           |
| `components/**`        | UI components divided by concern: layout, sections, admin, chat, SEO, motion, icons |
| `data/**`              | Static content/config for navigation, services, and careers                         |
| `lib/design/**`        | Site constants, SEO helpers, icon paths, formatting                                 |
| `lib/validation/**`    | Zod schemas — server validation source of truth                                     |
| `lib/db/**`            | PostgreSQL pools and data stores                                                    |
| `lib/auth/**`          | Password hashing, sessions, API authorization                                       |
| `lib/security/**`      | Rate limiting                                                                       |
| `lib/notifications/**` | Notification stub                                                                   |
| `db/schema.sql`        | Canonical SQL schema documentation                                                  |
| `db/migrations/**`     | Applied migrations                                                                  |
| `scripts/**`           | DB create, migrate, status, admin creation                                          |
| `public/**`            | Static images, icons, site verification file                                        |
| `docs/**`              | Deployment notes                                                                    |

## 6. Persistence model

Tables:

- `quote_requests`
- `contacts`
- `career_applications`
- `admins`
- `sessions`
- `schema_migrations`

Stores:

- `lib/db/quote-store.ts` — inserts quote requests, generates tracker references, lists/updates quotes.
- `lib/db/contact-store.ts` — inserts/lists/updates contacts.
- `lib/db/career-store.ts` — inserts/lists/updates career applications.
- `lib/db/admin-store.ts` — admin lookup and session operations.
- `lib/db/db.ts` — shared `pg.Pool`.

The quote store uses a duplicated pool, so under load the app can open up to roughly 20 connections: 10 shared + 10 quote.

See `DATABASE.md` for columns, indexes, and migration behavior.

## 7. Authentication and security model

- Passwords are hashed with Node `scrypt` and verified with `timingSafeEqual`.
- Session tokens are 32 random bytes encoded as base64url.
- Only `SHA-256(token)` is stored in the database.
- Cookie: `fbx_admin_session`, HTTP-only, SameSite `lax`, path `/`, 7 days, Secure in production.
- Effective expiry is based on `last_seen_at + 7 days`; `expires_at` is written but not consulted.
- Public form rate limits are in-memory and process-local.
- Admin PATCH endpoints perform same-origin checks.
- `proxy.ts` contains matcher logic but is not active as Next.js middleware; the generated middleware manifest is empty.

See `AUTHENTICATION_SECURITY.md` for details and gaps.

## 8. SEO architecture

- `app/layout.tsx` defines root metadata.
- `lib/design/site.ts` defines `SITE`, `allRoutes`, `NOINDEX_ROUTES`.
- `lib/design/seo.ts` provides `pageMetadata()`.
- `app/robots.ts` disallows `/admin` and `/api`.
- `app/sitemap.ts` filters noindex routes.
- JSON-LD is emitted for Organization, WebSite, breadcrumbs, and FAQ.

## 9. External integrations

| Integration                | Status                                            |
| -------------------------- | ------------------------------------------------- |
| PostgreSQL                 | Implemented; required for write/admin features    |
| Google Analytics 4         | Implemented; active only with `NEXT_PUBLIC_GA_ID` |
| Resend / email             | Implemented, opt-in via `RESEND_API_KEY`          |
| Chat/AI provider           | None; rule-based local widget                     |
| File storage               | None; only filenames/sizes                        |
| MCP                        | None configured                                   |
| Google Search verification | Static HTML file in `public/`                     |

See `INTEGRATIONS.md`.

## 10. Deployment model

Public pages can build and render without environment variables. Write features require `DATABASE_URL` and migrations.

Documented Vercel setup:

- Install: `npm install`
- Build: `npm run build`
- Output: `.next`
- No `vercel.json` required.

Historical Render setup:

- Build: `npm ci && npm run build`
- Start: `npm run db:migrate && npm start`
- Env: `DATABASE_URL`, `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://freelancersbix.com`
- Health check: `/`

See `docs/vercel-deployment.md` and `DEPLOYMENT_REPORT_2026-10-08.md`.

## 11. Architectural constraints and risks

- Rate limits are not shared across processes or regions.
- Rate limits trust proxy headers.
- Admin roles are returned but not enforced.
- No pagination/filtering on admin lists.
- No automated test suite.
- Migration checksums are stored but not compared when re-running applied migrations.
- `db/schema.sql` and `db/migrations/**` must be kept in sync manually.
- `NEXT_PUBLIC_GA_ID` is implemented but missing from `.env.example`.
- Fresh builds may need Google Fonts network access despite self-hosting through `next/font`.
- `next.config.ts` pins `outputFileTracingRoot` because a stray parent `package-lock.json` affected workspace detection locally.
