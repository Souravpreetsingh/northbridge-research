# FreelancersBix

Last updated: 2026-11-30

FreelancersBix is a Next.js corporate website for professional research, business, accounting, data, content, and digital support. It includes public marketing pages, lead-capture forms, a PostgreSQL-backed admin console, SEO metadata, and a local rule-based chat widget.

The backend is implemented as Next.js route handlers under `app/api/**`; there is no separate backend server.

## Quick start

```bash
npm install
npm run dev -- --hostname 0.0.0.0 --port 3002
```

Open:

<http://localhost:3002>

Port 3002 is used on this machine because 3000 and 3001 are already occupied by other projects. The `dev` script itself is plain `next dev`, so pass the port explicitly.

Public pages render without environment variables. Quote, contact, career, and admin features require `DATABASE_URL` and migrations.

## Minimum database setup

```bash
cp .env.example .env.local
# Edit .env.local and set DATABASE_URL
npm run db:create
npm run db:migrate
npm run admin:create -- --email admin@example.com --password '<12+ chars>' --name 'Site Admin' --role admin
```

The admin area is at:

<http://localhost:3002/admin>

## Common commands

| Command                | Purpose                        |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Start development server       |
| `npm run build`        | Production build               |
| `npm run start`        | Start production server        |
| `npm run lint`         | Run ESLint                     |
| `npm run format`       | Apply Prettier formatting      |
| `npm run format:check` | Check formatting               |
| `npm run db:create`    | Create the configured database |
| `npm run db:migrate`   | Apply migrations               |
| `npm run db:status`    | Show migration status          |
| `npm run admin:create` | Create an admin user           |

## Environment variables

| Variable                   | Purpose                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     | Canonical origin for metadata, canonical URLs, sitemap, and robots                       |
| `DATABASE_URL`             | PostgreSQL connection string; required for write/admin features                          |
| `RESEND_API_KEY`           | Enables quote notifications; skipped when unset                                          |
| `QUOTE_NOTIFICATION_EMAIL` | Quote notification recipient; defaults to `databasefreelancers01@gmail.com`              |
| `EMAIL_FROM`               | Verified Resend sender; defaults to test-only `onboarding@resend.dev`                    |
| `NEXT_PUBLIC_GA_ID`        | Optional Google Analytics 4 measurement ID; implemented but not listed in `.env.example` |

`scripts/lib/env.mjs` loads `.env` first and then `.env.local`; `.env.local` wins, and existing `process.env` values are not overwritten.

## Project structure

```text
app/
  (site)/        public pages and site layout
  admin/         login and secure admin pages
  api/           Next.js route handlers (the backend)
  layout.tsx     root layout, fonts, root metadata
components/
  admin/         admin shell, forms, status controls
  brand/         geometric brand visuals
  chat/          rule-based chat widget
  layout/        header and footer
  motion/        reveal and page transition
  sections/      page sections
  seo/           JSON-LD components
data/            navigation, services, career options
lib/
  auth/          password and session helpers
  db/            PostgreSQL pools and stores
  design/        site constants, SEO, icons, formatting
  security/      rate limiter
  validation/    Zod schemas
db/              schema and migrations
scripts/         DB and admin CLI scripts
public/          images, icons, site verification file
docs/            deployment guidance
```

## Documentation index

| Document                                                 | Description                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------ |
| [PRD.md](PRD.md)                                         | Product requirements, scope, users, journeys, and success measures |
| [DESIGN.md](DESIGN.md)                                   | Design system, tokens, components, responsive and motion rules     |
| [ARCHITECTURE.md](ARCHITECTURE.md)                       | System structure, layers, request lifecycle, and constraints       |
| [API.md](API.md)                                         | Endpoint contracts, validation, rate limits, and error responses   |
| [DATABASE.md](DATABASE.md)                               | Schema, tables, migrations, pools, and session storage             |
| [AUTHENTICATION_SECURITY.md](AUTHENTICATION_SECURITY.md) | Admin auth, sessions, cookies, CSP, headers, and security gaps     |
| [AGENTS.md](AGENTS.md)                                   | Rules and conventions for AI agents and contributors               |
| [Readme.md](Readme.md)                                   | This file — overview and documentation index                       |
| [PROJECT_IMPLEMENTATION.md](PROJECT_IMPLEMENTATION.md)   | Current implementation status and remaining work                   |
| [SETUP.md](SETUP.md)                                     | Local, database, admin, and deployment setup                       |
| [FEATURE_DEVELOPMENT.md](FEATURE_DEVELOPMENT.md)         | How to add and verify new features                                 |
| [MCP_CONNECTION.md](MCP_CONNECTION.md)                   | Current MCP status and future connection patterns                  |
| [INTEGRATIONS.md](INTEGRATIONS.md)                       | Current internal and external integrations                         |
| [TESTING_QA.md](TESTING_QA.md)                           | Manual QA matrix and verification checklist                        |
| [DEBUGGING.md](DEBUGGING.md)                             | Common problems and fixes                                          |

## Deployment references

- `docs/vercel-deployment.md` — client-preview deployment guidance.
- `DEPLOYMENT_REPORT_2026-10-08.md` — historical Render deployment and smoke-test report. Treat API examples there as historical, not the current contract.

## Known limitations

- No automated test framework is configured.
- Email notifications require `RESEND_API_KEY` and a verified `EMAIL_FROM`; without them only a skip is logged.
- File uploads are metadata-only; no file bytes are stored.
- `proxy.ts` is present but not active as middleware.
- Admin roles are stored but not used for authorization.
- Rate limits are in-memory and process-local.
- Insights, case studies, security, privacy, and terms pages are placeholders.
- No MCP server or MCP client configuration exists in the repository.
