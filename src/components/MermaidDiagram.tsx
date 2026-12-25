import { useEffect, useId, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/locale";
import { useTheme } from "@/lib/theme";

function cssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  return styles.getPropertyValue(name).trim() || fallback;
}

export function MermaidDiagram({ source, ariaLabel }: { source: string; ariaLabel: string }) {
  const { content } = useLocale();
  const { resolvedTheme } = useTheme();
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [attempt, setAttempt] = useState(0);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const mermaid = (await import("mermaid")).default;
      // Let next-themes apply the class before reading computed token values.
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => resolve());
      });
      if (cancelled) return;

      const styles = getComputedStyle(document.documentElement);
      const color = (name: string, fallback: string) => cssVar(styles, name, fallback);
      // Mermaid's classDef parser accepts concrete colors, not CSS var(...) expressions.
      // Resolve our design tokens right before rendering so diagram colors follow the theme.
      const resolvedSource = source.replace(/var\((--[a-zA-Z0-9-]+)\)/g, (_, name: string) =>
        color(name, "#8a9388"),
      );
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily:
          '"IBM Plex Sans Variable", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
        themeVariables: {
          background: color("--diagram-bg", "#f3efe6"),
          primaryColor: color("--d-neutral-bg", "#ebe7dd"),
          primaryTextColor: color("--diagram-ink", "#1c211e"),
          primaryBorderColor: color("--d-neutral-line", "#8d9389"),
          secondaryColor: color("--d-model-bg", "#e5ebf3"),
          tertiaryColor: color("--diagram-bg", "#f3efe6"),
          lineColor: color("--diagram-line", "#6f786e"),
          textColor: color("--diagram-ink", "#1c211e"),
          mainBkg: color("--d-neutral-bg", "#ebe7dd"),
          nodeBorder: color("--d-neutral-line", "#8d9389"),
          clusterBkg: color("--diagram-bg-soft", "#ece7dc"),
          clusterBorder: color("--diagram-line", "#b3b6ac"),
          edgeLabelBackground: color("--diagram-bg", "#f3efe6"),
          actorBkg: color("--d-neutral-bg", "#ebe7dd"),
          actorBorder: color("--d-neutral-line", "#8d9389"),
          actorTextColor: color("--diagram-ink", "#1c211e"),
          actorLineColor: color("--diagram-line", "#b3b6ac"),
          signalColor: color("--d-model-line", "#54749c"),
          signalTextColor: color("--diagram-ink", "#1c211e"),
          labelBoxBkgColor: color("--d-neutral-bg", "#ebe7dd"),
          labelBoxBorderColor: color("--diagram-line", "#b3b6ac"),
          labelTextColor: color("--diagram-ink", "#1c211e"),
          loopTextColor: color("--diagram-ink", "#1c211e"),
          noteBkgColor: color("--d-warn-bg", "#f2e4c8"),
          noteBorderColor: color("--d-warn-line", "#ba8a38"),
          noteTextColor: color("--diagram-ink", "#1c211e"),
          activationBkgColor: color("--d-model-bg", "#e5ebf3"),
          activationBorderColor: color("--d-model-line", "#54749c"),
          sequenceNumberColor: color("--diagram-ink", "#1c211e"),
        },
        flowchart: {
          useMaxWidth: true,
          curve: "basis",
          nodeSpacing: 24,
          rankSpacing: 30,
          padding: 10,
          wrappingWidth: 240,
          minNodeWidth: 160,
        },
        sequence: {
          useMaxWidth: true,
          wrap: true,
          width: 168,
          actorMargin: 36,
          messageMargin: 34,
          noteMargin: 10,
        },
      });
      const result = await mermaid.render(`diagram-${baseId}-${attempt}`, resolvedSource);
      if (!cancelled) {
        const safeLabel = ariaLabel.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
        setSvg(
          result.svg.replace(
            /^<svg\b/,
            `<svg role="img" aria-label="${safeLabel}"`,
          ),
        );
        setError(null);
      }
    };

    run().catch((reason: unknown) => {
      if (!cancelled) {
        const message = reason instanceof Error ? reason.message : String(reason);
        setError(message);
        if (import.meta.env.DEV) console.error("diagram-render-error", message, source);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [source, resolvedTheme, attempt, baseId, ariaLabel]);

  return (
    <div
      className="mermaid-host"
      aria-busy={!svg && !error}
      data-rendered={svg ? "true" : "false"}
    >
      {svg ? (
        <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : error ? (
        <div className="diagram-error" role="alert" title={error}>
          <p>{content.ui.diagramError}</p>
          <button
            type="button"
            className="frame-button"
            onClick={() => {
              setError(null);
              setAttempt((value) => value + 1);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            {content.ui.diagramRetry}
          </button>
        </div>
      ) : (
        <div className="diagram-skeleton" role="status">
          <span>{content.ui.diagramLoading}</span>
          <span className="diagram-skeleton__line" aria-hidden="true" />
          <span className="diagram-skeleton__line diagram-skeleton__line--short" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
