import { snapshot } from "@/content";
import { useLocale } from "@/lib/locale";
import { formatNumber } from "@/lib/format";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";
import { StatusBadge } from "./StatusBadge";

function snapshotRows(locale: "zh" | "en") {
  const { metrics } = snapshot;
  return [
    { value: `${metrics.productionCrates} + ${metrics.testCrates}`, key: "crates" as const },
    { value: formatNumber(metrics.rustFiles, locale), key: "rustFiles" as const },
    { value: formatNumber(metrics.rustLines, locale), key: "rustLines" as const },
    { value: formatNumber(metrics.testAnnotations, locale), key: "testAnnotations" as const },
    { value: String(metrics.tlaModels), key: "tlaModels" as const },
    { value: String(metrics.ciJobs), key: "ciJobs" as const },
    { value: String(metrics.eventKinds), key: "eventKinds" as const },
    { value: `${metrics.regularTools} + ${metrics.controlPlaneTools}`, key: "tools" as const },
  ];
}

export function EvidenceSection() {
  const { content, locale } = useLocale();
  const { evidence } = content;
  const { ui } = content;

  return (
    <SectionShell id="evidence" header={evidence.header}>
      <div className="evidence-top">
        <div className="legend-card">
          <h3 className="module-title">{evidence.legend.title}</h3>
          <p className="module-body">{evidence.legend.body}</p>
          <ul className="status-legend">
            {evidence.legend.items.map((item) => (
              <li key={item.status}>
                <StatusBadge status={item.status} ui={ui} />
                <span>
                  <InlineText text={item.description} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="snapshot-card snapshot-card--evidence">
          <div className="snapshot-card__head">
            <h3>{evidence.snapshot.title}</h3>
            <span className="source-seal">SCAN / {snapshot.source.shortCommit}</span>
          </div>
          <dl className="snapshot-grid">
            {snapshotRows(locale).map((stat) => (
              <div key={stat.key}>
                <dt>{evidence.snapshot.labels[stat.key]}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          <p className="snapshot-card__note">
            <InlineText text={evidence.snapshot.note} />
          </p>
        </div>
      </div>

      <div className="tests-module">
        <div className="module-head">
          <h3 className="module-title">{evidence.tests.title}</h3>
          <p className="module-body">
            <InlineText text={evidence.tests.description} />
          </p>
        </div>
        <div className="tests-grid">
          {evidence.tests.items.map((item, index) => (
            <article key={item.title} className="test-card">
              <div className="test-card__top">
                <span className="test-card__number">0{index + 1}</span>
                <span className="mono-label">{item.label}</span>
              </div>
              <h4>{item.title}</h4>
              <p>
                <InlineText text={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="proof-grid">
        <div className="proof-card">
          <div className="module-head">
            <h3 className="module-title">{evidence.formal.title}</h3>
            <p className="module-body">
              <InlineText text={evidence.formal.description} />
            </p>
          </div>
          <div className="proof-chips">
            {snapshot.tlaModels.map((model) => (
              <code key={model}>{model.replace(/\.tla$/, "")}</code>
            ))}
          </div>
          <p className="module-note">
            <InlineText text={evidence.formal.note} />
          </p>
        </div>
        <div className="proof-card">
          <div className="module-head">
            <h3 className="module-title">{evidence.ci.title}</h3>
            <p className="module-body">
              <InlineText text={evidence.ci.description} />
            </p>
          </div>
          <div className="proof-chips">
            {snapshot.ciJobNames.map((job) => (
              <code key={job}>{job}</code>
            ))}
          </div>
          <p className="module-note">
            <InlineText text={evidence.ci.note} />
          </p>
        </div>
      </div>

      <div className="limits-module limits-module--evidence">
        <div className="module-head">
          <h3 className="module-title">{evidence.limits.title}</h3>
          <p className="module-body">
            <InlineText text={evidence.limits.description} />
          </p>
        </div>
        <div className="limits-grid limits-grid--two">
          {evidence.limits.items.map((item) => (
            <article key={item.title}>
              <h4>{item.title}</h4>
              <p>
                <InlineText text={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="reserved-module">
        <div className="module-head">
          <h3 className="module-title">{evidence.reserved.title}</h3>
          <p className="module-body">
            <InlineText text={evidence.reserved.description} />
          </p>
        </div>
        <div className="reserved-grid">
          {evidence.reserved.items.map((item) => (
            <article key={item.name}>
              <StatusBadge status="reserved" ui={ui} />
              <h4>
                <code>{item.name}</code>
              </h4>
              <p>
                <InlineText text={item.body} />
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="sources-module">
        <div className="module-head">
          <h3 className="module-title">{evidence.sources.title}</h3>
          <p className="module-body">
            <InlineText text={evidence.sources.description} />
          </p>
        </div>
        <div className="source-links source-links--static">
          {evidence.sources.items.map((item) => (
            <div className="source-link" key={item.label}>
              <span>
                <strong>{item.label}</strong>
                <small>{item.body}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
