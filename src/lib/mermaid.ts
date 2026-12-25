import type {
  DiagramDirection,
  FlowGraphCopy,
  FlowNodeCopy,
  ScenarioCopy,
  ScenarioStepCopy,
} from "@/content/types";

function safeText(value: string): string {
  return value
    .replaceAll("`", "")
    .replaceAll("**", "")
    .replaceAll(";", "；")
    .replaceAll("\r", " ")
    .replaceAll("\n", " ");
}

function escapeHtml(value: string): string {
  return safeText(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** Wrap Mermaid HTML labels at word boundaries; keeps identifiers intact. */
export function wrapMermaidLabel(value: string, width = 27): string {
  const words = safeText(value).split(/\s+/).filter(Boolean);
  if (words.length <= 1) return escapeHtml(value);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (!line) {
      line = word;
    } else if (`${line} ${word}`.length > width) {
      lines.push(line);
      line = word;
    } else {
      line += ` ${word}`;
    }
  }
  if (line) lines.push(line);
  return lines.map(escapeHtml).join("<br/>");
}

const SEQUENCE_ARROWS: Record<ScenarioStepCopy["kind"], string> = {
  call: "->>",
  return: "-->>",
  commit: "-)",
  pause: "--)",
};

export function sequenceSource(scenario: ScenarioCopy): string {
  const lines = ["sequenceDiagram"];
  for (const participant of scenario.participants) {
    lines.push(`  participant ${participant.id} as ${safeText(participant.label)}`);
  }
  scenario.steps.forEach((step, index) => {
    lines.push(
      `  ${step.from}${SEQUENCE_ARROWS[step.kind]}${step.to}: ${index + 1} · ${safeText(step.arrowLabel)}`,
    );
  });
  return lines.join("\n");
}

const EDGE_ARROWS: Record<string, string> = {
  call: "-->",
  state: "-->",
  port: "-.->",
  return: "-.->",
  data: "-.->",
  merge: "==>",
  dep: "-->",
};

function toneClass(tone: FlowNodeCopy["tone"]): string {
  return `tone-${tone ?? "neutral"}`;
}

export function flowSource(flow: FlowGraphCopy, directionOverride?: DiagramDirection): string {
  const direction = directionOverride ?? flow.direction;
  const ids = new Set(flow.nodes.map((node) => node.id));
  const lines = [`flowchart ${direction}`];

  for (const node of flow.nodes) {
    lines.push(`  ${node.id}["${wrapMermaidLabel(node.label, 38)}"]:::${toneClass(node.tone)}`);
  }
  for (const edge of flow.edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) continue;
    const arrow = EDGE_ARROWS[edge.kind ?? "call"] ?? "-->";
    const label = edge.label ? `|"${wrapMermaidLabel(edge.label, 44)}"|` : "";
    lines.push(`  ${edge.from} ${arrow}${label} ${edge.to}`);
  }
  lines.push(
    "  classDef tone-neutral fill:var(--d-neutral-bg),stroke:var(--d-neutral-line),color:var(--d-ink),stroke-width:1px",
  );
  lines.push(
    "  classDef tone-model fill:var(--d-model-bg),stroke:var(--d-model-line),color:var(--d-ink),stroke-width:1px",
  );
  lines.push(
    "  classDef tone-human fill:var(--d-human-bg),stroke:var(--d-human-line),color:var(--d-ink),stroke-width:1px",
  );
  lines.push(
    "  classDef tone-commit fill:var(--d-commit-bg),stroke:var(--d-commit-line),color:var(--d-ink),stroke-width:1px",
  );
  lines.push(
    "  classDef tone-warn fill:var(--d-warn-bg),stroke:var(--d-warn-line),color:var(--d-ink),stroke-width:1px",
  );
  return lines.join("\n");
}

export function stateSource(
  transitions: ReadonlyArray<readonly [string, string]>,
  direction: DiagramDirection = "TB",
): string {
  const lines = ["stateDiagram-v2", `  direction ${direction}`];
  for (const [from, to] of transitions) lines.push(`  ${from} --> ${to}`);
  return lines.join("\n");
}

/** Human-readable sequence for the <details> fallback. */
export function sequenceText(scenario: ScenarioCopy): string[] {
  return scenario.steps.map((step) => `${step.from} → ${step.to}: ${step.arrowLabel}`);
}

export function flowText(flow: FlowGraphCopy): string[] {
  const labels = Object.fromEntries(flow.nodes.map((node) => [node.id, node.label]));
  return flow.edges.map((edge) => {
    const arrow = edge.kind === "return" || edge.kind === "port" || edge.kind === "data" ? "-.->" : "→";
    return `${labels[edge.from] ?? edge.from} ${arrow} ${labels[edge.to] ?? edge.to}${edge.label ? ` · ${edge.label}` : ""}`;
  });
}
