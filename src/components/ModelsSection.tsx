import { Check, X } from "lucide-react";
import { useLocale } from "@/lib/locale";
import { flowSource, flowText } from "@/lib/mermaid";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";
import { SectionShell } from "./SectionShell";

export function ModelsSection() {
  const { content } = useLocale();
  const { models } = content;
  const { context, budget, providers, retry, usage } = models;

  return (
    <SectionShell id="models" header={models.header}>
      <div className="context-module">
        <div className="module-head">
          <h3 className="module-title">{context.title}</h3>
          <p className="module-body">
            <InlineText text={context.description} />
          </p>
        </div>
        <div className="flow-split flow-split--context">
          <DiagramFrame
            title={context.title}
            textAlt={flowText(context.flow)}
            hideTitle
          >
            <MermaidDiagram
              source={flowSource(context.flow)}
              ariaLabel={`${context.title} — flowchart`}
            />
          </DiagramFrame>
          <div className="flow-split__aside">
            <ul className="dot-list">
              {context.bullets.map((bullet) => (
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

      <div className="budget-strip">
        <h3 className="module-title">{budget.title}</h3>
        <dl>
          {budget.items.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd className="stat-value">{item.value}</dd>
              <dd className="stat-note">
                <InlineText text={item.note} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="providers-module">
        <div className="module-head">
          <h3 className="module-title">{providers.title}</h3>
          <p className="module-body">
            <InlineText text={providers.description} />
          </p>
        </div>
        <div className="provider-cards">
          {providers.cards.map((card, index) => (
            <article key={card.name} className="provider-card">
              <div className="provider-card__top">
                <span className="provider-card__index">0{index + 1}</span>
                <span className="provider-card__tag">{card.tag}</span>
              </div>
              <h4>{card.name}</h4>
              <p>
                <InlineText text={card.body} />
              </p>
            </article>
          ))}
        </div>
        <div className="callout callout--plain">
          <p>
            <InlineText text={providers.port} />
          </p>
        </div>
        <p className="module-note">
          <InlineText text={providers.unsupported} />
        </p>
      </div>

      <div className="retry-module">
        <div className="module-head">
          <h3 className="module-title">{retry.title}</h3>
          <p className="module-body">
            <InlineText text={retry.description} />
          </p>
        </div>
        <div className="retry-grid">
          <article className="retry-lane retry-lane--yes">
            <h4>
              <Check size={17} aria-hidden="true" />
              {retry.retryTitle}
            </h4>
            <ul>
              {retry.retryItems.map((item) => (
                <li key={item}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          </article>
          <article className="retry-lane retry-lane--no">
            <h4>
              <X size={17} aria-hidden="true" />
              {retry.noRetryTitle}
            </h4>
            <ul>
              {retry.noRetryItems.map((item) => (
                <li key={item}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          </article>
        </div>
        <p className="module-note">
          <InlineText text={retry.note} />
        </p>
      </div>

      <div className="usage-module">
        <h3 className="module-title">{usage.title}</h3>
        <div className="usage-grid">
          {usage.items.map((item) => (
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
