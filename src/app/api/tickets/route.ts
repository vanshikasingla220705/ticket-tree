import { getDb } from "@/lib/db";
import { embed } from "@/lib/embedder";
import { ticketSchema } from "@/lib/ticket-input";
import { addTicket } from "@/lib/tickets";

export async function POST(request: Request) {
  const parsed = ticketSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid ticket." }, { status: 400 });
  }

  try {
    const { ticketId, issues } = parsed.data;
    const placed = await addTicket(getDb(), embed, ticketId, issues);
    return Response.json({ ticketId, placed }, { status: 201 });
  } catch (error) {
    console.error("Could not add ticket", error);
    return Response.json(
      { error: "The ticket wasn't saved. Check the terminal for the cause, then try again." },
      { status: 500 },
    );
  }
}