import { useLocale } from "@/lib/locale";
import { CopyButton } from "./CopyButton";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";

export function RunSection() {
  const { content } = useLocale();
  const { run } = content;
  const { ui } = content;

  return (
    <SectionShell id="run" header={run.header}>
      <div className="run-steps">
        {run.steps.map((step) => (
          <article className="run-step" key={step.number}>
            <div className="run-step__marker" aria-hidden="true">
              {step.number}
            </div>
            <div className="run-step__body">
              <h3>{step.title}</h3>
              <p>
                <InlineText text={step.body} />
              </p>
              {step.code ? (
                <div className="code-block">
                  <pre tabIndex={0}>
                    <code>{step.code.join("\n")}</code>
                  </pre>
                  <CopyButton value={step.code.join("\n")} ui={ui} />
                </div>
              ) : null}
              {step.note ? (
                <p className="run-step__note">
                  <InlineText text={step.note} />
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      <div className="commands-module">
        <div className="module-head">
          <h3 className="module-title">{run.commands.title}</h3>
          <p className="module-body">{run.commands.description}</p>
        </div>
        <div className="command-list">
          {run.commands.items.map((command) => (
            <div className="command-row" key={command.code}>
              <code>{command.code}</code>
              <p>
                <InlineText text={command.description} />
              </p>
              <CopyButton value={command.code} ui={ui} />
            </div>
          ))}
        </div>
      </div>

      <div className="run-notes">
        {run.notes.map((note) => (
          <p key={note}>
            <InlineText text={note} />
          </p>
        ))}
      </div>

      <div className="run-links">
        <h3 className="module-title">{run.links.title}</h3>
        <div className="source-links source-links--static source-links--run">
          {run.links.items.map((item) => (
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
