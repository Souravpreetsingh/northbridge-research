# FreelancersBix Database Documentation

This document describes the PostgreSQL schema, migrations, connection layer, and data-access behavior for the FreelancersBix website.

---

## Overview

- **Engine:** PostgreSQL
- **Driver:** `pg` (`^8.23.1`)
- **Connection string:** `DATABASE_URL` in `.env.local`
- **Schema entrypoint:** `db/schema.sql`
- **Migrations:** `db/migrations/*.sql`
- **Access layer:** `lib/db/*.ts`
- **Setup scripts:** `scripts/db-create.mjs`, `scripts/migrate.mjs`, `scripts/create-admin.mjs`

The website intentionally degrades gracefully when `DATABASE_URL` is missing:

- Public `POST` endpoints return `503 SERVER_ERROR`.
- Admin API authentication fails with `401 UNAUTHORIZED`.
- Admin list APIs return empty arrays, and the admin dashboard shows zero/empty data.

No fake or in-memory persistence is used.

---

## Connection management

### `lib/db/db.ts`

```ts
getPool(): Pool | null
isDbConfigured(): boolean
```

- Lazily creates a shared `pg.Pool`.
- `max: 10` connections.
- `idleTimeoutMillis: 30_000`.
- Returns `null` when `DATABASE_URL` is empty.
- Caches construction failure via `poolFailed`.

### `lib/db/quote-store.ts`

Quote operations use a **second, duplicated pool** with the same settings and an `isQuoteStoreConfigured()` guard. Other stores use the shared pool from `lib/db/db.ts`.

> TLS must be configured through the connection string if required. No explicit `ssl`, connection timeout, or statement timeout is set in code.

---

## Schema

`db/schema.sql` is the full bootstrap schema for a fresh database. It begins with:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

`gen_random_uuid()` is used for all primary keys, so the extension is required.

### Entity overview

```text
admins ──< sessions
   │
   └── (authenticated admin manages)
        ├── quote_requests
        ├── contacts
        └── career_applications
```

There are no foreign keys from submissions to admins; admin management is handled at the application layer.

---

### Table: `quote_requests`

Stores requests submitted through `POST /api/quote`.

| Column              | Type          | Nullable | Default / notes                                                           |
| ------------------- | ------------- | -------- | ------------------------------------------------------------------------- |
| `id`                | `UUID`        | no       | `gen_random_uuid()` primary key                                           |
| `reference`         | `TEXT`        | no       | `UNIQUE`; public tracker ID `FBX-XXXXXX`                                  |
| `service`           | `TEXT`        | no       | Required quote service                                                    |
| `title`             | `TEXT`        | no       | 3–200 characters                                                          |
| `description`       | `TEXT`        | no       | 10–4000 characters                                                        |
| `outcome`           | `TEXT`        | yes      | Optional outcome                                                          |
| `deadline`          | `TEXT`        | no       | Enum-like value validated in app                                          |
| `budget`            | `TEXT`        | no       | Enum-like value validated in app                                          |
| `currency`          | `TEXT`        | no       | `USD`, `EUR`, `GBP`, `INR`, `AUD`, `CAD`                                  |
| `structure`         | `TEXT`        | no       | Price structure                                                           |
| `contact_name`      | `TEXT`        | no       | Required                                                                  |
| `contact_org`       | `TEXT`        | yes      | Optional                                                                  |
| `contact_email`     | `TEXT`        | no       | Required, normalized to lowercase                                         |
| `contact_phone`     | `TEXT`        | yes      | Optional                                                                  |
| `contact_country`   | `TEXT`        | yes      | Optional                                                                  |
| `preferred_channel` | `TEXT`        | no       | `Email`, `WhatsApp`, `Call / Zoom`                                        |
| `notes`             | `TEXT`        | yes      | Optional                                                                  |
| `files`             | `JSONB`       | no       | `[]`; metadata only (`name`, `size`)                                      |
| `consent`           | `BOOLEAN`     | no       | `true`                                                                    |
| `status`            | `TEXT`        | no       | `'NEW'`; CHECK: `NEW`, `IN_REVIEW`, `CONTACTED`, `COMPLETED`, `CANCELLED` |
| `created_at`        | `TIMESTAMPTZ` | no       | `now()`                                                                   |
| `updated_at`        | `TIMESTAMPTZ` | no       | `now()`                                                                   |

Indexes:

- `quote_requests_created_at_idx` on `created_at DESC`
- `quote_requests_status_idx` on `status`

---

### Table: `contacts`

Stores general contact messages from `POST /api/contact`.

| Column       | Type          | Nullable | Default / notes                                |
| ------------ | ------------- | -------- | ---------------------------------------------- |
| `id`         | `UUID`        | no       | `gen_random_uuid()` primary key                |
| `name`       | `TEXT`        | no       | Required                                       |
| `email`      | `TEXT`        | no       | Required, normalized                           |
| `phone`      | `TEXT`        | yes      | Optional                                       |
| `subject`    | `TEXT`        | yes      | Optional                                       |
| `message`    | `TEXT`        | no       | Required                                       |
| `status`     | `TEXT`        | no       | `'NEW'`; CHECK: `NEW`, `RESPONDED`, `ARCHIVED` |
| `source`     | `TEXT`        | no       | `'contact_form'` (not currently overridden)    |
| `created_at` | `TIMESTAMPTZ` | no       | `now()`                                        |
| `updated_at` | `TIMESTAMPTZ` | no       | `now()`                                        |

Indexes:

- `contacts_created_at_idx` on `created_at DESC`
- `contacts_status_idx` on `status`

---

### Table: `career_applications`

Stores applications from `POST /api/careers`.

| Column            | Type          | Nullable | Default / notes                                                           |
| ----------------- | ------------- | -------- | ------------------------------------------------------------------------- |
| `id`              | `UUID`        | no       | `gen_random_uuid()` primary key                                           |
| `name`            | `TEXT`        | no       | Required                                                                  |
| `email`           | `TEXT`        | no       | Required, normalized                                                      |
| `phone`           | `TEXT`        | yes      | Optional                                                                  |
| `discipline`      | `TEXT`        | no       | Required app-level enum                                                   |
| `experience`      | `TEXT`        | yes      | `entry`, `1-3`, `3-5`, `5+`                                               |
| `role`            | `TEXT`        | yes      | Optional                                                                  |
| `portfolio_url`   | `TEXT`        | yes      | Optional                                                                  |
| `resume_filename` | `TEXT`        | yes      | Filename only; no bytes uploaded                                          |
| `summary`         | `TEXT`        | yes      | Optional                                                                  |
| `status`          | `TEXT`        | no       | `'NEW'`; CHECK: `NEW`, `IN_REVIEW`, `CONTACTED`, `COMPLETED`, `CANCELLED` |
| `created_at`      | `TIMESTAMPTZ` | no       | `now()`                                                                   |
| `updated_at`      | `TIMESTAMPTZ` | no       | `now()`                                                                   |

Indexes:

- `career_applications_created_at_idx` on `created_at DESC`
- `career_applications_status_idx` on `status`

---

### Table: `admins`

Stores admin accounts.

| Column          | Type          | Nullable | Default / notes                          |
| --------------- | ------------- | -------- | ---------------------------------------- |
| `id`            | `UUID`        | no       | `gen_random_uuid()` primary key          |
| `name`          | `TEXT`        | no       | Display name                             |
| `email`         | `TEXT`        | no       | `UNIQUE`, lowercased on lookup           |
| `password_hash` | `TEXT`        | no       | `scrypt$N$r$p$salt$hash`                 |
| `role`          | `TEXT`        | no       | `'admin'`; CHECK: `admin`, `super_admin` |
| `created_at`    | `TIMESTAMPTZ` | no       | `now()`                                  |
| `updated_at`    | `TIMESTAMPTZ` | no       | `now()`                                  |

`role` is currently informational only; authorization does not distinguish roles in application code.

---

### Table: `sessions`

Stores hashed admin session tokens.

| Column         | Type          | Nullable | Default / notes                                         |
| -------------- | ------------- | -------- | ------------------------------------------------------- |
| `id`           | `UUID`        | no       | `gen_random_uuid()` primary key                         |
| `admin_id`     | `UUID`        | no       | FK → `admins(id)` `ON DELETE CASCADE`                   |
| `token_hash`   | `TEXT`        | no       | `UNIQUE`; SHA-256 of the raw cookie token               |
| `ip`           | `TEXT`        | yes      | Request IP at login                                     |
| `user_agent`   | `TEXT`        | yes      | User-Agent at login                                     |
| `expires_at`   | `TIMESTAMPTZ` | no       | Written as `now() + 7 days`, but not consulted on reads |
| `created_at`   | `TIMESTAMPTZ` | no       | `now()`                                                 |
| `last_seen_at` | `TIMESTAMPTZ` | no       | `now()`                                                 |

Indexes:

- `sessions_admin_id_idx` on `admin_id`
- `sessions_expires_at_idx` on `expires_at`

#### Session lifetime semantics

Effective expiry is calculated in `lib/auth/session.ts` as:

```text
last_seen_at + 7 days
```

not from `expires_at`. If `last_seen_at` is more than 10 minutes old, it is refreshed asynchronously. This produces a sliding 7-day session. Expired rows are deleted when accessed; there is no scheduled cleanup job.

Raw tokens are never stored. Only `SHA-256(token)` is persisted. Tokens are generated with `randomBytes(32).toString("base64url")`.

---

## Migrations

### Files

- `db/migrations/0001_init.sql` — `quote_requests` and `pgcrypto`
- `db/migrations/0002_admin.sql` — admins, sessions, contacts, career applications

### Tooling

`scripts/migrate.mjs`:

- Finds files matching `/^\d+_[a-z0-9_]+\.sql$/` in `db/migrations/`.
- Sorts by filename.
- Creates a bookkeeping table:

```sql
schema_migrations (
  filename TEXT PRIMARY KEY,
  checksum TEXT NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
)
```

- Applies each migration in a transaction (`BEGIN` / `COMMIT` / `ROLLBACK` on failure).
- Stores a SHA-256 checksum of each migration file.
- Idempotency is by **filename only**; checksums are recorded but not compared on subsequent runs. Editing an already-applied migration will not reapply it.
- `--status` connects to the database and creates `schema_migrations` before reporting applied/pending counts.

### Commands

```bash
# Create the database if it does not exist
npm run db:create

# Apply migrations
npm run db:migrate

# Show applied vs pending migrations
npm run db:status
```

For a completely fresh database, you can instead apply the full schema directly:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Then run `npm run db:migrate` if you want the `schema_migrations` bookkeeping table to reflect the bootstrap (see caveats below).

---

## Data access layer

| Module                    | Responsibility                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `lib/db/quote-store.ts`   | Quote insert with reference collision retry, list, get by ID, status update, status counts |
| `lib/db/contact-store.ts` | Contact insert, list, get by ID, status update, status counts                              |
| `lib/db/career-store.ts`  | Application insert, list, get by ID, status update, status counts                          |
| `lib/db/admin-store.ts`   | Admin lookup by email, admin count, session create/validate/delete                         |

### Quote reference generation

```ts
newTrackerId() => "FBX-" + 6-digit zero-padded randomInt(0, 1_000_000)
```

Insertion uses:

```sql
INSERT ... ON CONFLICT (reference) DO NOTHING RETURNING reference
```

with up to 5 attempts. Exhausting attempts returns `{ ok: false, code: "COLLISION" }`, which the API maps to `503 SERVER_ERROR`.

### Status counts

Each store exposes a `*StatusCounts()` function that groups rows by `status`. Statuses with zero rows are omitted from the returned object.

### Error handling conventions

- Unconfigured database: stores return empty values (`[]`, `null`, `false`, or `UNCONFIGURED`) rather than throwing.
- Create operations catch errors and map them to typed codes such as `UNREACHABLE` or `COLLISION`.
- List/get operations generally do not catch query errors.

---

## Admin account creation

```bash
npm run admin:create -- \
  --email admin@example.com \
  --password 'at-least-12-chars' \
  --name 'Site Admin' \
  --role admin
```

- `--email` and `--password` are required.
- Password must be at least 12 characters.
- `--role` accepts `admin` (default) or `super_admin`.
- `--name` defaults to the email local part.
- Existing admins are upserted by email; name, password hash, role, and `updated_at` are updated.
- Passwords are hashed with Node `scrypt` and never echoed.

Stored hash format:

```text
scrypt$16384$8$1$<base64url salt>$<base64url hash>
```

Verification uses `crypto.timingSafeEqual`.

---

## Operational notes and caveats

1. `db/schema.sql` and `db/migrations/*.sql` must be kept in sync manually; there is no schema diff tool.
2. `schema_migrations` is created by the migration tool but is not in `db/schema.sql`.
3. Migration checksums are informational only; do not edit applied migration files. Add a new migration instead.
4. The quote store duplicates the pool; connection count can be up to 20 under load (10 shared + 10 quote).
5. No pagination exists on admin list queries; large tables will return every row.
6. No delete endpoints exist; records are retained unless removed manually from the database.
7. No audit table records status changes or logins; stdout logs are the only trace.
8. Back up the database before running `admin:create` with an existing email, since it overwrites that admin's password hash and role.
