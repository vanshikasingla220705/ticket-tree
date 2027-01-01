"use client";

import { useState } from "react";
import type { TopicNode } from "@/lib/types";

export function TopicSearch({ topics, onPick }: { topics: TopicNode[]; onPick: (id: number) => void }) {
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const matches = text ? topics.filter((t) => t.name.toLowerCase().includes(text)).slice(0, 8) : [];

  function pick(id: number) {
    onPick(id);
    setQuery("");
  }

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (matches[0]) pick(matches[0].id);
      }}
    >
      < input
        type="search"
        aria-label="Search topics"
        placeholder="Search topics"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setQuery("")}
      />
      {text && (
        <ul className="search-results">
          {matches.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => pick(t.id)}>
                <span>{t.name}</span>
                <span className="stub">{t.totalTickets}</span>
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="hint">No topic contains “{query.trim()}”.</li>}
        </ul>
      )}
    </form>
  );
}