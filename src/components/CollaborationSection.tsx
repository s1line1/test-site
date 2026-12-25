import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useLocale } from "@/lib/locale";
import { TASK_STATES, TASK_TRANSITIONS } from "@/content/shared";
import { stateSource } from "@/lib/mermaid";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";
import { SectionShell } from "./SectionShell";

const CollaborationExplorer = lazy(() =>
  import("./CollaborationExplorer").then((module) => ({
    default: module.CollaborationExplorer,
  })),
);

export function CollaborationSection() {
  const { content } = useLocale();
  const { collaboration } = content;
  const { ui } = content;
  const [stateView, setStateView] = useState<"diagram" | "table">("diagram");

  return (
    <SectionShell id="collaboration" header={collaboration.header}>
      <ErrorBoundary
        fallback={
          <p className="diagram-error" role="alert">
            {ui.diagramError}
          </p>
        }
      >
        <Suspense
          fallback={
            <div className="module-skeleton" role="status">
              {ui.diagramLoading}
            </div>
          }
        >
          <CollaborationExplorer />
        </Suspense>
      </ErrorBoundary>

      <div className="formula-module">
        <div className="module-head">
          <h3 className="module-title">{collaboration.formula.title}</h3>
        </div>
        <pre className="formula" tabIndex={0}>
          <code>{collaboration.formula.expression}</code>
        </pre>
        <dl className="formula-cases">
          {collaboration.formula.cases.map((item) => (
            <div key={item.kind}>
              <dt>{item.kind}</dt>
              <dd>
                <InlineText text={item.rule} />
              </dd>
            </div>
          ))}
        </dl>
        <div className="callout callout--warn">
          <p>
            <InlineText text={collaboration.formula.caveat} />
          </p>
        </div>
      </div>

      <div className="limits-strip">
        <h3 className="module-title">{collaboration.limits.title}</h3>
        <dl>
          {collaboration.limits.stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd className="stat-value">{stat.value}</dd>
              <dd className="stat-note">{stat.note}</dd>
            </div>
          ))}
        </dl>
        <p className="module-note">
          <InlineText text={collaboration.limits.note} />
        </p>
      </div>

      <div className="state-machine">
        <div className="module-head">
          <h3 className="module-title">{collaboration.stateMachine.title}</h3>
          <p className="module-body">
            <InlineText text={collaboration.stateMachine.body} />
          </p>
        </div>
        <div className="mini-switch" role="group" aria-label={collaboration.stateMachine.title}>
          <button
            type="button"
            aria-pressed={stateView === "diagram"}
            onClick={() => setStateView("diagram")}
          >
            {ui.diagramView}
          </button>
          <button
            type="button"
            aria-pressed={stateView === "table"}
            onClick={() => setStateView("table")}
          >
            {ui.textAlternative}
          </button>
        </div>
        {stateView === "diagram" ? (
          <DiagramFrame
            title={collaboration.stateMachine.title}
            textAlt={TASK_TRANSITIONS.map(([from, to]) => `${from} → ${to}`)}
            hideTitle
          >
            <MermaidDiagram
              source={stateSource(TASK_TRANSITIONS, "TB")}
              ariaLabel={`${collaboration.stateMachine.title} — state diagram`}
            />
          </DiagramFrame>
        ) : (
          <div className="transition-table" aria-label={collaboration.stateMachine.title}>
            {TASK_STATES.map((state) => (
              <div key={state}>
                <code>{state}</code>
                <span>
                  {TASK_TRANSITIONS.filter(([from]) => from === state)
                    .map(([, to]) => to)
                    .join(" · ") || "—"}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="module-note">
          <InlineText text={collaboration.stateMachine.note} />
        </p>
      </div>
    </SectionShell>
  );
}
