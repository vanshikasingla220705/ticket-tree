"use client";

import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useEffect, useMemo } from "react";
import { layoutTree } from "@/lib/topic-tree";
import type { TopicNode } from "@/lib/types";

const NODE_WIDTH = 214;
const NODE_HEIGHT = 44;
const LAYOUT = { columnWidth: 280, rowHeight: 58, rootGap: 14 };

type TopicFlowNode = Node<
  { topic: TopicNode; moved: boolean; active: boolean; onSelect: (id: number) => void },
  "topic"
>;

function TopicCard({ data }: NodeProps<TopicFlowNode>) {
  const { topic, moved, active, onSelect } = data;
  const className = ["topic", topic.parentId === null && "root", moved && "moved", active && "active"]
    .filter(Boolean)
    .join(" ");
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <button type="button" className={className} aria-pressed={active} onClick={() => onSelect(topic.id)}>
        <span className="topic-name" title={topic.name}>
          {topic.name}
        </span>
        <span className="stub" aria-label={`${topic.totalTickets} tickets`}>
          {topic.totalTickets}
        </span>
      </button>
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </>
  );
}

const nodeTypes = { topic: TopicCard };

interface Props {
  topics: TopicNode[];
  movedIds: Set<number>;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}

function Canvas({ topics, movedIds, selectedId, onSelect }: Props) {
  const { fitView, setCenter, getZoom } = useReactFlow();
  const positions = useMemo(() => layoutTree(topics, LAYOUT), [topics]);

  const nodes = useMemo<TopicFlowNode[]>(
    () =>
      topics.map((topic) => ({
        id: String(topic.id),
        type: "topic",
        position: positions.get(topic.id)!,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        data: { topic, moved: movedIds.has(topic.id), active: topic.id === selectedId, onSelect },
      })),
    [topics, positions, movedIds, selectedId, onSelect],
  );
  const edges = useMemo<Edge[]>(
    () =>
      topics
        .filter((t) => t.parentId !== null)
        .map((t) => ({
          id: `${t.parentId}-${t.id}`,
          source: String(t.parentId),
          target: String(t.id),
          type: "smoothstep",
          className: movedIds.has(t.id) ? "moved" : undefined,
        })),
    [topics, movedIds],
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => void fitView({ padding: "8%", maxZoom: 1 }));
    return () => cancelAnimationFrame(frame);
  }, [topics, fitView]);

  useEffect(() => {
    const at = selectedId === null ? undefined : positions.get(selectedId);
    if (at) {
      void setCenter(at.x + NODE_WIDTH / 2, at.y + NODE_HEIGHT / 2, { zoom: Math.max(getZoom(), 0.8) });
    }
    // Only when the selection changes. The effect above handles layout changes.
  }, [selectedId]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      minZoom={0.2}
      maxZoom={1.6}
      onPaneClick={() => onSelect(null)}
    >
      <Background gap={22} color="#c9d3cc" />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}

export function TopicTree(props: Props) {
  return (
    <div className="canvas">
      <ReactFlowProvider>
        <Canvas {...props} />
      </ReactFlowProvider>
    </div>
  );
}