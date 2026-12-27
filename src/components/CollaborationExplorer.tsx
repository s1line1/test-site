import { useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Maximize2 } from "lucide-react";
import type { TopologyModeCopy } from "@/content/types";
import { useLocale } from "@/lib/locale";
import { useCoarsePointer } from "@/lib/hooks";
import { AppDialog } from "./AppDialog";
import { GraphCanvas } from "./GraphCanvas";
import { InlineText } from "./InlineText";

export function CollaborationExplorer() {
  const { content } = useLocale();
  const { explorer } = content.collaboration;
  const [modeId, setModeId] = useState(explorer.modes[0]?.id ?? "");

  return (
    <div className="collab-explorer">
      <div className="module-head">
        <h3 className="module-title">{explorer.title}</h3>
        <p className="module-body">{explorer.description}</p>
      </div>
      <Tabs.Root value={modeId} onValueChange={setModeId}>
        <Tabs.List className="scenario-tabs scenario-tabs--modes" aria-label={explorer.modeLabel}>
          {explorer.modes.map((mode) => (
            <Tabs.Trigger key={mode.id} value={mode.id}>
              <span>{mode.label}</span>
              <small>{mode.badge}</small>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {explorer.modes.map((mode) => (
          <Tabs.Content key={mode.id} value={mode.id} className="collab-panel">
            <TopologyPanel mode={mode} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}

function TopologyPanel({ mode }: { mode: TopologyModeCopy }) {
  const { content } = useLocale();
  const { explorer } = content.collaboration;
  const { ui } = content;
  const coarse = useCoarsePointer();
  const [fullscreen, setFullscreen] = useState(false);

  const nodes = useMemo(
    () =>
      mode.nodes.map((node) => ({
        id: node.id,
        label: node.label,
        tone: node.tone ?? "neutral",
      })),
    [mode],
  );
  const edges = mode.edges.map((edge) => ({
    from: edge.from,
    to: edge.to,
    label: edge.label,
    kind: edge.kind,
  }));
  const isWide = mode.id === "legacy-fork";
  const height = isWide ? 390 : mode.nodes.length > 3 ? 280 : 230;
  const graphLabel = `${mode.label} — ${explorer.diagramAlt}`;

  return (
    <div className="topology">
      <div className="topology__summary">
        <span className={`topology-badge topology-badge--${mode.badgeTone}`}>{mode.badge}</span>
        <p>
          <InlineText text={mode.summary} />
        </p>
      </div>
      <div className="graph-stage">
        <div className="graph-stage__scroll" tabIndex={0}>
          <GraphCanvas
            flowId={`topology-${mode.id}-inline`}
            nodes={nodes}
            edges={edges}
            direction={mode.direction}
            nodeWidth={isWide ? 158 : 190}
            nodeHeight={60}
            height={height}
            allowPan={!coarse}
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
      <div className="topology__reader">
        <div className="topology__bullets">
          <p className="mono-label">{explorer.resultLabel}</p>
          <ul className="dot-list">
            {mode.bullets.map((bullet) => (
              <li key={bullet}>
                <span aria-hidden="true" />
                <p>
                  <InlineText text={bullet} />
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="topology__caveat">
          <p className="mono-label">{explorer.caveatLabel}</p>
          <p>
            <InlineText text={mode.caveat} />
          </p>
        </div>
      </div>

      <AppDialog
        open={fullscreen}
        onOpenChange={setFullscreen}
        title={mode.label}
        description={mode.summary}
        ui={ui}
        className="graph-dialog"
      >
        <GraphCanvas
          flowId={`topology-${mode.id}-full`}
          nodes={nodes}
          edges={edges}
          direction={mode.direction}
          nodeWidth={isWide ? 158 : 190}
          nodeHeight={60}
          height={Math.max(560, height)}
          allowPan
          ariaLabel={graphLabel}
        />
      </AppDialog>
    </div>
  );
}
