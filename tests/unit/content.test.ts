import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  evidenceById,
  evidenceRecords,
  siteCopy,
  snapshot,
} from "@/content";
import { SECTION_IDS } from "@/content/graphs";
import { TASK_STATES, TASK_TRANSITIONS, TOOL_STATES, TOOL_TRANSITIONS } from "@/content/shared";
import type { FlowGraphCopy, Locale, SiteCopy } from "@/content/types";

const locales: Locale[] = ["zh", "en"];

function evidenceReferences(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) evidenceReferences(item, found);
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "evidence" && Array.isArray(child)) {
        for (const id of child) if (typeof id === "string") found.add(id);
      } else {
        evidenceReferences(child, found);
      }
    }
  }
  return found;
}

function edgeKeys(edges: { from: string; to: string; kind?: string }[]): string[] {
  return edges
    .map((edge) => `${edge.from}>${edge.to}:${edge.kind ?? ""}`)
    .sort();
}

function assertFlow(flow: FlowGraphCopy, label: string) {
  const ids = new Set(flow.nodes.map((node) => node.id));
  expect(new Set(flow.nodes.map((node) => node.id)).size, label).toBe(flow.nodes.length);
  for (const edge of flow.edges) {
    expect(ids.has(edge.from), `${label}: missing edge source ${edge.from}`).toBe(true);
    expect(ids.has(edge.to), `${label}: missing edge target ${edge.to}`).toBe(true);
  }
}

function assertArchitectureShape(content: SiteCopy) {
  const graph = content.architecture.graph;
  for (const edge of graph.runtimeEdges) {
    expect(graph.runtimeNodes[edge.from], `runtime edge source ${edge.from}`).toBeTruthy();
    expect(graph.runtimeNodes[edge.to], `runtime edge target ${edge.to}`).toBeTruthy();
  }
  for (const edge of graph.crateEdges) {
    expect(graph.crateNodes[edge.from], `crate edge source ${edge.from}`).toBeTruthy();
    expect(graph.crateNodes[edge.to], `crate edge target ${edge.to}`).toBeTruthy();
  }
  expect(edgeKeys(graph.runtimeEdges)).toEqual(
    edgeKeys(siteCopy.zh.architecture.graph.runtimeEdges),
  );
  expect(edgeKeys(graph.crateEdges)).toEqual(
    edgeKeys(siteCopy.zh.architecture.graph.crateEdges),
  );
  expect(Object.keys(graph.runtimeNodes)).toEqual(
    Object.keys(siteCopy.zh.architecture.graph.runtimeNodes),
  );
  expect(Object.keys(graph.crateNodes)).toEqual(
    Object.keys(siteCopy.zh.architecture.graph.crateNodes),
  );
}

describe("site content invariants", () => {
  it("has all nine chapter anchors in order", () => {
    expect(SECTION_IDS).toHaveLength(9);
    for (const locale of locales) {
      const content = siteCopy[locale];
      for (const [i, id] of SECTION_IDS.entries()) {
        expect(content[id].header.index).toBe(String(i + 1).padStart(2, "0"));
        expect(content.nav[id].length).toBeGreaterThan(0);
      }
      for (const id of content.topNav) {
        expect(Object.keys(content.nav)).toContain(id);
      }
      expect(content.hero.traceRows.length).toBe(6);
      expect(content.overview.findings.length).toBe(6);
    }
  });

  it("keeps the bilingual structure aligned and every graph connected", () => {
    const zh = siteCopy.zh;
    const en = siteCopy.en;
    expect(zh.overview.findings.map((x) => x.number)).toEqual(en.overview.findings.map((x) => x.number));
    expect(zh.architecture.graph.runtimeEdges.length).toBe(en.architecture.graph.runtimeEdges.length);
    expect(zh.architecture.graph.crateEdges.length).toBe(en.architecture.graph.crateEdges.length);
    assertArchitectureShape(zh);
    assertArchitectureShape(en);

    for (const locale of locales) {
      const content = siteCopy[locale];
      const graph = content.architecture.graph;
      expect(graph.runtimeEdges.length).toBeGreaterThan(10);
      expect(graph.crateEdges.length).toBeGreaterThan(20);
      for (const scenario of content.execution.lab.scenarios) {
        const participantIds = new Set(scenario.participants.map((p) => p.id));
        for (const step of scenario.steps) {
          expect(participantIds.has(step.from), `${locale}/${scenario.id}: ${step.from}`).toBe(true);
          expect(participantIds.has(step.to), `${locale}/${scenario.id}: ${step.to}`).toBe(true);
        }
      }
      for (const mode of content.collaboration.explorer.modes) {
        assertFlow({ direction: mode.direction, nodes: mode.nodes, edges: mode.edges }, `${locale}/${mode.id}`);
      }
      for (const panel of content.state.persistence.panels) assertFlow(panel.flow, `${locale}/${panel.id}`);
      assertFlow(content.models.context.flow, `${locale} context flow`);
    }

    expect(zh.execution.lab.scenarios.map((s) => s.id)).toEqual(
      en.execution.lab.scenarios.map((s) => s.id),
    );
    expect(zh.collaboration.explorer.modes.map((m) => m.id)).toEqual(
      en.collaboration.explorer.modes.map((m) => m.id),
    );
    expect(zh.state.persistence.panels.map((p) => p.id)).toEqual(
      en.state.persistence.panels.map((p) => p.id),
    );
    expect(zh.boundaries.tools.items.map((t) => t.name)).toEqual(
      en.boundaries.tools.items.map((t) => t.name),
    );
    expect(zh.models.budget.items.length).toBe(en.models.budget.items.length);
  });

  it("only references evidence that exists, with a unique id and both labels", () => {
    const ids = new Set<string>();
    for (const record of evidenceRecords) {
      expect(ids.has(record.id), record.id).toBe(false);
      ids.add(record.id);
      expect(record.path.length).toBeGreaterThan(0);
      expect(record.label.zh.length).toBeGreaterThan(0);
      expect(record.label.en.length).toBeGreaterThan(0);
      expect(record.line ?? 1).toBeGreaterThan(0);
    }
    for (const locale of locales) {
      const referenced = evidenceReferences(siteCopy[locale]);
      expect(referenced.size, `${locale} has evidence references`).toBeGreaterThan(20);
      for (const id of referenced) expect(evidenceById[id], `${locale}: missing ${id}`).toBeTruthy();
    }
  });

  it("keeps baseline copy visible without exposing private-repository links", () => {
    for (const locale of locales) {
      const text = JSON.stringify(siteCopy[locale]);
      expect(text).not.toMatch(
        /github\.com\/s1line1\/agent-claude-code-rust\/(?:blob|tree)\//,
      );
      expect(text).toContain(snapshot.source.shortCommit);
    }
    expect(snapshot.metrics.eventKinds).toBe(snapshot.eventKinds.length);
    expect(snapshot.metrics.tlaModels).toBe(snapshot.tlaModels.length);
    expect(snapshot.metrics.ciJobs).toBe(snapshot.ciJobNames.length);
    expect(snapshot.metrics.regularTools).toBe(snapshot.regularTools.length);
    expect(snapshot.metrics.controlPlaneTools).toBe(snapshot.controlPlaneTools.length);
    expect(new Set(snapshot.eventKinds).size).toBe(snapshot.eventKinds.length);
    expect(snapshot.metrics.productionCrates + snapshot.metrics.testCrates).toBe(
      snapshot.metrics.workspaceMembers,
    );
  });

  it("keeps the static HTML shell free of private-repository links", () => {
    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
    expect(html).not.toMatch(
      /href=["']https:\/\/github\.com\/s1line1\/agent-claude-code-rust/,
    );
  });

  it("derives lifecycle text tables from the same shared transitions", () => {
    expect(TASK_STATES).toHaveLength(9);
    expect(TOOL_STATES).toHaveLength(10);
    for (const [from, to] of TASK_TRANSITIONS) {
      expect(TASK_STATES).toContain(from);
      expect(TASK_STATES).toContain(to);
    }
    for (const [from, to] of TOOL_TRANSITIONS) {
      expect(TOOL_STATES).toContain(from);
      expect(TOOL_STATES).toContain(to);
    }
    expect(TOOL_TRANSITIONS.filter(([from]) => from === "OutcomeUnknown")).toEqual([
      ["OutcomeUnknown", "Succeeded"],
      ["OutcomeUnknown", "Failed"],
    ]);
  });
});
