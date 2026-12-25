import en from "./en";
import evidenceJson from "./evidence.json";
import snapshotJson from "./snapshot.json";
import zh from "./zh";
import type { EvidenceRecord, Locale, SiteCopy } from "./types";

export const siteCopy: Record<Locale, SiteCopy> = { zh, en };
export const evidenceRecords = evidenceJson as EvidenceRecord[];
export const snapshot = snapshotJson;

export const sourceRepoUrl = snapshot.source.repository;
export const sourceCommit = snapshot.source.commit;
export const sourceShortCommit = snapshot.source.shortCommit;
export const sourceTreeUrl = `${sourceRepoUrl}/tree/${sourceCommit}`;
export const sourceBlobBase = `${sourceRepoUrl}/blob/${sourceCommit}`;

export const evidenceById: Record<string, EvidenceRecord> = Object.fromEntries(
  evidenceRecords.map((record) => [record.id, record]),
);

export function evidenceUrl(record: EvidenceRecord): string {
  const line = record.line ? `#L${record.line}` : "";
  return `${sourceBlobBase}/${record.path}${line}`;
}

export function fillTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

export const snapshotValues: Record<string, string | number> = {
  ...snapshot.metrics,
  shortCommit: snapshot.source.shortCommit,
  scannedAt: snapshot.source.scannedAt,
};

export function interpolate(template: string): string {
  return fillTemplate(template, snapshotValues);
}
