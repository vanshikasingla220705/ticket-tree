"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchTree, sendTicket } from "@/lib/api-client";
import { sampleTickets } from "@/lib/sample-tickets";
import { rebuildWithThreshold } from "@/lib/topic-tree";
import type { TreeResponse } from "@/lib/types";
import { ThresholdSlider } from "./threshold-slider";
import { TicketForm } from "./ticket-form";
import { TopicDetails } from "./topic-details";
import { TopicTree } from "./topic-tree";
import { TopicSearch } from "./topic-search";
export function Dashboard() {
  const [tree, setTree] = useState<TreeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
    const [samplesAdded, setSamplesAdded] = useState<number | null>(null);
  const reload = useCallback(async () => {
    try {
      setTree(await fetchTree());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const threshold = preview ?? tree?.threshold ?? 0;
  const topics = useMemo(
    () => (tree ? (preview === null ? tree.topics : rebuildWithThreshold(tree.topics, preview)) : []),
    [tree, preview],
  );
  const movedIds = useMemo(() => {
    const saved = new Map(tree?.topics.map((t) => [t.id, t.parentId]));
    return new Set(topics.filter((t) => saved.get(t.id) !== t.parentId).map((t) => t.id));
  }, [tree, topics]);
  const selected = topics.find((t) => t.id === selectedId) ?? null;
  async function addSamples() {
    try {
      for (const [i, ticket] of sampleTickets.entries()) {
        setSamplesAdded(i);
        await sendTicket(ticket.ticketId, ticket.issues);
      }
      await reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSamplesAdded(null);
    }
  }
  return (
    <div className="app">
      <header className="topbar">
        <h1>TicketTree</h1>
        <TopicSearch topics={topics} onPick={setSelectedId} />
      </header>

      <aside className="panel form-panel">
        <TicketForm onAdded={reload} />
      </aside>

      <main className="stage">
        {error && <p className="empty form-error">{error}</p>}
        {!tree && !error && <p className="empty">Loading topics…</p>}
        {tree && topics.length === 0 && (
          <div className="empty">
            <h2>No tickets yet</h2>
            <p>Add your first ticket, or start with 20 samples to see how topics group together.</p>
            <button type="button" className="primary" onClick={addSamples} disabled={samplesAdded !== null}>
              {samplesAdded === null ? "Add 20 sample tickets" : `Adding ticket ${samplesAdded + 1} of 20…`}
            </button>
          </div>
        )}        {tree && topics.length > 0 && (
          <>
            <ThresholdSlider
              value={threshold}
              saved={tree.threshold}
              rootCount={topics.filter((t) => t.parentId === null).length}
              topicCount={topics.length}
              movedCount={movedIds.size}
              isPreview={preview !== null}
              onChange={setPreview}
            />
            <TopicTree topics={topics} movedIds={movedIds} selectedId={selectedId} onSelect={setSelectedId} />
          </>
        )}
      </main>

      <aside className="panel details-panel" aria-label="Topic details">
        <TopicDetails topic={selected} topics={topics} threshold={threshold} onSelect={setSelectedId} />
      </aside>
    </div>
  );
}