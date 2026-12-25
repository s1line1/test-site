import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { UiCopy } from "@/content/types";

export function CopyButton({ value, ui }: { value: string; ui: UiCopy }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <button
      type="button"
      className="copy-button"
      onClick={() => void copy()}
      aria-label={status === "idle" ? `${ui.copy}: ${value}` : status === "copied" ? ui.copied : ui.copyFailed}
    >
      {status === "copied" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{status === "copied" ? ui.copied : status === "failed" ? ui.copyFailed : ui.copy}</span>
    </button>
  );
}
