import type { Status, UiCopy } from "@/content/types";

export function StatusBadge({ status, ui }: { status: Status; ui: UiCopy }) {
  return <span className={`status-badge status-badge--${status}`}>{ui.statusLabels[status]}</span>;
}
