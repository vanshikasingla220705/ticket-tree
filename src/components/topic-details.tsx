"use client";

import type { TopicNode } from "@/lib/types";

interface Props {
  topic: TopicNode | null;
  topics: TopicNode[];
  threshold: number;
  onSelect: (id: number) => void;
}

export function TopicDetails({ topic, topics, threshold, onSelect }: Props) {
  if (!topic) {
    return (
      <>
        <h2>Topic details</h2>
        <p className="hint">Select a topic in the tree to see its tickets and why it sits where it does.</p>
      </>
    );
  }

  const parent = topics.find((t) => t.id === topic.parentId);
  const nearest = topics.find((t) => t.id === topic.nearestId);
  const children = topics.filter((t) => t.parentId === topic.id);

  return (
    <>
      <h2 className="topic-title">{topic.name}</h2>
      <p>
        {parent ? (
          <>
            Subtopic of{" "}
            <button type="button" className="link" onClick={() => onSelect(parent.id)}>
              {parent.name}
            </button>
          </>
        ) : (
          "Main topic"
        )}
      </p>

      <h3>Tickets on this topic ({topic.ticketIds.length})</h3>
      <ul className="stubs">
        {topic.ticketIds.map((id) => (
          <li key={id} className="stub">
            {id}
          </li>
        ))}
      </ul>
      {children.length > 0 && (
        <p className="hint">{topic.totalTickets} different tickets when subtopics are included.</p>
      )}

      {children.length > 0 && (
        <>
          <h3>Subtopics ({children.length})</h3>
          <ul className="subtopics">
            {children.map((c) => (
              <li key={c.id}>
                <button type="button" className="link" onClick={() => onSelect(c.id)}>
                  {c.name}
                </button>
                <span className="stub">{c.totalTickets}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Why it&apos;s here</h3>
      {nearest && topic.similarity !== null ? (
        <>
          <p>
            Closest earlier topic:{" "}
            <button type="button" className="link" onClick={() => onSelect(nearest.id)}>
              {nearest.name}
            </button>
          </p>
          <div className="score" aria-hidden="true">
            <div className="score-fill" style={{ width: `${Math.max(0, topic.similarity) * 100}%` }} />
            <div className="score-mark" style={{ left: `${threshold * 100}%` }} />
          </div>
          <p className="hint">
            It scored {topic.similarity.toFixed(3)}. {parent ? "That meets" : "That is below"} the{" "}
            {threshold.toFixed(2)} needed, so it {parent ? "joined that topic" : "became a main topic"}.
          </p>
        </>
      ) : (
        <p className="hint">It was the first topic added, so there was nothing to compare it with.</p>
      )}
    </>
  );
}