import type { PlacedIssue, TreeResponse } from "./types";
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error("Can't reach the server. Check that it's still running.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "The server returned an unexpected error.");
  return body as T;
}

export const sendTicket = (ticketId: number, issues: string[]) =>
  request<{ ticketId: number; placed: PlacedIssue[] }>("/api/tickets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticketId, issues }),
  });

  export const fetchTree = () => request<TreeResponse>("/api/tree", { cache: "no-store" });