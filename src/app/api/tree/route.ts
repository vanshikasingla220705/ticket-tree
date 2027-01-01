import { SIMILARITY_THRESHOLD } from "@/lib/config";
import { getDb } from "@/lib/db";
import { getTopics } from "@/lib/tickets";
import type { TreeResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const body: TreeResponse = { threshold: SIMILARITY_THRESHOLD, topics: await getTopics(getDb()) };
    return Response.json(body);
  } catch (error) {
    console.error("Could not load the tree", error);
    return Response.json({ error: "Can't read the database. Check the terminal for the cause." }, { status: 500 });
  }
}