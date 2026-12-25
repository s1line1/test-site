import { useEffect, useMemo, useRef } from "react";
import dagre from "@dagrejs/dagre";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import clsx from "clsx";
import type { DiagramDirection, EdgeKind, Tone } from "@/content/types";

export interface GraphNodeModel {
  id: string;
  label: string;
  tag?: string;
  tone?: Tone;
  selected?: boolean;
}

export interface GraphEdgeModel {
  from: string;
  to: string;
  label?: string;
  kind?: EdgeKind;
}

type GraphNodeData = {
  label: string;
  tag?: string;
  tone: Tone;
  selected: boolean;
  direction: DiagramDirection;
};

type GraphNode = Node<GraphNodeData, "graphNode">;

const EDGE_COLORS: Record<EdgeKind, string> = {
  call: "var(--graph-call)",
  port: "var(--graph-port)",
  state: "var(--graph-state)",
  data: "var(--graph-data)",
  return: "var(--graph-return)",
  merge: "var(--graph-merge)",
  dep: "var(--graph-dep)",
};

const EDGE_DASH: Partial<Record<EdgeKind, string>> = {
  port: "5 5",
  data: "5 5",
  return: "5 5",
};

function GraphNodeView({ data }: NodeProps<GraphNode>) {
  const horizontal = data.direction === "LR";
  return (
    <div
      className={clsx(
        "graph-node",
        `graph-node--${data.tone}`,
        data.selected && "is-selected",
      )}
    >
      <Handle
        type="target"
        position={horizontal ? Position.Left : Position.Top}
        isConnectable={false}
      />
      {data.tag ? <span className="graph-node__tag">{data.tag}</span> : null}
      <span className="graph-node__label">{data.label}</span>
      <Handle
        type="source"
        position={horizontal ? Position.Right : Position.Bottom}
        isConnectable={false}
      />
    </div>
  );
}

const nodeTypes = { graphNode: GraphNodeView };

function layoutGraph(
  nodes: GraphNodeModel[],
  edges: GraphEdgeModel[],
  direction: DiagramDirection,
  nodeWidth: number,
  nodeHeight: number,
): GraphNode[] {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: direction,
    nodesep: direction === "LR" ? 26 : 22,
    ranksep: direction === "LR" ? 66 : 38,
    marginx: 12,
    marginy: 12,
    ranker: "network-simplex",
  });
  for (const node of nodes) graph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  for (const edge of edges) graph.setEdge(edge.from, edge.to);
  dagre.layout(graph);

  return nodes.map((node) => {
    const point = graph.node(node.id) as { x: number; y: number } | undefined;
    const x = (point?.x ?? 0) - nodeWidth / 2;
    const y = (point?.y ?? 0) - nodeHeight / 2;
    return {
      id: node.id,
      type: "graphNode",
      position: { x, y },
      style: { width: nodeWidth, height: nodeHeight },
      data: {
        label: node.label,
        tag: node.tag,
        tone: node.tone ?? "neutral",
        selected: Boolean(node.selected),
        direction,
      },
      draggable: false,
      connectable: false,
      selectable: false,
      focusable: false,
    };
  });
}

export function GraphCanvas({
  nodes,
  edges,
  direction,
  flowId,
  nodeWidth = 206,
  nodeHeight = 78,
  height = 520,
  onNodeSelect,
  allowPan = true,
  showEdgeLabels = true,
  minWidth,
  ariaLabel,
}: {
  nodes: GraphNodeModel[];
  edges: GraphEdgeModel[];
  direction: DiagramDirection;
  flowId: string;
  nodeWidth?: number;
  nodeHeight?: number;
  height?: number;
  onNodeSelect?: (id: string) => void;
  allowPan?: boolean;
  showEdgeLabels?: boolean;
  minWidth?: number;
  ariaLabel: string;
}) {
  const refitTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(refitTimer.current);
    },
    [],
  );

  const layoutNodes = useMemo(
    () => layoutGraph(nodes, edges, direction, nodeWidth, nodeHeight),
    [nodes, edges, direction, nodeWidth, nodeHeight],
  );

  const layoutEdges = useMemo<Edge[]>(
    () =>
      edges.map((edge, index) => {
        const kind = edge.kind ?? "call";
        const color = EDGE_COLORS[kind];
        const dash = EDGE_DASH[kind];
        return {
          id: `${flowId}-${edge.from}-${edge.to}-${index}`,
          source: edge.from,
          target: edge.to,
          type: "smoothstep",
          label: showEdgeLabels && edge.label ? edge.label : undefined,
          labelStyle: { fill: "var(--ink-2)", fontSize: 11, fontFamily: "var(--font-mono)" },
          labelBgStyle: { fill: "var(--diagram-bg)", fillOpacity: 0.94 },
          labelBgPadding: [5, 2],
          labelBgBorderRadius: 2,
          style: {
            stroke: color,
            strokeWidth: kind === "dep" ? 1.1 : 1.5,
            strokeDasharray: dash,
            opacity: kind === "dep" ? 0.7 : 0.95,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 17,
            height: 17,
            color,
          },
        };
      }),
    [edges, flowId, showEdgeLabels],
  );

  return (
    <div
      className="graph-canvas"
      id={`${flowId}-host`}
      style={{ height, minWidth }}
      role="group"
      aria-label={ariaLabel}
    >
      <ReactFlow
        id={flowId}
        nodes={layoutNodes}
        edges={layoutEdges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.14, maxZoom: 1.05 }}
        minZoom={0.35}
        maxZoom={1.8}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        zoomOnPinch={allowPan}
        panOnDrag={allowPan}
        panOnScroll={false}
        preventScrolling={!allowPan}
        onNodeClick={(_, node) => onNodeSelect?.(node.id)}
        onInit={(instance) => {
          // React Flow's initial fit can run before a min-width scroll canvas settles.
          // Refit once after layout so touch layouts start readable instead of zoomed far out.
          window.clearTimeout(refitTimer.current);
          refitTimer.current = window.setTimeout(() => {
            void instance.fitView({ padding: 0.14, maxZoom: 1.05 });
          }, 140);
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="var(--graph-dots)"
        />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
    </div>
  );
}
