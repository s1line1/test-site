import { motion, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { fillTemplate, snapshot, snapshotValues } from "@/content";
import { useLocale } from "@/lib/locale";
import { formatNumber } from "@/lib/format";
import { InlineText } from "./InlineText";

export function Hero() {
  const { locale, content } = useLocale();
  const hero = content.hero;
  const reduceMotion = useReducedMotion();
  const values = {
    ...snapshotValues,
    rustLines: formatNumber(snapshot.metrics.rustLines, locale),
    testAnnotations: formatNumber(snapshot.metrics.testAnnotations, locale),
  };

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__rules" aria-hidden="true" />
      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="hero__stamp">
            <span className="hero__stamp-dot" aria-hidden="true" />
            {fillTemplate(hero.stamp, snapshotValues)}
          </p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-line">{hero.titleLead}</span>
            <span className="hero__title-line hero__title-accent">{hero.titleAccent}</span>
          </h1>
          <p className="hero__description">
            <InlineText text={hero.description} />
          </p>
          <div className="hero__actions">
            <a className="button button--primary" href="#execution">
              {hero.primaryCta}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="hero__meta">
            {hero.meta.map((item) => (
              <div className="hero-meta__item" key={item.label}>
                <span className="hero-meta__value">
                  {fillTemplate(item.value, values)}
                </span>
                <span className="hero-meta__label">{item.label}</span>
                <span className="hero-meta__hint">{item.hint}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero__ledger-wrap">
          <div className="ledger" aria-label={hero.traceTitle}>
            <div className="ledger__top">
              <div>
                <p className="ledger__eyebrow">{hero.traceLabel}</p>
                <h2 className="ledger__title">{hero.traceTitle}</h2>
              </div>
              <span className="ledger__seal" aria-hidden="true">
                A / 01
              </span>
            </div>
            <ol className="ledger__list">
              {hero.traceRows.map((row, index) => (
                <motion.li
                  key={row.seq}
                  className="ledger__row"
                  data-tone={row.tone}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + index * 0.07, duration: 0.35, ease: "easeOut" }}
                >
                  <span className="ledger__seq">{row.seq}</span>
                  <span className="ledger__dot" aria-hidden="true" />
                  <div className="ledger__content">
                    <div className="ledger__row-top">
                      <span className="ledger__tag">{row.tag}</span>
                      {row.state ? <span className="ledger__state">{row.state}</span> : null}
                    </div>
                    <p className="ledger__row-title">{row.title}</p>
                    <p className="ledger__row-detail">
                      <InlineText text={row.detail} />
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <p className="ledger__note">{hero.traceNote}</p>
            <div className="ledger__legend">
              {hero.legend.map((item) => (
                <span key={item.tone} className="ledger__legend-item" data-tone={item.tone}>
                  <span aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="hero__foot">
          <a className="hero__scroll" href="#overview">
            <ArrowDown size={15} aria-hidden="true" />
            {hero.scrollHint}
          </a>
          <span className="hero__edition">READING COPY · {snapshot.source.shortCommit}</span>
        </div>
      </div>
    </section>
  );
}
