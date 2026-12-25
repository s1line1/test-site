import { useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Maximize2 } from "lucide-react";
import {
  RUNTIME_NODE_LABELS,
  RUNTIME_NODE_TONES,
} from "@/content/graphs";
import { useLocale } from "@/lib/locale";
import { useCoarsePointer } from "@/lib/hooks";
import { AppDialog } from "./AppDialog";
import { GraphCanvas, type GraphEdgeModel, type GraphNodeModel } from "./GraphCanvas";
import { InlineText } from "./InlineText";

type View = "runtime" | "crates";
type EdgeKey = "call" | "port" | "state" | "data" | "dep";

export function SystemMap() {
  const { content } = useLocale();
  const graph = content.architecture.graph;
  const [view, setView] = useState<View>("runtime");

  return (
    <div className="graph-module">
      <div className="graph-module__intro">
        <h3 className="module-title">{graph.title}</h3>
        <p className="module-body">
          <InlineText text={graph.description} />
        </p>
      </div>
      <Tabs.Root value={view} onValueChange={(value) => setView(value as View)}>
        <div className="graph-toolbar">
          <Tabs.List className="segmented" aria-label={graph.title}>
            <Tabs.Trigger value="runtime">{graph.runtimeTab}</Tabs.Trigger>
            <Tabs.Trigger value="crates">{graph.cratesTab}</Tabs.Trigger>
          </Tabs.List>
          <p className="graph-toolbar__hint">
            <InlineText text={view === "runtime" ? graph.runtimeHint : graph.cratesHint} />
          </p>
        </div>
        <Tabs.Content value="runtime" className="graph-tab">
          <ArchitectureGraph view="runtime" />
        </Tabs.Content>
        <Tabs.Content value="crates" className="graph-tab">
          <ArchitectureGraph view="crates" />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}

function ArchitectureGraph({ view }: { view: View }) {
  const { content } = useLocale();
  const { ui } = content;
  const graph = content.architecture.graph;
  const coarse = useCoarsePointer();
  const isRuntime = view === "runtime";
  const defaultId = isRuntime ? "orch" : "agent-app";
  const [selectedId, setSelectedId] = useState(defaultId);
  const [fullscreen, setFullscreen] = useState(false);

  const { nodes, edges } = useMemo(() => {
    if (isRuntime) {
      return {
        nodes: Object.entries(graph.runtimeNodes).map(([id, node]) => ({
          id,
          label: RUNTIME_NODE_LABELS[id] ?? id,
          tag: node.tag,
          tone: RUNTIME_NODE_TONES[id] ?? "neutral",
        })),
        edges: graph.runtimeEdges.map((edge) => ({
          from: edge.from,
          to: edge.to,
          label: edge.label,
          kind: edge.kind,
        })),
      };
    }
    return {
      nodes: Object.entries(graph.crateNodes).map(([id, node]) => ({
        id,
        label: id,
        tag: node.tag,
        tone: "neutral" as const,
      })),
      edges: graph.crateEdges.map((edge) => ({
        from: edge.from,
        to: edge.to,
        label: edge.label,
        kind: edge.kind,
      })),
    };
  }, [graph, isRuntime]);

  const selectedNode = nodes.find((node) => node.id === selectedId) ?? nodes[0];
  const runtimeDetail = isRuntime ? graph.runtimeNodes[selectedId] : undefined;
  const crateDetail = !isRuntime ? graph.crateNodes[selectedId] : undefined;
  const selectedEdges = edges.filter(
    (edge) => edge.from === selectedId || edge.to === selectedId,
  );
  const legendKeys: EdgeKey[] = isRuntime ? ["call", "port", "state", "data"] : ["dep"];
  const graphLabel = `${graph.title} — ${isRuntime ? graph.runtimeTab : graph.cratesTab}`;
  const graphHeight = isRuntime ? (coarse ? 600 : 800) : coarse ? 500 : 560;

  const nodeModels: GraphNodeModel[] = nodes.map((node) => ({
    ...node,
    selected: node.id === selectedNode?.id,
  }));
  const edgeModels: GraphEdgeModel[] = edges;

  return (
    <div className="architecture-graph">
      <div className="graph-legend" aria-label={isRuntime ? graph.runtimeHint : graph.cratesHint}>
        {legendKeys.map((key) => (
          <span key={key} className="graph-legend__item">
            <span className={`graph-legend__line graph-legend__line--${key}`} aria-hidden="true" />
            {graph.legend[key]}
          </span>
        ))}
        <span className="graph-legend__hint">{coarse ? ui.mobileGraphHint : ui.graphZoomHint}</span>
      </div>

      <div className="graph-stage">
        <div className="graph-stage__scroll" tabIndex={0}>
          <GraphCanvas
            flowId={`system-map-${view}-inline`}
            nodes={nodeModels}
            edges={edgeModels}
            direction="TB"
            nodeWidth={isRuntime ? (coarse ? 168 : 190) : coarse ? 160 : 172}
            nodeHeight={isRuntime ? (coarse ? 64 : 72) : coarse ? 60 : 64}
            height={graphHeight}
            minWidth={coarse ? (isRuntime ? 760 : 660) : undefined}
            allowPan={!coarse}
            showEdgeLabels={false}
            onNodeSelect={setSelectedId}
            ariaLabel={graphLabel}
          />
        </div>
        <button
          type="button"
          className="frame-button graph-stage__expand"
          onClick={() => setFullscreen(true)}
          aria-label={`${ui.expandDiagram}: ${graphLabel}`}
        >
          <Maximize2 size={14} aria-hidden="true" />
          <span>{ui.expandDiagram}</span>
        </button>
      </div>

      <div className="graph-access">
        <p className="mono-label">{graph.nodeListLabel}</p>
        <div className="node-picker" role="group" aria-label={graph.nodeListLabel}>
          {nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              aria-pressed={node.id === selectedNode?.id}
              onClick={() => setSelectedId(node.id)}
            >
              <span className="node-picker__dot" data-tone={node.tone} aria-hidden="true" />
              {node.label}
            </button>
          ))}
        </div>
      </div>

      <div className="node-detail" aria-live="polite">
        {selectedNode && (runtimeDetail || crateDetail) ? (
          <>
            <div className="node-detail__meta">
              <span className="mono-label">{selectedNode.tag}</span>
              {runtimeDetail ? (
                <span className="source-seal">RUNTIME</span>
              ) : (
                <span className="source-seal">CARGO</span>
              )}
            </div>
            <h4 className="node-detail__title">{selectedNode.label}</h4>
            <p className="node-detail__body">
              <InlineText text={(runtimeDetail ?? crateDetail)?.body ?? ""} />
            </p>
            {runtimeDetail ? (
              <>
                <div className="detail-block">
                  <p className="detail-block__label">{graph.ownsLabel}</p>
                  <ul className="detail-tags">
                    {runtimeDetail.owns.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="detail-block detail-block--boundary">
                  <p className="detail-block__label">{graph.boundaryLabel}</p>
                  <p>
                    <InlineText text={runtimeDetail.boundary} />
                  </p>
                </div>
              </>
            ) : null}
            {selectedEdges.length ? (
              <div className="detail-block">
                <p className="detail-block__label">{ui.connectionsLabel}</p>
                <ul className="node-connections">
                  {selectedEdges.map((edge) => {
                    const outgoing = edge.from === selectedId;
                    const other = nodes.find(
                      (node) => node.id === (outgoing ? edge.to : edge.from),
                    );
                    return (
                      <li key={`${edge.from}-${edge.to}-${edge.label}`}>
                        <span aria-hidden="true">{outgoing ? "→" : "←"}</span>
                        <span>{other?.label ?? (outgoing ? edge.to : edge.from)}</span>
                        {edge.label ? <code>{edge.label}</code> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </>
        ) : (
          <p>{graph.detailEmpty}</p>
        )}
      </div>

      <p className="graph-note">
        <InlineText text={graph.graphNote} />
      </p>

      <AppDialog
        open={fullscreen}
        onOpenChange={setFullscreen}
        title={graphLabel}
        description={isRuntime ? graph.runtimeHint : graph.cratesHint}
        ui={ui}
        className="graph-dialog"
      >
        <div className="graph-dialog__canvas">
          <GraphCanvas
            flowId={`system-map-${view}-full`}
            nodes={nodes}
            edges={edgeModels}
            direction="TB"
            nodeWidth={isRuntime ? 190 : 172}
            nodeHeight={isRuntime ? 72 : 64}
            height={Math.max(620, graphHeight)}
            allowPan
            showEdgeLabels={false}
            ariaLabel={graphLabel}
          />
        </div>
        <div className="graph-legend graph-legend--dialog">
          {legendKeys.map((key) => (
            <span key={key} className="graph-legend__item">
              <span className={`graph-legend__line graph-legend__line--${key}`} aria-hidden="true" />
              {graph.legend[key]}
            </span>
          ))}
        </div>
      </AppDialog>
    </div>
  );
}
