# Authentication & Security

This document describes how admin authentication, session handling, request validation, rate limiting, and HTTP security headers are implemented in FreelancersBix.

---

## 1. Security model at a glance

| Concern                   | Implementation                            | Source                                          |
| ------------------------- | ----------------------------------------- | ----------------------------------------------- |
| Admin identity            | Email + scrypt password hash              | `lib/auth/password.ts`, `lib/db/admin-store.ts` |
| Session transport         | Random 256-bit token in HTTP-only cookie  | `lib/auth/session.ts`, `lib/auth/constants.ts`  |
| Session storage           | SHA-256 token hash in PostgreSQL          | `sessions` table                                |
| API authorization         | Cookie lookup on every admin route        | `lib/auth/api.ts`                               |
| Page authorization        | Server-side redirect in admin layout      | `app/admin/(secure)/layout.tsx`                 |
| CSRF defense              | Same-origin check on admin `PATCH` routes | `lib/auth/api.ts`                               |
| Input validation          | Zod schemas on every public/admin body    | `lib/validation/*.ts`                           |
| Spam defense              | Honeypot field + in-memory rate limits    | `lib/security/rate-limit.ts`                    |
| Transport/browser headers | CSP and baseline security headers         | `next.config.ts`                                |
| Edge cookie gate          | `proxy.ts` (present but currently inert)  | `proxy.ts`                                      |

---

## 2. Admin accounts

### Creation

Admin accounts are created from the CLI, not through a public registration endpoint.

```bash
npm run admin:create -- \
  --email admin@example.com \
  --password 'a-strong-password-12-chars-min' \
  --name 'Site Admin' \
  --role admin
```

Rules:

- `--email` and `--password` are required.
- Password must be at least 12 characters.
- `--role` is `admin` (default) or `super_admin`.
- Existing emails are upserted; password hash, name, role, and timestamp are updated.
- The password is never printed or stored in plaintext.

### Password hashing

`lib/auth/password.ts` uses Node's `scrypt` with:

| Parameter | Value  |
| --------- | ------ |
| `N`       | 16384  |
| `r`       | 8      |
| `p`       | 1      |
| `keylen`  | 64     |
| `maxmem`  | 128 MB |

Stored format:

```text
scrypt$N$r$p$<salt-base64url>$<hash-base64url>
```

Verification uses `crypto.timingSafeEqual`. Malformed stored hashes or scrypt errors fail closed (`false`).

---

## 3. Sessions

### Cookie

| Property   | Value                                                   |
| ---------- | ------------------------------------------------------- |
| Name       | `fbx_admin_session`                                     |
| Value      | `randomBytes(32).toString("base64url")` (256-bit token) |
| `httpOnly` | `true`                                                  |
| `sameSite` | `lax`                                                   |
| `secure`   | `true` only when `NODE_ENV === "production"`            |
| `path`     | `/`                                                     |
| `maxAge`   | `604800` seconds (7 days)                               |

The raw token is only in the cookie. The database stores `SHA-256(token)` in `sessions.token_hash`.

### Lifetime

- Nominal TTL: 7 days.
- Effective expiry is computed from `last_seen_at + 7 days`, not from the stored `expires_at` column.
- `last_seen_at` is refreshed asynchronously when it is more than 10 minutes old.
- A session that is used at least once every 7 days remains valid (sliding session).
- Expired sessions are deleted when they are presented; there is no background cleanup job.

### Login

`POST /api/admin/login`:

1. Rate-limits by IP (10 requests / 15 minutes).
2. Rejects honeypot hits.
3. Validates email and password body.
4. Looks up the admin by lowercased email.
5. Verifies the scrypt hash.
6. Creates a session row with IP and User-Agent.
7. Sets the cookie and returns the admin profile.

On failure it returns `INVALID_CREDENTIALS` without revealing whether the email exists.

### Logout

`POST /api/admin/logout` always returns `200 { "success": true }`. It clears the cookie and, when a valid session exists, deletes the session row. This makes logout idempotent and safe for unauthenticated callers.

---

## 4. Request authorization

### API routes

`authorizeRequest(request)` from `lib/auth/api.ts`:

1. Reads `fbx_admin_session` from the request cookies.
2. Calls `getAdminByToken(token)`.
3. Returns `{ admin }` or a `401 { success: false, error: "UNAUTHORIZED" }` response.

Applied to every `/api/admin/*` endpoint.

### Admin pages

- `app/admin/(secure)/layout.tsx` checks the session server-side and redirects to `/admin/login` when missing.
- `app/admin/login/page.tsx` redirects authenticated users to `/admin`.
- Admin pages set `robots: noindex, nofollow`.

### Roles

`admins.role` is constrained to `admin` or `super_admin` and is returned by `/api/admin/me`. However, **no authorization decision currently depends on role**; any authenticated admin can read and update all quotes, contacts, and applications.

---

## 5. CSRF protection

`isSameOrigin(request)` in `lib/auth/api.ts`:

- If an `Origin` header is present, compares `new URL(origin).origin` with the request's allowed origins.
- Allowed origins are `request.nextUrl.origin` plus the browser-facing `Host` header combined with `x-forwarded-proto` (or the request protocol). This prevents false `403 FORBIDDEN` responses when a reverse proxy exposes an internal host to the framework.
- Otherwise falls back to the `Referer` header using the same comparison.
- Returns `true` when neither header exists, intentionally allowing non-browser clients.

Applied only to:

- `PATCH /api/admin/quotes`
- `PATCH /api/admin/contacts`
- `PATCH /api/admin/careers`

Failure returns `403 FORBIDDEN`.

`POST /api/admin/login` and `POST /api/admin/logout` do not perform a same-origin check. Login relies on validation and rate limiting; logout simply clears the cookie.

---

## 6. Input validation

All JSON bodies are validated with Zod before business logic.

| Schema file                 | Used by                                      |
| --------------------------- | -------------------------------------------- |
| `lib/validation/quote.ts`   | `/api/quote`, admin quote status updates     |
| `lib/validation/contact.ts` | `/api/contact`, admin contact status updates |
| `lib/validation/career.ts`  | `/api/careers`                               |
| `lib/validation/admin.ts`   | Admin login and status update factory        |

Common protections:

- Body size capped at 256 KiB.
- Malformed JSON maps to `400 VALIDATION_ERROR`.
- Required consent must be literal `true`.
- Emails are trimmed, lowercased, and length-limited.
- Status update IDs must be UUIDs.
- Hidden `website` field acts as a honeypot; any non-empty value is rejected.

See `API.md` for per-field rules.

---

## 7. Rate limiting

`lib/security/rate-limit.ts` implements an in-memory sliding window.

| Endpoint                          | Limit                             |
| --------------------------------- | --------------------------------- |
| Public quote/contact/careers POST | 10/hour per IP + 5/hour per email |
| Admin login                       | 10/15 minutes per IP              |

Client IP resolution order: `x-forwarded-for` → `x-real-ip` → `"unknown"`.

Important limitations:

- State is per Node process; it is not shared across instances or serverless functions.
- It trusts proxy headers. Deploy behind a trusted proxy that overwrites `x-forwarded-for`.
- `429` responses do not include `Retry-After`.
- Admin GET/PATCH and logout endpoints are not rate-limited.

---

## 8. HTTP security headers

Configured in `next.config.ts` and applied to all responses.

| Header                      | Value                                                          |
| --------------------------- | -------------------------------------------------------------- |
| `Content-Security-Policy`   | See below                                                      |
| `X-Content-Type-Options`    | `nosniff`                                                      |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                              |
| `X-Frame-Options`           | `DENY`                                                         |
| `Permissions-Policy`        | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| `Strict-Transport-Security` | Production only: `max-age=31536000; includeSubDomains`         |

### Content Security Policy

- `default-src 'self'`
- `base-uri 'self'`
- `object-src 'none'`
- `frame-ancestors 'none'`
- `form-action 'self'`
- `img-src 'self' data: blob:` plus GA origins when `NEXT_PUBLIC_GA_ID` is set
- `font-src 'self' data:`
- `style-src 'self' 'unsafe-inline'`
- `script-src 'self' 'unsafe-inline'` in production, with `'unsafe-eval'` added in development
- `connect-src 'self'` in production, with `ws: wss:` added in development
- `worker-src 'self' blob:`

`unsafe-inline` is required for Next.js hydration and inline styles. A nonce-based strict policy is deferred because it would force every route to render dynamically.

---

## 9. `proxy.ts` status

`proxy.ts` contains a coarse session gate for `/admin/:path*` and `/api/admin/:path*`, excluding login and static-looking paths. It would redirect unauthenticated page requests to `/admin/login` and return `401` for unauthenticated API requests.

However, the project uses **Next.js 15.5.27**, which recognizes middleware only as `middleware.ts` / `middleware`. There is no `middleware.ts` in the repository, and the generated `.next/server/middleware-manifest.json` shows no middleware. Therefore `proxy.ts` is currently **not active**.

Effective protection comes from:

- `authorizeRequest()` in admin API routes
- `getAdminByToken()` in the admin layout and login page

If the edge gate is desired, rename/re-export it as supported middleware for this Next.js version or upgrade to a Next.js version that supports `proxy.ts`.

---

## 10. Security checklist and known gaps

### Implemented

- [x] Password hashing with scrypt and timing-safe verification
- [x] HTTP-only, same-site, production-secure session cookie
- [x] Session tokens hashed at rest
- [x] Server-side session checks on admin pages and APIs
- [x] Same-origin check on admin PATCH endpoints
- [x] Zod validation and honeypot on all public forms
- [x] Per-IP and per-email rate limiting
- [x] Baseline security headers and CSP
- [x] Graceful 503 when storage is unavailable

### Known gaps / follow-ups

- [ ] `proxy.ts` is inert; verify or fix before relying on it
- [ ] Rate limiting is per-process; use Redis or an edge rate limiter in multi-instance deployments
- [ ] No CSRF origin check on login (login is rate-limited but not origin-checked)
- [ ] Roles are cosmetic; add role-based authorization if least privilege is required
- [ ] `expires_at` is written but unused; add a cleanup job or use the column directly
- [ ] No account lockout beyond IP rate limiting
- [ ] No persistent audit log for login and status changes
- [ ] Use a verified production `EMAIL_FROM` instead of the test-only `onboarding@resend.dev` sender
- [ ] Logs include IP and admin email; review retention and privacy requirements
