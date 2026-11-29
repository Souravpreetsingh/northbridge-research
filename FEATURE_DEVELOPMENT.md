# Feature Development Guide

Last updated: 2026-11-30

This guide explains how to add or change features in the FreelancersBix codebase without breaking its routing, validation, persistence, admin, SEO, or documentation conventions.

## 1. Start with the source of truth

Before writing code, identify which document and directory own the behavior:

| Change type            | Source of truth                                                   |
| ---------------------- | ----------------------------------------------------------------- |
| Product scope          | `PRD.md`                                                          |
| Visual/layout behavior | `DESIGN.md`, `design/stitch_freelancersbix_corporate_homepage/**` |
| System boundaries      | `ARCHITECTURE.md`                                                 |
| API contract           | `API.md`, `app/api/**`, `lib/validation/**`                       |
| Schema                 | `DATABASE.md`, `db/schema.sql`, `db/migrations/**`                |
| Admin access           | `AUTHENTICATION_SECURITY.md`, `lib/auth/**`                       |
| QA                     | `TESTING_QA.md`                                                   |
| Debugging              | `DEBUGGING.md`                                                    |

If docs and code disagree, treat code plus canonical schemas as runtime truth, then update docs.

## 2. Adding a public page

1. Create the route file under `app/(site)/<route>/page.tsx`.
2. Add a metadata export using `pageMetadata()` from `lib/design/seo.ts`.
3. Add the route to `lib/design/site.ts` if it should appear in sitemap/navigation.
4. Add it to `NOINDEX_ROUTES` if it should be hidden from search engines.
5. Build sections under `components/sections/**`; do not place large page bodies in the route file.
6. Reuse shared primitives: `SectionHeading`, `Reveal`, `CTASection`, `ServiceBreadcrumb`, `HeroBackdrop`.
7. Add navigation links in `data/navigation.ts` only when the route is ready for public discovery.
8. Smoke test desktop, mobile, metadata, canonical URL, and noindex behavior.

Example page skeleton:

```tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/design/seo";
import { ExampleHero } from "@/components/sections/example/ExampleHero";

export const metadata: Metadata = pageMetadata("/example", "Example Page");

export default function ExamplePage() {
  return <ExampleHero />;
}
```

## 3. Adding a service detail page

1. Add the service definition to `data/services.ts` with a stable slug.
2. Create `app/(site)/services/<slug>/page.tsx`.
3. Create a matching section folder under `components/sections/<group>/**`.
4. Add breadcrumb using `ServiceBreadcrumb` unless there is a documented reason not to.
5. Add FAQ data and JSON-LD where appropriate.
6. Verify all seven service links in header dropdown, services matrix, footer, and sitemap.
7. If the quote wizard should offer the service, add the exact label to `QUOTE_SERVICES` in `lib/validation/quote.ts` and to the wizard options.

## 4. Adding an API endpoint

1. Create `app/api/<name>/route.ts`.
2. Export `runtime = "nodejs"` and `dynamic = "force-dynamic"`.
3. Use the shared error shape from `API.md`.
4. Apply body size checks and honeypot handling for public POST endpoints.
5. Put validation in `lib/validation/**` with Zod; do not validate only on the client.
6. Use `lib/db/**` stores for persistence, not inline SQL in the route.
7. For admin routes, call `authorizeRequest()` and preserve same-origin checks for PATCH.
8. Apply rate limits via `lib/security/rate-limit.ts` where appropriate.
9. Update `API.md` with method, request body, success response, error responses, auth, and rate limits.
10. Manually test success, validation failure, oversized body, honeypot, method-not-allowed, auth failure, and rate limit.

## 5. Adding or changing validation

- Server schemas are in `lib/validation/**`.
- Keep client defaults in the wizard aligned with server enums.
- Use `optionalText()` for optional free-text fields that clients may send as empty strings.
- Do not loosen consent, email, length, or file metadata caps without product/security review.
- If an enum changes, update all of:
  - validation schema
  - client component options
  - `API.md`
  - any sample payloads
  - QA checklist

Current quote enums include exact values such as `2–4 Weeks`, `$2,000 – $5,000`, `Multi-Milestone Project`, and `Call / Zoom`. Use the enums, not approximations.

## 6. Changing the database

1. Update `db/schema.sql` to describe the intended schema.
2. Add a new file in `db/migrations/**` with the next numeric prefix, e.g. `0003_add_feature.sql`.
3. Do not edit an already-applied migration in place; checksums are stored and filenames drive idempotency.
4. Add or update store functions under `lib/db/**`.
5. Keep route handlers free of raw SQL.
6. Run:

```bash
npm run db:status
npm run db:migrate
npm run db:status
```

7. Verify both fresh-database migration and upgrade-from-current scenarios if possible.
8. Update `DATABASE.md`.

## 7. Adding an admin feature

1. Define or reuse a Zod schema in `lib/validation/admin.ts`.
2. Add the API endpoint under `app/api/admin/**` with `authorizeRequest()`.
3. Add store functions under `lib/db/**`.
4. Create the page under `app/admin/(secure)/**`.
5. Use `AdminShell`, `SideNav`, `StatusBadge`, and `StatusSelect` where they fit.
6. Set `dynamic = "force-dynamic"`, `runtime = "nodejs"`, and `robots: { index: false, follow: false }`.
7. Add the nav item in `components/admin/SideNav.tsx`.
8. Verify unauthenticated page redirects and unauthenticated API requests return `401`.
9. Update `API.md` and `AUTHENTICATION_SECURITY.md` if auth behavior changes.

## 8. Adding an integration

1. Decide whether it is build-time, server runtime, client runtime, or agent tooling.
2. Add environment variables to `.env.example` if needed; note that `NEXT_PUBLIC_*` values are exposed to the browser.
3. For client scripts, update CSP in `next.config.ts` only for required origins.
4. Keep secrets server-side; never put API keys in `NEXT_PUBLIC_*` variables.
5. Record status in `INTEGRATIONS.md`: implemented, optional, stub, or not implemented.
6. Document failure behavior: fail closed, log, or degrade gracefully.
7. Update setup and deployment docs if configuration is required.

## 9. Design and component conventions

- Use Tailwind tokens from `tailwind.config.ts` rather than arbitrary hex values.
- Use `MaterialIcon` for icons; keep `aria-hidden="true"` for decorative icons.
- Use `pageMetadata()` for metadata and canonical URLs.
- Use `Reveal` for scroll entrance animation and respect reduced motion.
- Add ARIA state to menus, accordions, dialogs, and form submission states.
- Keep server/no-JS content visible; reveal effects should enhance, not block, content.
- Maintain the deep green/cream/charcoal public design; admin UI stays data-dense and neutral.

## 10. Verification checklist

Before calling a feature done:

```bash
npm run format:check
npm run lint
npm run build
```

Then manually check:

- Affected public routes at desktop and mobile widths.
- Metadata, canonical URL, sitemap inclusion/exclusion, and robots behavior.
- Success and failure paths for forms/APIs.
- Database persistence and admin visibility.
- Auth and unauth paths for admin features.
- CSP console errors and reduced-motion behavior.
- No secrets or generated `.next/**` files added.

Use `TESTING_QA.md` as the full checklist.

## 11. Documentation updates required

Update the relevant docs whenever behavior changes:

| Change                    | Docs to update                                     |
| ------------------------- | -------------------------------------------------- |
| New route or scope change | `PRD.md`, `Readme.md`, `PROJECT_IMPLEMENTATION.md` |
| Visual/component change   | `DESIGN.md`                                        |
| New layer or flow         | `ARCHITECTURE.md`                                  |
| API contract change       | `API.md`, `Readme.md` if base URL/env changes      |
| Schema change             | `DATABASE.md`, `SETUP.md` if setup steps change    |
| Auth/security change      | `AUTHENTICATION_SECURITY.md`, `AGENTS.md`          |
| Integration change        | `INTEGRATIONS.md`, `SETUP.md`                      |
| New failure mode          | `DEBUGGING.md`                                     |
| New QA requirement        | `TESTING_QA.md`                                    |
