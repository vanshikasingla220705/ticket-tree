import type { PrismaClient } from "@/generated/prisma/client";
import { SIMILARITY_THRESHOLD } from "./config";
import type { Embed } from "./embedder";
import { topicKey } from "./ticket-input";
import { chooseParent } from "./topic-tree";
import type { PlacedIssue, TopicNode } from "./types";

const TREE_LOCK = 72_417;

/**
 * Adds a ticket and places each of its issues in the tree.
 * Sending the same ticket twice changes nothing the second time.
 */
export async function addTicket(
  db: PrismaClient,
  embed: Embed,
  ticketId: number,
  issues: string[],
  threshold = SIMILARITY_THRESHOLD,
): Promise<PlacedIssue[]> {
  // Run the slow model before the transaction, so the lock is held briefly.
  const known = await db.topic.findMany({
    where: { key: { in: issues.map(topicKey) } },
    select: { key: true },
  });
  const knownKeys = new Set(known.map((t) => t.key));
  const unseen = issues.filter((issue) => !knownKeys.has(topicKey(issue)));
  const vectors = unseen.length > 0 ? await embed(unseen) : [];
  const vectorByKey = new Map(unseen.map((issue, i) => [topicKey(issue), vectors[i]!]));

  return db.$transaction(async (tx) => {
    // Placement depends on which topics exist, so tickets are added one by one.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${TREE_LOCK}::bigint)`;
    await tx.ticket.upsert({ where: { id: ticketId }, create: { id: ticketId }, update: {} });

    const placed: PlacedIssue[] = [];
    for (const issue of issues) {
      const key = topicKey(issue);
      const existing = await tx.topic.findUnique({ where: { key }, select: { id: true, name: true } });
      let result: PlacedIssue;

      if (existing) {
        result = {
          topicId: existing.id,
          name: existing.name,
          outcome: "existing",
          nearestName: null,
          similarity: null,
        };
      } else {
        const vector = `[${vectorByKey.get(key)!.join(",")}]`;
        // `<=>` is pgvector's cosine distance, which is 1 - cosine similarity.
        const [nearest] = await tx.$queryRaw<{ id: number; name: string; similarity: number }[]>`
          SELECT id, name, 1 - (embedding <=> ${vector}::vector) AS similarity
          FROM "Topic"
          ORDER BY embedding <=> ${vector}::vector, id
          LIMIT 1`;
        const nearestId = nearest?.id ?? null;
        const similarity = nearest?.similarity ?? null;
        const parentId = chooseParent(nearestId, similarity, threshold);
        const [created] = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO "Topic" (name, key, embedding, "parentId", "nearestId", similarity)
          VALUES (${issue}, ${key}, ${vector}::vector, ${parentId}::int, ${nearestId}::int, ${similarity}::float8)
          RETURNING id`;
        result = {
          topicId: created!.id,
          name: issue,
          outcome: parentId === null ? "root" : "child",
          nearestName: nearest?.name ?? null,
          similarity,
        };
      }

      await tx.ticketTopic.upsert({
        where: { ticketId_topicId: { ticketId, topicId: result.topicId } },
        create: { ticketId, topicId: result.topicId },
        update: {},
      });
      placed.push(result);
    }
    return placed;
  }, { maxWait: 10_000, timeout: 30_000 });
}

/** Every topic, with ticket counts rolled up from all levels below it. */
export async function getTopics(db: PrismaClient): Promise<TopicNode[]> {
  return db.$queryRaw<TopicNode[]>`
    WITH RECURSIVE subtree (root_id, topic_id) AS (
      SELECT id, id FROM "Topic"
      UNION ALL
      SELECT s.root_id, t.id
      FROM subtree s
      JOIN "Topic" t ON t."parentId" = s.topic_id
    ),
    totals AS (
      SELECT s.root_id, COUNT(DISTINCT tt."ticketId")::int AS total
      FROM subtree s
      LEFT JOIN "TicketTopic" tt ON tt."topicId" = s.topic_id
      GROUP BY s.root_id
    )
    SELECT
      t.id, t.name, t."parentId", t."nearestId", t.similarity,
      totals.total AS "totalTickets",
      ARRAY(
        SELECT tt."ticketId" FROM "TicketTopic" tt WHERE tt."topicId" = t.id ORDER BY 1
      ) AS "ticketIds"
    FROM "Topic" t
    JOIN totals ON totals.root_id = t.id
    ORDER BY t.id`;
}