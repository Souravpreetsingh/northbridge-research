import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest, isSameOrigin } from "@/lib/auth/api";
import { getQuoteRequest, listQuoteRequests, updateQuoteStatus } from "@/lib/db/quote-store";
import { notifyQuoteStatusChange } from "@/lib/notifications/quote-notify";
import { statusUpdateSchema } from "@/lib/validation/admin";
import { QUOTE_STATUSES } from "@/lib/validation/quote";
import { fromZodError, json, readBody, validationError } from "@/lib/api/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const authorized = await authorizeRequest(request);
  if ("response" in authorized) return authorized.response;

  const quotes = await listQuoteRequests();
  return json({ success: true, quotes }, 200);
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const authorized = await authorizeRequest(request);
  if ("response" in authorized) return authorized.response;

  if (!isSameOrigin(request)) {
    return json({ success: false, error: "FORBIDDEN" }, 403);
  }

  const read = await readBody(request);
  if (!read.ok) return read.response;

  const parsed = statusUpdateSchema(QUOTE_STATUSES).safeParse(read.body);
  if (!parsed.success) {
    return validationError(fromZodError(parsed.error));
  }

  const before = await getQuoteRequest(parsed.data.id);
  if (!before) {
    return json({ success: false, error: "NOT_FOUND" }, 404);
  }

  const updated = await updateQuoteStatus(parsed.data.id, parsed.data.status);
  if (!updated) {
    return json({ success: false, error: "NOT_FOUND" }, 404);
  }

  console.log(`[admin.quotes] status updated id=${parsed.data.id} from=${before.status} -> ${parsed.data.status}`);

  if (before.status !== parsed.data.status) {
    await notifyQuoteStatusChange({
      quote: before,
      previousStatus: before.status,
      nextStatus: parsed.data.status,
    });
  }

  return json({ success: true }, 200);
}
