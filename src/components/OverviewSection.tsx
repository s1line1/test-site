import { Ban } from "lucide-react";
import { fillTemplate, snapshot } from "@/content";
import { useLocale } from "@/lib/locale";
import { formatNumber } from "@/lib/format";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";

function snapshotStats(locale: "zh" | "en") {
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

export function OverviewSection() {
  const { locale, content } = useLocale();
  const overview = content.overview;

  return (
    <SectionShell id="overview" header={overview.header}>
      <div className="findings-grid">
        {overview.findings.map((finding) => (
          <article className="finding" key={finding.number}>
            <div className="finding__number">{finding.number}</div>
            <h3 className="finding__title">{finding.title}</h3>
            <p className="finding__body">
              <InlineText text={finding.body} />
            </p>
          </article>
        ))}
      </div>

      <div className="two-col two-col--objects">
        <div className="module module--wash">
          <div className="module-head">
            <h3 className="module-title">{overview.objects.title}</h3>
            <p className="module-body">
              <InlineText text={overview.objects.body} />
            </p>
          </div>
          <ol className="object-list">
            {overview.objects.levels.map((level, index) => (
              <li className="object-row" key={level.id} data-tone={level.tone}>
                <div className="object-row__top">
                  <span className="object-row__index">0{index + 1}</span>
                  <span className="object-row__dot" aria-hidden="true" />
                  <h4>{level.label}</h4>
                  <span className="object-row__durable">{level.durable}</span>
                </div>
                <p className="object-row__role">{level.role}</p>
                <p className="object-row__note">
                  <InlineText text={level.note} />
                </p>
              </li>
            ))}
          </ol>
          <div className="inline-note">
            <span className="inline-note__label">{overview.objects.attemptLabel}</span>
            <p>
              <InlineText text={overview.objects.attemptNote} />
            </p>
          </div>
        </div>

        <div className="stack">
          <div className="module">
            <h3 className="module-title">{overview.not.title}</h3>
            <ul className="not-list">
              {overview.not.items.map((item) => (
                <li key={item}>
                  <Ban size={15} aria-hidden="true" />
                  <span>
                    <InlineText text={item} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="module-note">
              <InlineText text={overview.not.note} />
            </p>
          </div>
          <div className="snapshot-card">
            <div className="snapshot-card__head">
              <h3>{overview.snapshot.title}</h3>
              <span className="source-seal">SCAN / {snapshot.source.shortCommit}</span>
            </div>
            <dl className="snapshot-grid">
              {snapshotStats(locale).map((stat) => (
                <div key={stat.key}>
                  <dt>{overview.snapshot.labels[stat.key]}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
            <p className="snapshot-card__note">
              <InlineText
                text={fillTemplate(overview.snapshot.note, {
                  shortCommit: snapshot.source.shortCommit,
                })}
              />
            </p>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
