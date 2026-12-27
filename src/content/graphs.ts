import type { Tone } from "./types";

export const SECTION_IDS = [
  "overview",
  "architecture",
  "execution",
  "collaboration",
  "state",
  "boundaries",
  "models",
  "evidence",
  "run",
] as const;

export const RUNTIME_NODE_LABELS: Record<string, string> = {
  cli: "agentcc CLI / TUI",
  turn: "TurnService · SessionRuntime",
  host: "SessionHandle · TaskHost",
  orch: "Legacy Orchestrator · Scheduler",
  control: "agent_v1 control · reducer",
  runner: "Runner · StepExecutor",
  ctx: "ContextBuilder · Summary",
  llm: "LlmTransport → adapters",
  tools: "ToolCatalog · CommandExecutor",
  state: "ExecutionStore · SessionWriter",
  storage: "JSONL + SQLite",
  agentdef: "AgentDefinition · Registry",
  platform: "Config · WorkspaceTrust",
};

export const RUNTIME_NODE_TONES: Record<string, Tone> = {
  cli: "neutral",
  turn: "neutral",
  host: "human",
  orch: "model",
  control: "commit",
  runner: "model",
  ctx: "model",
  llm: "model",
  tools: "warn",
  state: "commit",
  storage: "commit",
  agentdef: "neutral",
  platform: "neutral",
};

export const CRATE_NODE_LABELS: Record<string, string> = {
  "agent-contracts": "contracts",
  "agent-platform": "platform",
  "agent-llm": "llm",
  "agent-state": "state",
  "agent-storage": "storage",
  "agent-tools": "tools",
  "agent-runtime": "runtime",
  "agent-app": "app",
  "agent-cli": "cli",
};
