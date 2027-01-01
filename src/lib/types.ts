export interface TopicNode {
  id: number;
  name: string;
  parentId: number | null;
  /** Closest topic that existed when this one was added. Null for the first topic. */
  nearestId: number | null;
  /** Cosine similarity to `nearestId`. */
  similarity: number | null;
  /** Tickets that mention this exact topic. */
  ticketIds: number[];
  /** Distinct tickets on this topic and everything below it. */
  totalTickets: number;
}

export interface PlacedIssue {
  topicId: number;
  name: string;
  outcome: "existing" | "child" | "root";
  nearestName: string | null;
  similarity: number | null;
}

export interface TreeResponse {
  threshold: number;
  topics: TopicNode[];
}