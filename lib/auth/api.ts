/** Server-side authorization for admin API routes. */

import { NextResponse, type NextRequest } from "next/server";
import { getAdminByToken, type AdminIdentity } from "@/lib/auth/session";
import { SESSION_COOKIE } from "@/lib/auth/constants";

export type AuthResult = { admin: AdminIdentity } | { response: NextResponse };

export async function authorizeRequest(request: NextRequest): Promise<AuthResult> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const admin = await getAdminByToken(token);
  if (!admin) {
    return {
      response: NextResponse.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 }),
    };
  }
  return { admin };
}

/**
 * Origins that count as same-origin for this request.
 *
 * `request.nextUrl.origin` is normally correct, but a reverse proxy can expose
 * an internal host to the framework while the browser uses the public custom
 * domain. The browser-facing `Host` header plus the forwarded protocol is
 * included as a second candidate so the CSRF check stays strict without
 * rejecting legitimate requests behind Render-style proxies.
 */
function allowedOrigins(request: NextRequest): string[] {
  const candidates = new Set<string>();
  candidates.add(request.nextUrl.origin);

  const host = request.headers.get("host")?.trim();
  if (host) {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto || request.nextUrl.protocol.replace(":", "");
    candidates.add(`${protocol}://${host}`);
  }

  return [...candidates];
}

function matchesAllowedOrigin(request: NextRequest, raw: string): boolean {
  try {
    const candidate = new URL(raw).origin;
    return allowedOrigins(request).some((allowed) => {
      try {
        return new URL(allowed).origin === candidate;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

/**
 * CSRF defence for state-changing requests: a browser-originated request must
 * carry an `Origin` (or `Referer`) header matching the site origin. Same-site
 * fetches send `Origin`; non-browser callers do not and are unaffected.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    return matchesAllowedOrigin(request, origin);
  }

  const referer = request.headers.get("referer");
  if (referer) {
    return matchesAllowedOrigin(request, referer);
  }

  return true;
}
