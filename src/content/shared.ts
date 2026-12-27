import type { EdgeKind, Tone } from "./types";

/**
 * Shared technical vocabularies. The names are Rust identifiers and stay in
 * English in both locales, just as they do in the source and event log.
 */
export const TASK_STATES = [
  "Queued",
  "Running",
  "Waiting",
  "Interrupted",
  "Completed",
  "Failed",
  "Cancelled",
  "HandedOff",
] as const;

export const TASK_TRANSITIONS: ReadonlyArray<readonly [string, string]> = [
  ["Queued", "Running"],
  ["Queued", "Cancelled"],
  ["Running", "Waiting"],
  ["Running", "Interrupted"],
  ["Running", "Completed"],
  ["Running", "Failed"],
  ["Running", "Cancelled"],
  ["Running", "HandedOff"],
  ["Waiting", "Running"],
  ["Waiting", "Waiting"],
  ["Waiting", "Interrupted"],
  ["Waiting", "Failed"],
  ["Waiting", "Cancelled"],
  ["Interrupted", "Running"],
  ["Interrupted", "Cancelled"],
];

export const TOOL_STATES = [
  "Requested",
  "AwaitingApproval",
  "Approved",
  "Rejected",
  "Running",
  "Succeeded",
  "Failed",
  "OutcomeUnknown",
  "Cancelled",
  "Superseded",
] as const;

export const TOOL_TRANSITIONS: ReadonlyArray<readonly [string, string]> = [
  ["Requested", "AwaitingApproval"],
  ["Requested", "Approved"],
  ["Requested", "Rejected"],
  ["AwaitingApproval", "Approved"],
  ["AwaitingApproval", "Rejected"],
  ["AwaitingApproval", "Superseded"],
  ["Approved", "Running"],
  ["Approved", "Cancelled"],
  ["Running", "Succeeded"],
  ["Running", "Failed"],
  ["Running", "OutcomeUnknown"],
  ["OutcomeUnknown", "Succeeded"],
  ["OutcomeUnknown", "Failed"],
];

export const TOOL_TERMINALS = ["Succeeded", "Failed", "Rejected", "Cancelled", "Superseded"] as const;

export type { EdgeKind, Tone };
