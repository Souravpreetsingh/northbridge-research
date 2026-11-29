"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ACCEPTED_STATUSES = ["IN_REVIEW", "CONTACTED", "COMPLETED"] as const;

/**
 * Admin action for accepting a quote request and moving it into the first
 * working state. It reuses the existing authenticated PATCH endpoint, so the
 * same session, same-origin and validation rules apply.
 */
export function AcceptQuoteButton({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alreadyAccepted = (ACCEPTED_STATUSES as readonly string[]).includes(status);

  async function accept() {
    if (busy || alreadyAccepted) return;
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/quotes", {
        method: "PATCH",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status: "IN_REVIEW" }),
      });

      if (!response.ok) {
        const raw = await response.text().catch(() => "");
        let detail = "";
        try {
          const parsed = JSON.parse(raw) as { error?: unknown };
          if (typeof parsed.error === "string") detail = `: ${parsed.error}`;
        } catch {
          // Non-JSON error bodies are ignored; the status code is enough.
        }
        throw new Error(`Request failed (${response.status})${detail}`);
      }

      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "unknown error";
      setError(`Could not accept the quote: ${message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-space-xs">
      <button
        type="button"
        onClick={() => void accept()}
        disabled={busy || alreadyAccepted}
        aria-busy={busy}
        className="h-9 rounded bg-primary px-space-md font-label-md text-label-md text-whiteout font-semibold transition-colors hover:bg-signal-green focus:outline-none focus:ring-2 focus:ring-signal-green focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Accepting…" : alreadyAccepted ? "Accepted" : "Accept for next steps"}
      </button>
      {error ? (
        <p role="alert" className="font-label-sm text-label-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
