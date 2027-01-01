"use client";

import { useState, type FormEvent } from "react";
import { sendTicket } from "@/lib/api-client";
import { splitIssues, ticketSchema } from "@/lib/ticket-input";
import type { PlacedIssue } from "@/lib/types";

function describe(p: PlacedIssue) {
  if (p.outcome === "existing") return "already in the tree";
  if (p.outcome === "child") return `under “${p.nearestName}” (${p.similarity!.toFixed(2)})`;
  if (p.nearestName === null) return "first topic in the tree";
  return `new main topic (closest: “${p.nearestName}”, ${p.similarity!.toFixed(2)})`;
}

export function TicketForm({ onAdded }: { onAdded: () => Promise<void> }) {
  const [ticketId, setTicketId] = useState("");
  const [issues, setIssues] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ ticketId: number; placed: PlacedIssue[] } | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = ticketSchema.safeParse({
      ticketId: ticketId.trim() === "" ? undefined : Number(ticketId),
      issues: splitIssues(issues),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the ticket and try again.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      setResult(await sendTicket(parsed.data.ticketId, parsed.data.issues));
      setTicketId("");
      setIssues("");
      await onAdded();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

    return (
    <>
      <h2>Add a ticket</h2>
      <form onSubmit={submit}>
        <label htmlFor="ticket-id">Ticket number</label>
        < input
          id="ticket-id"
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value)}
          placeholder="21"
          autoComplete="off"
        />
        <label htmlFor="issues">Issues</label>
        <textarea
          id="issues"
          rows={4}
          value={issues}
          onChange={(e) => setIssues(e.target.value)}
          placeholder={"refund not received\ncard declined"}
        />
        <p className="hint">One per line, or separated by commas.</p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Adding…" : "Add ticket"}
        </button>
      </form>

      {result && (
        <section className="result">
          <h3>Ticket {result.ticketId} added</h3>
          <ul>
            {result.placed.map((p) => (
              <li key={p.topicId}>
                <strong>{p.name}</strong>: {describe(p)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}