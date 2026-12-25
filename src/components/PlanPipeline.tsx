import { X } from "lucide-react";
import type { FlowGraphCopy, Tone } from "@/content/types";
import { useLocale } from "@/lib/locale";
import { flowSource, flowText } from "@/lib/mermaid";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";

const STAGE_TONES: Tone[] = ["model", "warn", "human", "neutral", "commit"];

export function PlanPipeline() {
  const { content } = useLocale();
  const { plan } = content.execution;

  const flow: FlowGraphCopy = {
    direction: "LR",
    nodes: plan.stages.map((stage, index) => ({
      id: stage.id,
      label: stage.flowLabel,
      tone: STAGE_TONES[index] ?? "neutral",
    })),
    edges: plan.stages.slice(1).map((stage, index) => ({
      from: plan.stages[index]?.id ?? "",
      to: stage.id,
      kind: "call" as const,
    })),
  };

  return (
    <div className="plan-module">
      <div className="module-head">
        <h3 className="module-title">{plan.title}</h3>
        <p className="module-body">
          <InlineText text={plan.description} />
        </p>
      </div>

      <DiagramFrame
        title={plan.title}
        textAlt={flowText(flow)}
        hideTitle
      >
        <MermaidDiagram
          source={flowSource(flow)}
          ariaLabel={`${plan.title} — flowchart`}
        />
      </DiagramFrame>

      <ol className="plan-stages">
        {plan.stages.map((stage, index) => (
          <li key={stage.id} className="plan-stage" data-tone={STAGE_TONES[index] ?? "neutral"}>
            <div className="plan-stage__top">
              <span className="plan-stage__number">0{index + 1}</span>
              <span className="plan-stage__flow">{stage.flowLabel}</span>
            </div>
            <h4>{stage.title}</h4>
            <p>
              <InlineText text={stage.body} />
            </p>
          </li>
        ))}
      </ol>

      <div className="two-col two-col--plan">
        <div className="module module--wash">
          <h3 className="module-title">{plan.guardrails.title}</h3>
          <ul className="x-list">
            {plan.guardrails.items.map((item) => (
              <li key={item}>
                <X size={15} aria-hidden="true" />
                <span>
                  <InlineText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="module gate-card">
          <span className="mono-label">COMPLETION GATE</span>
          <h3 className="module-title">{plan.gate.title}</h3>
          <p className="module-body">
            <InlineText text={plan.gate.body} />
          </p>
          <ul className="gate-list">
            {plan.gate.items.map((item) => (
              <li key={item}>
                <InlineText text={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
