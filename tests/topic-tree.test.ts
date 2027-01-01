import { describe, expect, it } from "vitest";
import { chooseParent, layoutTree, rebuildWithThreshold } from "@/lib/topic-tree";
import type { TopicNode } from "@/lib/types";

const topics: TopicNode[] = [
  { id: 1, name: "billing problem", parentId: null, nearestId: null, similarity: null, ticketIds: [101, 102], totalTickets: 0 },
  { id: 2, name: "invoice not received", parentId: null, nearestId: 1, similarity: 0.72, ticketIds: [102], totalTickets: 0 },
  { id: 3, name: "login error", parentId: null, nearestId: 1, similarity: 0.31, ticketIds: [103], totalTickets: 0 },
  { id: 4, name: "wrong amount on invoice", parentId: null, nearestId: 2, similarity: 0.68, ticketIds: [104], totalTickets: 0 },
];

describe("chooseParent", () => {
  it("joins at exactly the threshold, but not below it", () => {
    expect(chooseParent(7, 0.55, 0.55)).toBe(7);
    expect(chooseParent(7, 0.549, 0.55)).toBeNull();
  });

  it("makes the first topic a main topic", () => {
    expect(chooseParent(null, null, 0)).toBeNull();
  });
});

describe("rebuildWithThreshold", () => {
  it("chooses the right parents", () => {
    const parents = rebuildWithThreshold(topics, 0.55).map((t) => t.parentId);
    expect(parents).toEqual([null, 1, null, 2]);
  });

  it("counts each ticket once, including the topics below", () => {
    const totals = rebuildWithThreshold(topics, 0.55).map((t) => t.totalTickets);
    expect(totals).toEqual([3, 2, 1, 1]);
  });

  it("separates every topic at 1 and joins them all at 0", () => {
    const mainTopics = (threshold: number) =>
      rebuildWithThreshold(topics, threshold).filter((t) => t.parentId === null).length;
    expect(mainTopics(1)).toBe(4);
    expect(mainTopics(0)).toBe(1);
  });

  it("does not change the original topics", () => {
    const before = structuredClone(topics);
    rebuildWithThreshold(topics, 0.55);
    expect(topics).toEqual(before);
  });
});

describe("layoutTree", () => {
  it("puts children one column to the right and never stacks two topics", () => {
    const tree = rebuildWithThreshold(topics, 0.55);
    const positions = layoutTree(tree, { columnWidth: 100, rowHeight: 10, rootGap: 5 });
    for (const t of tree) {
      if (t.parentId) expect(positions.get(t.id)!.x).toBe(positions.get(t.parentId)!.x + 100);
    }
    expect(new Set([...positions.values()].map((p) => `${p.x},${p.y}`)).size).toBe(tree.length);
  });
});