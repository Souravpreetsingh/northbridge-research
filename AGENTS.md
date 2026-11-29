# AGENTS.md — Working Rules for FreelancersBix

Last updated: 2026-11-30

This file gives AI agents and new contributors the conventions needed to make safe, consistent changes to this repository.

## 1. What this project is

- A Next.js 15 App Router corporate website written in TypeScript.
- `app/api/**` route handlers are the backend. There is no standalone backend app.
- Public pages are content-heavy compositions of components in `components/sections/**`.
- PostgreSQL is required only for form persistence and admin features.
- Local development on this machine uses `http://localhost:3002`.

## 2. Read before changing code

Use these documents as source-of-truth references:

- `PRD.md` — product scope and requirements.
- `DESIGN.md` — visual system and component conventions.
- `ARCHITECTURE.md` — layers and request flow.
- `API.md` — endpoint contracts and error shapes.
- `DATABASE.md` — schema and migrations.
- `AUTHENTICATION_SECURITY.md` — auth and security behavior.
- `FEATURE_DEVELOPMENT.md` — workflow for adding features.
- `TESTING_QA.md` — verification expectations.
- `DEBUGGING.md` — known failure modes.

## 3. Repository conventions

### Routing

- Put public pages under `app/(site)/**`.
- Put admin pages under `app/admin/**`.
- Put backend endpoints under `app/api/**/route.ts`.
- Keep route files as thin composition/controller layers.
- Export `runtime = "nodejs"` and `dynamic = "force-dynamic"` for API and admin data routes.

### Components

- Shared layout: `components/layout/**`.
- Page sections: `components/sections/**`, grouped by page or service.
- Admin UI: `components/admin/**`.
- Brand geometry: `components/brand/**`.
- SEO: `components/seo/**`.
- Motion: `components/motion/**`.
- Inline icons: use `components/icons/MaterialIcon.tsx` and `lib/design/icons.ts`.

### Data and content

- Service definitions live in `data/services.ts`.
- Navigation lives in `data/navigation.ts`.
- Career option labels live in `data/careers.ts`.
- Site constants and route lists live in `lib/design/site.ts`.
- Do not hardcode canonical URLs in components; use `SITE.url` or `pageMetadata()`.
- Prefer approved copy from Stitch exports and existing data files over invented copy.

### Validation and storage

- Server-side schemas live in `lib/validation/**` and are the validation source of truth.
- Client-side validation improves UX but must not replace server validation.
- Database access goes through `lib/db/**` stores, not ad hoc SQL in route handlers.
- Schema changes require both `db/schema.sql` and a new migration in `db/migrations/**`.

### Authentication

- Use helpers in `lib/auth/**`.
- Never log raw session tokens or passwords.
- Store only hashed session tokens.
- Preserve HTTP-only, SameSite, and production Secure cookie settings.
- Do not assume `proxy.ts` is running; it is currently inert.

## 4. Commands

```bash
npm install
npm run dev -- --hostname 0.0.0.0 --port 3002
npm run build
npm run lint
npm run format:check
npm run db:create
npm run db:migrate
npm run db:status
npm run admin:create -- --email admin@example.com --password '<12+ chars>' --name 'Site Admin' --role admin
```

Use `npm run format` to apply formatting. Do not hand-edit generated files in `.next/**`.

## 5. Safe change workflow

1. Identify the source of truth for the behavior being changed.
2. Make the smallest coherent change.
3. Preserve existing naming and layout patterns.
4. Update relevant docs when behavior or contracts change.
5. Run `npm run format:check`, `npm run lint`, and `npm run build`.
6. Smoke test affected routes and forms manually because no automated suite exists.
7. For database changes, run `npm run db:status` and verify migrations locally.
8. For auth changes, verify authenticated and unauthenticated paths.

## 6. Do not

- Do not add a second backend framework unless the architecture is explicitly changed.
- Do not accept file bytes from forms; current contracts store metadata only.
- Do not weaken validation, honeypot, rate limiting, CSP, or session cookie settings without review.
- Do not commit `.env`, `.env.local`, credentials, or database URLs.
- Do not edit applied migrations in place; add a new migration instead.
- Do not treat `DEPLOYMENT_REPORT_2026-10-08.md` as an exact current API contract; it contains at least one stale quote response detail.
- Email notifications are config-gated through Resend; do not claim delivery works before `RESEND_API_KEY` and `EMAIL_FROM` are configured. File uploads, AI chat, and MCP are not implemented.
- Do not assume admin roles enforce authorization; they currently do not.
- Do not expose admin or API paths in sitemap/robots; current robots disallows them.

## 7. Known traps

- `DATABASE_URL` unset makes public POST endpoints return `503 SERVER_ERROR`.
- `RESEND_API_KEY` unset means quote notifications are skipped; `EMAIL_FROM` should be a verified Resend sender in production.
- `proxy.ts` has a matcher but no active middleware manifest.
- `sessions.expires_at` is stored but effective expiry uses `last_seen_at + 7 days`.
- Rate limits are process-local and trust `x-forwarded-for`/`x-real-ip`.
- Admin lists have no pagination or filtering.
- Five public routes are intentional placeholders and are noindexed.
- The local port is 3002; `package.json` does not encode it.

## 8. Definition of done

A change is done when:

- The implementation follows the documented layer boundaries.
- Formatting, lint, and build pass.
- Affected public/admin/API routes are manually smoke tested.
- Docs are updated if the API, schema, auth behavior, design system, or setup changes.
- No secrets or generated build artifacts are added.
