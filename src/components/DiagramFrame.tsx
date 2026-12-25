import { useId, useState, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { useLocale } from "@/lib/locale";
import { AppDialog } from "./AppDialog";

export function DiagramFrame({
  title,
  description,
  children,
  textAlt,
  className = "",
  hideTitle = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  textAlt?: string[];
  className?: string;
  hideTitle?: boolean;
}) {
  const { content } = useLocale();
  const { ui } = content;
  const captionId = useId();
  const [open, setOpen] = useState(false);

  return (
    <figure className={`diagram-frame ${className}`} aria-labelledby={captionId}>
      <div className="diagram-frame__head">
        <div className="diagram-frame__heading">
          <figcaption
            id={captionId}
            className={hideTitle ? "sr-only" : "diagram-frame__title"}
          >
            {title}
          </figcaption>
          {description ? <p className="diagram-frame__description">{description}</p> : null}
        </div>
        <button
          type="button"
          className="frame-button diagram-frame__expand"
          onClick={() => setOpen(true)}
          aria-label={`${ui.expandDiagram}: ${title}`}
        >
          <Maximize2 size={14} aria-hidden="true" />
          <span>{ui.expandDiagram}</span>
        </button>
      </div>
      <div className="diagram-frame__canvas" tabIndex={0} role="group" aria-label={title}>
        {children}
      </div>
      {textAlt?.length ? (
        <details className="diagram-alt">
          <summary>{ui.textAlternative}</summary>
          <ul>
            {textAlt.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <AppDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        ui={ui}
        className="diagram-dialog"
      >
        <div className="diagram-dialog__canvas" tabIndex={0} role="group" aria-label={title}>
          {children}
        </div>
      </AppDialog>
    </figure>
  );
}
