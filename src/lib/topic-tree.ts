import type { TopicNode } from "./types";

/** The one rule that shapes the tree. */
export function chooseParent(
  nearestId: number | null,
  similarity: number | null,
  threshold: number,
): number | null {
  return nearestId !== null && similarity !== null && similarity >= threshold ? nearestId : null;
}

export function childrenByParent(topics: readonly TopicNode[]): Map<number | null, TopicNode[]> {
  const map = new Map<number | null, TopicNode[]>();
  for (const topic of topics) {
    const siblings = map.get(topic.parentId);
    if (siblings) siblings.push(topic);
    else map.set(topic.parentId, [topic]);
  }
  return map;
}

export function rebuildWithThreshold(topics: readonly TopicNode[], threshold: number): TopicNode[] {
  const moved = topics.map((t) => ({
    ...t,
    parentId: chooseParent(t.nearestId, t.similarity, threshold),
  }));
  const children = childrenByParent(moved);

  const collect = (topic: TopicNode): Set<number> => {
    const tickets = new Set(topic.ticketIds);
    for (const child of children.get(topic.id) ?? []) {
      for (const id of collect(child)) tickets.add(id);
    }
    // A set, because one ticket can mention both a parent and its child.
    topic.totalTickets = tickets.size;
    return tickets;
  };
  for (const root of children.get(null) ?? []) collect(root);

  return moved;
}

export interface Position {
  x: number;
  y: number;
}

/** Left-to-right layout: each leaf gets a row, each parent centres on its children. */
export function layoutTree(
  topics: readonly TopicNode[],
  { columnWidth, rowHeight, rootGap }: { columnWidth: number; rowHeight: number; rootGap: number },
): Map<number, Position> {
  const children = childrenByParent(topics);
  const positions = new Map<number, Position>();
  let nextY = 0;

  const place = (topic: TopicNode, depth: number): number => {
    const kids = children.get(topic.id) ?? [];
    let y: number;
    if (kids.length === 0) {
      y = nextY;
      nextY += rowHeight;
    } else {
      const ys = kids.map((kid) => place(kid, depth + 1));
      y = (ys[0]! + ys[ys.length - 1]!) / 2;
    }
    positions.set(topic.id, { x: depth * columnWidth, y });
    return y;
  };

  for (const root of children.get(null) ?? []) {
    place(root, 0);
    nextY += rootGap;
  }
  return positions;
}