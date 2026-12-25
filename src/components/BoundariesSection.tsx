import {
  FileText,
  Globe,
  PencilLine,
  Terminal,
  TriangleAlert,
  X,
} from "lucide-react";
import { TOOL_TRANSITIONS } from "@/content/shared";
import { useLocale } from "@/lib/locale";
import { stateSource } from "@/lib/mermaid";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";
import { SectionShell } from "./SectionShell";

const TOOL_ICONS = {
  Read: FileText,
  Write: PencilLine,
  Bash: Terminal,
  web_search: Globe,
} as const;

export function BoundariesSection() {
  const { content } = useLocale();
  const { boundaries } = content;
  const { ui } = content;

  return (
    <SectionShell id="boundaries" header={boundaries.header}>
      <div className="gates-module">
        <div className="module-head">
          <h3 className="module-title">{boundaries.gates.title}</h3>
          <p className="module-body">
            <InlineText text={boundaries.gates.description} />
          </p>
        </div>
        <div className="gates-grid">
          {boundaries.gates.items.map((gate) => (
            <article className="gate-card" key={gate.number}>
              <div className="gate-card__top">
                <span className="gate-card__number">{gate.number}</span>
                <span className="gate-card__rule" aria-hidden="true" />
              </div>
              <h4>{gate.title}</h4>
              <p>
                <InlineText text={gate.body} />
              </p>
              <div className="gate-card__limit">
                <span className="mono-label">{ui.limitLabel}</span>
                <p>
                  <InlineText text={gate.limit} />
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="tools-module">
        <div className="module-head">
          <h3 className="module-title">{boundaries.tools.title}</h3>
          <p className="module-body">
            <InlineText text={boundaries.tools.description} />
          </p>
        </div>
        <div className="tools-grid">
          {boundaries.tools.items.map((tool) => {
            const Icon = TOOL_ICONS[tool.name as keyof typeof TOOL_ICONS];
            return (
              <article className="tool-card" key={tool.name}>
                <div className="tool-card__head">
                  <div className="tool-card__icon">
                    {Icon ? <Icon size={18} aria-hidden="true" /> : null}
                  </div>
                  <div>
                    <h4 className="tool-card__name">{tool.name}</h4>
                    <p className="tool-card__tag">{tool.tag}</p>
                  </div>
                </div>
                <p className="tool-card__body">
                  <InlineText text={tool.body} />
                </p>
                <div className="tool-card__constraints">
                  <p className="mono-label">{boundaries.tools.constraintsLabel}</p>
                  <ul>
                    {tool.constraints.map((constraint) => (
                      <li key={constraint}>{constraint}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="control-module">
        <div className="control-card">
          <div className="module-head">
            <h3 className="module-title">{boundaries.control.title}</h3>
            <p className="module-body">
              <InlineText text={boundaries.control.body} />
            </p>
          </div>
          <div className="control-groups">
            {boundaries.control.groups.map((group) => (
              <div key={group.label}>
                <p className="mono-label">{group.label}</p>
                <div className="control-names">
                  {group.names.map((name) => (
                    <code key={name}>{name}</code>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="module-note">
            <InlineText text={boundaries.control.note} />
          </p>
        </div>
      </div>

      <div className="approval-module">
        <div className="module-head">
          <h3 className="module-title">{boundaries.approval.title}</h3>
          <p className="module-body">
            <InlineText text={boundaries.approval.description} />
          </p>
        </div>
        <DiagramFrame
          title={boundaries.approval.title}
          textAlt={TOOL_TRANSITIONS.map(([from, to]) => `${from} → ${to}`)}
          hideTitle
        >
          <MermaidDiagram
            source={stateSource(TOOL_TRANSITIONS, "TB")}
            ariaLabel={`${boundaries.approval.title} — state diagram`}
          />
        </DiagramFrame>
        <div className="approval-notes">
          <ul className="dot-list">
            {boundaries.approval.notes.map((note) => (
              <li key={note}>
                <span aria-hidden="true" />
                <p>
                  <InlineText text={note} />
                </p>
              </li>
            ))}
          </ul>
          <div className="callout callout--warn">
            <p>
              <InlineText text={boundaries.approval.boundary} />
            </p>
          </div>
        </div>
      </div>

      <div className="non-guarantees">
        <div className="non-guarantees__head">
          <TriangleAlert size={20} aria-hidden="true" />
          <div>
            <h3 className="module-title">{boundaries.nonGuarantees.title}</h3>
            <p className="module-body">{boundaries.nonGuarantees.body}</p>
          </div>
        </div>
        <ul className="x-list x-list--wide">
          {boundaries.nonGuarantees.items.map((item) => (
            <li key={item}>
              <X size={15} aria-hidden="true" />
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="callout callout--policy">
        <span className="mono-label">PRODUCTION ASSEMBLY</span>
        <h3>{boundaries.policy.title}</h3>
        <p>
          <InlineText text={boundaries.policy.body} />
        </p>
      </div>
    </SectionShell>
  );
}
