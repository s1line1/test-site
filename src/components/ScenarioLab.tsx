import { useEffect, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ScenarioCopy } from "@/content/types";
import { useLocale } from "@/lib/locale";
import { sequenceSource } from "@/lib/mermaid";
import { DiagramFrame } from "./DiagramFrame";
import { InlineText } from "./InlineText";
import { MermaidDiagram } from "./MermaidDiagram";

export function ScenarioLab() {
  const { content } = useLocale();
  const { lab } = content.execution;
  const [scenarioId, setScenarioId] = useState(lab.scenarios[0]?.id ?? "");

  return (
    <div className="scenario-lab">
      <div className="module-head">
        <h3 className="module-title">{lab.title}</h3>
        <p className="module-body">
          <InlineText text={lab.description} />
        </p>
      </div>
      <Tabs.Root value={scenarioId} onValueChange={setScenarioId}>
        <Tabs.List className="scenario-tabs" aria-label={lab.scenarioLabel}>
          {lab.scenarios.map((scenario) => (
            <Tabs.Trigger key={scenario.id} value={scenario.id}>
              <span>{scenario.tab}</span>
              <small>{scenario.tabMeta}</small>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {lab.scenarios.map((scenario) => (
          <Tabs.Content key={scenario.id} value={scenario.id} className="scenario-panel">
            <ScenarioPanel scenario={scenario} />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </div>
  );
}

function ScenarioPanel({ scenario }: { scenario: ScenarioCopy }) {
  const { content } = useLocale();
  const { lab, header } = content.execution;
  const { ui } = content;
  const reduceMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = scenario.steps[stepIndex] ?? scenario.steps[0];
  const last = scenario.steps.length - 1;
  const participants = Object.fromEntries(
    scenario.participants.map((participant) => [participant.id, participant.label]),
  );

  useEffect(() => {
    if (!playing || last < 0) return;
    if (stepIndex >= last) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(stepIndex + 1, last);
      setStepIndex(next);
      if (next >= last) setPlaying(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, last]);

  if (!step) return null;

  const go = (next: number) => {
    setPlaying(false);
    setStepIndex(Math.max(0, Math.min(last, next)));
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (stepIndex >= last) setStepIndex(0);
    setPlaying(true);
  };

  const source = sequenceSource(scenario);
  const textAlt = scenario.steps.map((item, index) => {
    const from = participants[item.from] ?? item.from;
    const to = participants[item.to] ?? item.to;
    return `${index + 1}. ${from} → ${to} · ${item.arrowLabel} — ${item.title}`;
  });

  return (
    <div className="scenario">
      <DiagramFrame
        title={scenario.title}
        description={scenario.intro}
        textAlt={textAlt}
      >
        <MermaidDiagram
          source={source}
          ariaLabel={`${scenario.title} — ${lab.diagramAlt}`}
        />
      </DiagramFrame>

      <div
        className="scenario-console"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(stepIndex - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(stepIndex + 1);
          }
        }}
      >
        <div className="scenario-steps">
          <div className="scenario-steps__head">
            <span className="mono-label">{lab.stepLabel}</span>
            <span className="scenario-steps__count">
              {String(stepIndex + 1).padStart(2, "0")} / {String(scenario.steps.length).padStart(2, "0")}
            </span>
          </div>
          <ol>
            {scenario.steps.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={index === stepIndex ? "is-active" : undefined}
                  aria-current={index === stepIndex ? "step" : undefined}
                  onClick={() => go(index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.title}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="scenario-detail" aria-live="polite" aria-atomic="true">
          <div className="scenario-detail__top">
            <span className="mono-label">{header.kicker.split(" / ")[0]}</span>
            <span className="scenario-detail__stepno">
              {String(stepIndex + 1).padStart(2, "0")} / {String(scenario.steps.length).padStart(2, "0")}
            </span>
          </div>
          <motion.div
            key={step.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <p className="scenario-detail__path">
              {participants[step.from] ?? step.from}
              <span aria-hidden="true"> → </span>
              {participants[step.to] ?? step.to}
            </p>
            <h4 className="scenario-detail__title">{step.title}</h4>
            <p className="scenario-detail__body">
              <InlineText text={step.detail} />
            </p>
            <dl className="scenario-facts">
              <div>
                <dt>{ui.stateLabel}</dt>
                <dd>{step.state}</dd>
              </div>
              {step.event ? (
                <div>
                  <dt>{ui.eventLabel}</dt>
                  <dd className="is-code">{step.event}</dd>
                </div>
              ) : null}
              <div>
                <dt>{ui.waitingLabel}</dt>
                <dd>{step.waiting}</dd>
              </div>
            </dl>
          </motion.div>
          <div className="scenario-detail__controls">
            <button
              type="button"
              className="frame-button"
              onClick={() => go(stepIndex - 1)}
              disabled={stepIndex === 0}
            >
              <ChevronLeft size={15} aria-hidden="true" />
              {ui.previous}
            </button>
            <button
              type="button"
              className="frame-button frame-button--strong"
              onClick={togglePlay}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {playing ? lab.autoplayStop : lab.autoplay}
            </button>
            <button
              type="button"
              className="frame-button"
              onClick={() => go(stepIndex + 1)}
              disabled={stepIndex === last}
            >
              {ui.next}
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="scenario-foot">
        <p>
          <InlineText text={scenario.afterword} />
        </p>
        <p className="scenario-foot__boundary">
          <InlineText text={scenario.boundary} />
        </p>
      </div>
    </div>
  );
}
