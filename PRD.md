# FreelancersBix — Product Requirements Document (PRD)

Last updated: 2026-11-30

## 1. Product summary

FreelancersBix is a public corporate website for a professional services brand offering research, business, accounting, data, content, and digital support. The site combines a content-led marketing presence with lead capture, career applications, and a private admin area for reviewing submissions.

The implementation is a Next.js App Router application. Next.js route handlers under `app/api/**` are the backend; there is no separate Express, FastAPI, or standalone server.

## 2. Target users

| User               | Needs                                                                        | Primary routes                                                 |
| ------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Prospective client | Understand services, evaluate credibility, request a quote or send a message | `/`, `/services`, `/services/*`, `/about`, `/contact`          |
| Job candidate      | Understand the firm, areas of work, and submit an application                | `/careers`                                                     |
| Returning visitor  | Find answers, company policies, and trust information                        | `/faq`, `/security`, `/privacy-policy`, `/terms-of-service`    |
| Administrator      | Review and update quote requests, contacts, and career applications          | `/admin`, `/admin/quotes`, `/admin/contacts`, `/admin/careers` |

## 3. Product goals

1. Present a consistent, credible corporate brand derived from the approved Stitch design exports.
2. Explain seven service lines clearly and route users to detailed service pages.
3. Capture qualified quote requests with structured, server-validated data.
4. Capture general contact messages and career applications.
5. Persist submissions in PostgreSQL and expose them through an authenticated admin console.
6. Provide SEO-ready metadata, canonical URLs, sitemap, robots rules, and structured data.
7. Keep the public site renderable without environment variables, while making write features require configured storage.

## 4. Scope

### Implemented

- Public marketing pages: home, about, services, seven service detail pages, careers, FAQ, contact, insights, case studies, security, privacy, and terms.
- Multi-step quote wizard with validation, honeypot, tracker ID, and database persistence.
- General contact form and career application form.
- Rule-based client-side chat widget using approved site copy and real internal links.
- PostgreSQL storage for quotes, contacts, career applications, admins, and sessions.
- Admin login, session handling, dashboard, list/detail views, status updates, and a dedicated “Accept for next steps” action on quote details.
- Config-gated Resend email notifications: new quotes to the direct quote desk, and accepted/rejected status changes to the original submitter.
- Security headers, CSP, rate limiting, password hashing, and HTTP-only session cookies.
- Google Analytics 4 integration gated by `NEXT_PUBLIC_GA_ID`.
- Robots, sitemap, Open Graph, Twitter card, Organization, WebSite, breadcrumb, and FAQ structured data.

### Deferred or not implemented

- Email delivery until `RESEND_API_KEY` and a verified `EMAIL_FROM` are configured; without them, notifications only log a skip.
- File uploads: only file names and display sizes are accepted, not file bytes.
- Insights, case studies, security, privacy, and terms pages currently use `RoutePlaceholder`.
- Automated tests: no test runner is configured.
- MCP server or MCP client configuration: none exists in first-party code.
- Pagination, filtering, and search in admin lists.
- Role-based authorization: roles are stored and returned but not enforced.
- Published audit log: status changes and login events log to stdout only.

## 5. Core user journeys

### Quote request

1. Visitor opens `/contact`.
2. Visitor completes the six-step wizard: Service, Requirement, Details, Files, Contact, Review.
3. Client validates UX-level requirements and posts JSON to `POST /api/quote`.
4. Server applies rate limits, honeypot check, Zod validation, and database write.
5. Server returns `{ "success": true, "trackerId": "FBX-XXXXXX" }`.
6. The tracker ID is displayed to the visitor; the record appears in `/admin/quotes`.

### Contact message

1. Visitor opens `/contact`.
2. Visitor submits name, email, optional phone, subject, message, and consent.
3. `POST /api/contact` validates and stores the message.
4. Admin can review the record in `/admin/contacts` and update its status.

### Career application

1. Candidate opens `/careers`.
2. Candidate submits profile, discipline, experience, summary, portfolio, and resume filename.
3. `POST /api/careers` validates and stores the application.
4. Admin can review it in `/admin/careers`.

### Admin review

1. Admin opens `/admin/login`.
2. Credentials are checked against the `admins` table with scrypt password verification.
3. A 7-day HTTP-only session cookie is set.
4. Admin reviews dashboards and detail pages and changes status via PATCH endpoints.
5. Logout clears the cookie and invalidates the server-side session.

## 6. Functional requirements

| ID    | Requirement                                                                         | Source of truth                                              |
| ----- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| FR-01 | Public pages must render without database or email credentials                      | `app/(site)/**`, `app/layout.tsx`                            |
| FR-02 | Seven service detail routes must exist and be reachable from nav and service matrix | `data/services.ts`, `data/navigation.ts`                     |
| FR-03 | Quote submissions must be validated server-side with the canonical Zod schema       | `lib/validation/quote.ts`                                    |
| FR-04 | Submissions must be stored in PostgreSQL when `DATABASE_URL` is configured          | `lib/db/**`, `db/schema.sql`                                 |
| FR-05 | Missing database configuration must fail explicitly with `503 SERVER_ERROR`         | `app/api/**/route.ts`                                        |
| FR-06 | Admin pages and admin APIs must require a valid server-side session                 | `lib/auth/**`, `app/admin/(secure)/layout.tsx`               |
| FR-07 | Admin users must be able to review and update submission status                     | `app/admin/(secure)/**`, `components/admin/StatusSelect.tsx` |
| FR-08 | Public routes must be discoverable via sitemap except explicitly noindexed routes   | `app/sitemap.ts`, `lib/design/site.ts`                       |
| FR-09 | Admin and API paths must be disallowed in robots                                    | `app/robots.ts`                                              |
| FR-10 | The chat widget must answer only from approved copy and real internal routes        | `components/chat/ChatBot.tsx`                                |

## 7. Non-functional requirements

- **Framework:** Next.js 15.5.27, React 19.2.0, TypeScript 5.9.3.
- **Styling:** Tailwind CSS 3.4.19 with a shared design-token system.
- **Validation:** Zod 4.6.5 on the server.
- **Database client:** `pg` with PostgreSQL pool(s).
- **Request cap:** 256 KiB maximum JSON body on public POST endpoints.
- **Rate limits:** 10/hour per IP and 5/hour per email for public forms; 10/15 minutes for admin login.
- **Session storage:** SHA-256 token hash in PostgreSQL; raw token only in an HTTP-only cookie.
- **Password hashing:** Node `scrypt`, `N=16384`, `r=8`, `p=1`, `keylen=64`.
- **Headers:** CSP, `nosniff`, `DENY` framing, referrer policy, permissions policy, and production HSTS.
- **Accessibility:** skip link, labelled controls, semantic landmarks, reduced-motion support.
- **Local development:** `http://localhost:3002` because 3000 and 3001 are already occupied on this machine.

## 8. Route inventory

### Public

`/`, `/about`, `/services`, `/services/academic-and-research`, `/services/business-and-consulting`, `/services/foreign-accounting`, `/services/business-and-startup`, `/services/content-and-writing`, `/services/data-and-research`, `/services/digital-support`, `/careers`, `/insights`, `/case-studies`, `/faq`, `/contact`, `/privacy-policy`, `/terms-of-service`, `/security`.

### Admin

`/admin/login`, `/admin`, `/admin/quotes`, `/admin/quotes/[id]`, `/admin/contacts`, `/admin/contacts/[id]`, `/admin/careers`, `/admin/careers/[id]`.

### API

`/api/quote`, `/api/contact`, `/api/careers`, `/api/admin/login`, `/api/admin/logout`, `/api/admin/me`, `/api/admin/quotes`, `/api/admin/contacts`, `/api/admin/careers`.

## 9. Data requirements

- Quote requests need a public tracker reference (`FBX-` + six digits), status, contact details, structured project details, and file metadata.
- Contacts and career applications need UUID IDs, status, contact details, submitted content, and timestamps.
- Admin accounts need email, display name, role, and scrypt password hash.
- Sessions need a token hash, admin ID, creation time, last-seen time, and stored expiry.
- Migration state is tracked by filename in `schema_migrations`.

See `DATABASE.md` for schema details.

## 10. Content principles

- Approved site copy takes precedence over invented marketing language.
- Service labels and descriptions come from `data/services.ts` and the Stitch exports.
- The chat widget must not claim capabilities that are not implemented.
- Legal/security/insights/case-study placeholders should be replaced only with approved copy.
- Canonical origin comes from `NEXT_PUBLIC_SITE_URL`; the code fallback is `https://www.freelancersbix.com`.

## 11. Success measures

Recommended validation metrics:

- Public pages load with HTTP 200 and no console errors.
- Quote/contact/career submissions persist and appear in admin.
- No public POST endpoint accepts an empty honeypot bypass or invalid enum values.
- Unauthenticated admin API requests return `401`; unauthenticated `/admin/*` pages redirect to login.
- Sitemap excludes noindex routes and admin/API paths.
- Mobile navigation, forms, and chat remain usable at common breakpoints.
- Lint, format check, and production build pass before release.

## 12. Dependencies and assumptions

- Public rendering does not require PostgreSQL, but lead capture does.
- Deployment must run `npm run db:migrate` before serving write features.
- At least one admin must be created with `npm run admin:create`.
- Email delivery requires `RESEND_API_KEY` and a verified `EMAIL_FROM`; without them, notifications only log a skip.
- `proxy.ts` exists but is not active as Next.js middleware; effective authorization happens in route handlers and admin layouts.

## 13. Related documents

- `DESIGN.md`
- `ARCHITECTURE.md`
- `API.md`
- `DATABASE.md`
- `AUTHENTICATION_SECURITY.md`
- `PROJECT_IMPLEMENTATION.md`
- `SETUP.md`
- `FEATURE_DEVELOPMENT.md`
- `INTEGRATIONS.md`
- `TESTING_QA.md`
- `DEBUGGING.md`
- `MCP_CONNECTION.md`
- `AGENTS.md`
- `Readme.md`
