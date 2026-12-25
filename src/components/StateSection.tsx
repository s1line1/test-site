import * as Tabs from "@radix-ui/react-tabs";
import { snapshot } from "@/content";
import type { PersistencePanelCopy } from "@/content/types";
import { useLocale } from "@/lib/locale";
import { flowSource, flowText } from "@/lib/mermaid";
import { toSnakeCase } from "@/lib/format";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";
import { SectionShell } from "./SectionShell";

export function StateSection() {
  const { content } = useLocale();
  const { state } = content;

  return (
    <SectionShell id="state" header={state.header}>
      <div className="persistence-module">
        <div className="module-head">
          <h3 className="module-title">{state.persistence.title}</h3>
          <p className="module-body">
            <InlineText text={state.persistence.description} />
          </p>
        </div>
        <Tabs.Root defaultValue={state.persistence.panels[0]?.id}>
          <Tabs.List className="segmented segmented--on-paper" aria-label={state.persistence.tabLabel}>
            {state.persistence.panels.map((panel) => (
              <Tabs.Trigger key={panel.id} value={panel.id}>
                {panel.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {state.persistence.panels.map((panel) => (
            <Tabs.Content key={panel.id} value={panel.id}>
              <PersistencePanel panel={panel} />
            </Tabs.Content>
          ))}
        </Tabs.Root>
        <p className="module-note">
          <InlineText text={state.persistence.note} />
        </p>
      </div>

      <div className="dual-module">
        <div className="module-head">
          <h3 className="module-title">{state.dual.title}</h3>
          <p className="module-body">
            <InlineText text={state.dual.description} />
          </p>
        </div>
        <div className="dual-cards">
          {(["jsonl", "sqlite"] as const).map((key) => {
            const column = state.dual.columns[key];
            return (
              <article className={`dual-card dual-card--${key}`} key={key}>
                <span className="dual-card__tag">{column.tag}</span>
                <h4>{column.title}</h4>
                <p>
                  <InlineText text={column.body} />
                </p>
              </article>
            );
          })}
        </div>
        <div className="table-scroll" role="region" aria-label={state.dual.title} tabIndex={0}>
          <table className="dual-table">
            <thead>
              <tr>
                <th scope="col" aria-label="—" />
                <th scope="col">{state.dual.columns.jsonl.title}</th>
                <th scope="col">{state.dual.columns.sqlite.title}</th>
              </tr>
            </thead>
            <tbody>
              {state.dual.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>
                    <InlineText text={row.jsonl} />
                  </td>
                  <td>
                    <InlineText text={row.sqlite} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="module-note">
          <InlineText text={state.dual.note} />
        </p>
      </div>

      <div className="event-vocab-grid">
        <div className="event-module">
          <div className="module-head">
            <h3 className="module-title">{state.event.title}</h3>
            <p className="module-body">
              <InlineText text={state.event.body} />
            </p>
          </div>
          <pre className="event-code" aria-label={state.event.title} tabIndex={0}>
            <code>
              <span>AgentEvent</span> {"{"}
              {"\n"}  event_id: EventId{"\n"}  sequence: u64{"\n"}  kind: EventKind{"\n"}
              {"  "}turn_id · task_id · execution_id{"\n"}  occurred_at · visibility{"\n"}
              {"  "}content: Vec&lt;ContentItem&gt;{"\n"}
              {"}"}
            </code>
          </pre>
          <dl className="event-fields">
            {state.event.fields.map((field) => (
              <div key={field.name}>
                <dt>
                  <code>{field.name}</code>
                </dt>
                <dd>
                  <InlineText text={field.description} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="module-note">
            <InlineText text={state.event.note} />
          </p>
        </div>

        <div className="vocab-module">
          <h3 className="module-title">{state.vocabulary.title}</h3>
          <p className="module-body">
            <InlineText text={state.vocabulary.body} />
          </p>
          <div className="event-chips" aria-label={state.vocabulary.title}>
            {snapshot.eventKinds.map((kind, index) => (
              <code key={kind} className={`event-chip event-chip--${index % 4}`}>
                {toSnakeCase(kind)}
              </code>
            ))}
          </div>
          <p className="module-note">
            <InlineText text={state.vocabulary.note} />
          </p>
        </div>
      </div>

      <div className="limits-module">
        <h3 className="module-title">{state.limits.title}</h3>
        <div className="limits-grid">
          {state.limits.items.map((item) => (
            <article key={item.title}>
              <h4>{item.title}</h4>
              <p>
                <InlineText text={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function PersistencePanel({ panel }: { panel: PersistencePanelCopy }) {
  const source = flowSource(panel.flow);

  return (
    <div className="persistence-panel">
      <p className="module-body persistence-panel__body">
        <InlineText text={panel.body} />
      </p>
      <div className="flow-split">
        <DiagramFrame title={panel.title} textAlt={flowText(panel.flow)}>
          <MermaidDiagram
            source={source}
            ariaLabel={`${panel.title} — flowchart`}
          />
        </DiagramFrame>
        <div className="flow-split__aside">
          <ul className="dot-list">
            {panel.bullets.map((bullet) => (
              <li key={bullet}>
                <span aria-hidden="true" />
                <p>
                  <InlineText text={bullet} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
