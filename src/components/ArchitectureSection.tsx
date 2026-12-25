import { lazy, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useLocale } from "@/lib/locale";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";

const SystemMap = lazy(() =>
  import("./SystemMap").then((module) => ({ default: module.SystemMap })),
);

export function ArchitectureSection() {
  const { content } = useLocale();
  const { architecture } = content;
  const { ui } = content;

  return (
    <SectionShell id="architecture" header={architecture.header}>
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
          <SystemMap />
        </Suspense>
      </ErrorBoundary>
      <div className="principles">
        <h3 className="module-title">{architecture.principles.title}</h3>
        <div className="principles-grid">
          {architecture.principles.items.map((item, index) => (
            <article className="principle" key={item.title}>
              <span className="principle__index">0{index + 1}</span>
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
