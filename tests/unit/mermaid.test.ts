import { describe, expect, it } from "vitest";
import { fillTemplate } from "@/content";
import { siteCopy } from "@/content";
import { TASK_TRANSITIONS } from "@/content/shared";
import {
  flowSource,
  flowText,
  sequenceSource,
  sequenceText,
  stateSource,
  wrapMermaidLabel,
} from "@/lib/mermaid";
import { toSnakeCase as toSnake } from "@/lib/format";

const scenario = siteCopy.zh.execution.lab.scenarios[0];

describe("Mermaid source generation", () => {
  it("numbers sequence steps once and declares every participant", () => {
    const source = sequenceSource(scenario);
    expect(source.startsWith("sequenceDiagram")).toBe(true);
    expect(source).not.toContain("autoNumber");
    for (const participant of scenario.participants) {
      expect(source).toContain(`participant ${participant.id} as ${participant.label}`);
    }
    expect(source).toContain("u->>cli: 1 · 提交消息");
    expect(source).toContain("control-)writer: 8 · close_record（一条 ControlRecord）");
    expect(sequenceText(scenario).length).toBe(scenario.steps.length);
  });

  it("wraps and escapes human labels, but preserves identifiers", () => {
    expect(wrapMermaidLabel("a short label")).toBe("a short label");
    expect(wrapMermaidLabel("one two three four five six seven", 12)).toContain("<br/>");
    expect(wrapMermaidLabel('say "hi" <now>')).toBe("say &quot;hi&quot; &lt;now&gt;");
    expect(wrapMermaidLabel("TaskHost / TurnService", 12)).toContain("TaskHost");
  });

  it("builds a flowchart with connected nodes and resolved color tokens", () => {
    const flow = siteCopy.zh.models.context.flow;
    const source = flowSource(flow);
    expect(source.startsWith("flowchart TB")).toBe(true);
    for (const node of flow.nodes) expect(source).toContain(node.id);
    expect(source).toContain("classDef tone-model");
    expect(source).toContain("-->");
    expect(flowText(flow)).toHaveLength(flow.edges.length);
  });

  it("creates a state diagram line for every legal transition", () => {
    const source = stateSource(TASK_TRANSITIONS);
    expect(source.startsWith("stateDiagram-v2")).toBe(true);
    expect(source.split("\n")).toHaveLength(TASK_TRANSITIONS.length + 2);
    expect(source).toContain("Queued --> Running");
    expect(source).toContain("Running --> HandedOff");
  });

  it("keeps formatting helpers deterministic", () => {
    expect(fillTemplate("at {shortCommit} / {missing}", { shortCommit: "abc1234" })).toBe(
      "at abc1234 / {missing}",
    );
    expect(toSnake("PlanReview")).toBe("plan_review");
    expect(toSnake("WebSearchResult")).toBe("web_search_result");
  });
});
