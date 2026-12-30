import type { SiteCopy } from "./types";

const en: SiteCopy = {
  localeName: "English",
  nav: {
    overview: "Overview",
    architecture: "Architecture",
    execution: "Execution",
    collaboration: "Collaboration",
    state: "State",
    boundaries: "Boundaries",
    models: "Models",
    evidence: "Evidence",
    run: "Run",
  },
  topNav: [
    "architecture",
    "execution",
    "collaboration",
    "state",
    "boundaries",
    "models",
    "evidence",
  ],
  hero: {
    stamp: "INDEPENDENT SOURCE READING · {shortCommit} · {scannedAt}",
    titleLead: "Every step,",
    titleAccent: "on the record.",
    description:
      "Take agent-claude-code-rust apart and see how it actually runs: one process, and an event log as the source of truth. Every new Session is AgentV2's TeamDriver over WorkScope / TaskStage; AgentV1 and its feature gates are gone, and Legacy is read-only.",
    primaryCta: "Start with one Turn",
    traceLabel: "ILLUSTRATIVE TRACE / 01",
    traceTitle: "One AgentV2 Turn",
    traceNote:
      "Illustrative trace. Event names and states come from control records and projections at c30a49a; this is not a line-for-line replay of a recorded session.",
    traceRows: [
      {
        seq: "001",
        tag: "user_input",
        title: "The user submits a task",
        detail: "TurnService takes turn_lock and turns the submission into a TurnRootStarted control record.",
        tone: "human",
        state: "agent_v2",
      },
      {
        seq: "002",
        tag: "control_record",
        title: "TurnRootStarted lands",
        detail: "One ControlRecord creates the root WorkScope, WorkContract, frozen TaskPolicy, root TaskStage, and Team; the first Turn also creates the lead instance and main thread.",
        tone: "commit",
        state: "Queued",
      },
      {
        seq: "003",
        tag: "assistant_message",
        title: "One think completes",
        detail: "SingleAgentRunner still reuses StepExecutor; ContextBuilder reads only events visible in the current thread.",
        tone: "model",
        state: "step +1",
      },
      {
        seq: "004",
        tag: "control_record",
        title: "Waiting is not terminal",
        detail: "When approval is needed, a control record moves TaskStage to Waiting(Approval); after approval, the persisted resume path moves it back to Running.",
        tone: "warn",
        state: "Waiting(Approval)",
      },
      {
        seq: "005",
        tag: "tool_result",
        title: "The command returns",
        detail: "Bash inside a writer-capable stage still asks every time; the ToolResult and cwd checkpoint enter the log for the next think.",
        tone: "commit",
        state: "Succeeded",
      },
      {
        seq: "006",
        tag: "control_record",
        title: "One record closes it",
        detail: "TransitionTaskStage → Completed and CloseWorkScope share one record; Turn state is derived from the root WorkScope, with no separate TurnLifecycle.",
        tone: "commit",
        state: "Completed",
      },
    ],
    legend: [
      { tone: "model", label: "Model" },
      { tone: "human", label: "Human decision" },
      { tone: "warn", label: "Waiting / constraint" },
      { tone: "commit", label: "Commit / terminal" },
    ],
    meta: [
      { value: "{productionCrates} + {testCrates}", label: "crates", hint: "production + testkit" },
      { value: "1", label: "process", hint: "no daemon, no worker pool" },
      { value: "2", label: "protocols", hint: "OpenAI-compatible · Anthropic" },
      { value: "{regularTools} + {controlPlaneTools}", label: "tools", hint: "catalog + control-plane enums; some replay-only" },
    ],
    scrollHint: "Scroll down and follow one commit",
  },
  overview: {
    header: {
      index: "01",
      kicker: "BEFORE THE DETAILS / 先读结论",
      title: "Six claims to anchor the map",
      lede: "This page does not pitch a vision. Every claim lands in the source, and every one has a boundary.",
    },
    findings: [
      {
        number: "01",
        title: "Control lives in the reduced state, not in the model.",
        body: "AgentV2's `TeamDriver` selects runnable TaskStages from the durable `OpenedControlWriter` projection and runs them concurrently under TeamPolicy; the reducer applies a `ControlRecord`'s changes all-or-nothing, and the model cannot mutate control state directly.",
        evidence: ["control-reducer", "team-driver", "control-record"],
      },
      {
        number: "02",
        title: "An Agent is a frozen policy; WorkScope owns waiting and budget.",
        body: "Every new Session is `agent_v2`: an `AgentInstance` has identity and a thread, a `TaskStage` is one execution stage, and a `WorkScope` owns waiting, delivery, and budget. Team, Channel, TeamMessage, DiscussionRound / Vote / TeamDecision, Blackboard, and WorkspaceWriteLease all land in the same v16 JSONL, still in one process. Roles also compile from host-owned, versioned templates; the model may only choose a template authorized by `spawn_targets` and fill its closed parameter schema—it cannot change tools or permissions.",
        evidence: ["agent-v2-default", "agent-v1-removal", "collective-types", "task-stage", "template-catalog", "template-authorization"],
      },
      {
        number: "03",
        title: "JSONL is truth. SQLite is an index.",
        body: "Authoritative state lives in JSONL (format v16). SQLite (schema v5) stores session metadata, writer leases, dedupe, and the rebuildable control_command idempotency index; it does not own a separate Turn/Task/Tool projection. A lagging projection can catch up and a lost one can be rebuilt; there is still no cross-store transaction.",
        evidence: ["jsonl-store", "sqlite-schema", "writer-commit"],
      },
      {
        number: "04",
        title: "Approval is a state machine, not a modal.",
        body: "`AwaitingApproval` is durable state, not UI ephemera. Every valid Bash call needs a human decision; only an explicit decision moves `Approved → Running → Succeeded/Failed`, and `OutcomeUnknown` leaves only by human reconciliation. AgentV2 writer tools also take a WorkspaceWriteLease first, and Bash needs a cgroup v2 process domain.",
        evidence: ["bash-confirm", "tool-status", "approval-confined", "write-lease", "process-domain"],
      },
      {
        number: "05",
        title: "A plan is reviewed, accepted, then closed with evidence.",
        body: "A tool-free Reviewer returning `Ready` only means “this can be offered for human acceptance”. Only `/execute` records `PlanAcceptance(plan_id)`; the `TurnGate` freezes into the root TaskPolicy and every worker descendant inherits it; completed items must cite a successful ToolResult from the same Turn.",
        evidence: ["plan-review", "plan-acceptance", "plan-progress"],
      },
      {
        number: "06",
        title: "Recovery rebuilds state; it does not replay side effects.",
        body: "Opening an `agent_v2` Session replays control records, validates invariants, and rebuilds DomainState; it cannot auto-resume or replay side effects. Old AgentV1 Sessions fail closed; Legacy Sessions remain read-only: no lease, no projection repair, no event append.",
        evidence: ["profile-decision", "control-reducer", "session-opener", "validate-state", "agent-v1-removal"],
      },
    ],
    objects: {
      title: "Nine words that must not blur",
      body: "A Session is an event container; a Turn is one submission of the root WorkScope. WorkScope owns waiting and budget, a TaskStage is one execution, and AgentInstance / AgentThread make collaboration addressable; Team organizes concurrent workers. Tools also have a lifecycle, and ExecutionAttempt is not even persisted.",
      levels: [
        {
          id: "session",
          label: "Session",
          role: "The event container for a workspace",
          durable: "JSONL header + SQLite profile",
          note: "`execution_profile` is fixed at creation and now has only legacy / agent_v2; every new Session is `agent_v2`, legacy is read-only, and old `agent_v1` Sessions fail closed without migration.",
          tone: "neutral",
        },
        {
          id: "turn",
          label: "Turn",
          role: "One user input to a terminal state",
          durable: "ControlRecord · TurnRootStarted",
          note: "TurnGate / budget of the root WorkScope; `turn_lock` serializes, and Turn state is derived from the root scope.",
          tone: "neutral",
        },
        {
          id: "scope",
          label: "WorkScope",
          role: "The unit of waiting, cancellation, delivery, and budget",
          durable: "control-record projection",
          note: "`parent_work_scope_id` makes a tree; `BudgetLedger` lives here; Open → Closing → Closed.",
          tone: "commit",
        },
        {
          id: "stage",
          label: "TaskStage",
          role: "One execution stage",
          durable: "control-record projection",
          note: "Root / Spawn are the current paths; Handoff / WorkflowNode survive only in historical events and compatibility types. Owner and TaskPolicy freeze at creation.",
          tone: "model",
        },
        {
          id: "instance",
          label: "AgentInstance",
          role: "A stable actor inside a Session",
          durable: "control-record projection",
          note: "The Lead survives across Turns; Workers are single-use; only Open / Closed.",
          tone: "human",
        },
        {
          id: "thread",
          label: "AgentThread",
          role: "A context lane",
          durable: "control-record projection",
          note: "Main / Worker; Shared means same thread only, and cross-thread content must be materialized.",
          tone: "neutral",
        },
        {
          id: "team",
          label: "Team",
          role: "AgentV2's bounded collaboration boundary",
          durable: "control-record projection",
          note: "TeamPolicy caps members / concurrency; writer tools acquire WorkspaceWriteLease and wait durably when it is busy.",
          tone: "warn",
        },
        {
          id: "tool",
          label: "Tool execution",
          role: "The lifecycle of one tool call",
          durable: "ToolLifecycle + ToolResult",
          note: "Pending is derived from events; `OutcomeUnknown` is not terminal.",
          tone: "warn",
        },
        {
          id: "attempt",
          label: "ExecutionAttempt",
          role: "One resume attempt",
          durable: "memory only",
          note: "A new ExecutionId and attempt_no; there is no durable attempt table.",
          tone: "commit",
        },
      ],
      attemptLabel: "An easy-to-miss boundary",
      attemptNote:
        "`ExecutionAttempt` recovery metadata is still not persisted, and AgentV2 has no Task-level automatic retry. Do not hear replaying control records as “auto-resumable”.",
    },
    not: {
      title: "A name does not make it something else",
      items: [
        "Not a distributed swarm: AgentV2 is one-process TeamDriver concurrency, not cross-process / network Agents, MCP/A2A, or a resident daemon.",
        "Not general Durable Execution: no automatic retries, compensation, or exactly-once external side effects.",
        "Not a complete OS sandbox: OS write isolation applies only when available; read and network are outside Bash’s sandbox.",
        "Not heterogeneous models by default: only `model_bindings` / `model_cards` / `agent.agents.<role>.model_binding` opt into per-role routing; unbound roles still use the global active provider/model, and old `AgentDefinition.model` is still unused.",
        "Not a graph engine: there are only root stages and `form_team` worker stages; no arbitrary DAG, handoff, or workflow scheduling, and old types are read-only compatibility.",
      ],
      note: "These are not things “not thought of yet.” They are abstractions the current code explicitly does not provide. Later chapters take each one apart.",
    },
    snapshot: {
      title: "Scan snapshot",
      note: "Static lexical scan at `c30a49a`; includes test files and is not a pass count or quality score.",
      labels: {
        crates: "production crates / testkit",
        rustFiles: "Rust files",
        rustLines: "Rust lines",
        testAnnotations: "test attributes",
        tlaModels: "TLA models",
        ciJobs: "CI jobs",
        eventKinds: "EventKinds",
        tools: "catalog / control-plane tools",
      },
    },
  },
  architecture: {
    header: {
      index: "02",
      kicker: "OWNS & CALLS / 结构与依赖",
      title: "Who owns what, and who calls whom",
      lede: "Look at the runtime responsibility map and the Cargo graph side by side. The edges most likely to be misread expose themselves: ports, callbacks, and direct dependencies are not the same kind of edge.",
    },
    graph: {
      title: "System map",
      description:
        "Select a node to see its responsibilities, boundary, and source anchors. Switch between runtime responsibility and Crate dependencies.",
      runtimeTab: "Runtime",
      cratesTab: "Crate deps",
      runtimeHint: "Solid edges are calls or data handoffs; dashed edges are port callbacks. This is not a compile-dependency graph.",
      cratesHint:
        "Only direct normal dependencies from `cargo metadata --no-deps`; every edge points from the dependent crate to the crate it depends on.",
      legend: {
        call: "Call / data",
        port: "Port / callback",
        state: "State commit",
        data: "Definition / config",
        dep: "normal dependency",
      },
      runtimeNodes: {
        cli: {
          tag: "entry",
          body: "The `agentcc` CLI, plain output, and TUI. It parses arguments, reads input, and shows modal approvals and streamed output; it owns neither scheduling nor state machines.",
          owns: ["argument parsing", "terminal UI", "approval and question interaction"],
          boundary: "The UI works through TurnService and UiSink. Approval is not decided here; it is only presented here.",
          evidence: ["readme"],
        },
        turn: {
          tag: "use cases",
          body: "`TurnService` accepts only writable AgentV2 Sessions and sends work to `submit_agent_v2` and TeamDriver; legacy is rejected at `ensure_writable`. `SessionRuntime` selects JSONL, SQLite, opener, and writer.",
          owns: ["Turn use cases", "AgentV2 submission", "Session assembly"],
          boundary: "Turns in one Session serialize through turn_lock; Turn state is projected from the root WorkScope, with no separate TurnLifecycle write path.",
          evidence: ["turn-submit", "turn-lock", "session-profile", "agent-v2-default"],
        },
        host: {
          tag: "runtime port",
          body: "`SessionHandle` is the App-held session handle; `ControlTaskHost` routes StepExecutor reads and writes for an AgentV2 stage through `OpenedControlWriter` and the same JSONL writer. Legacy Sessions have no executable TaskHost path.",
          owns: ["TaskHost adapter", "event commits", "UI notification"],
          boundary: "The port is defined by the runtime and implemented in App; the only control-state entry is a ControlRecord.",
          evidence: ["writer-commit", "runner-run", "team-driver"],
        },
        control: {
          tag: "control kernel",
          body: "`OpenedControlWriter` writes every change that must take effect together as one `ControlRecord`: the reducer validates invariants and then applies the whole changes list. `TeamDriver` selects runnable TaskStages from the reduced DomainState and runs them concurrently under TeamPolicy, still committing control records one at a time.",
          owns: ["ControlRecord", "DomainState reduction", "TeamDriver concurrency", "budget / wait / close"],
          boundary: "The model can only propose through a tool call; policy, TeamPolicy, and state transitions are checked by the control plane.",
          evidence: ["control-record", "control-reducer", "team-driver"],
        },
        orch: {
          tag: "concurrent driver",
          body: "`TeamDriver` owns one AgentV2 Turn: it takes runnable stages from the durable DomainState, starts concurrent work up to TeamPolicy, and handles waiting, wakeups, cancellation, and convergence. Workers created by `form_team` are TaskStages too.",
          owns: ["AgentV2 drive loop", "TeamPolicy concurrency", "wait / wakeup / cancel"],
          boundary: "Not a standalone scheduling service: one in-process control loop, and every control change is still committed serially.",
          evidence: ["team-driver", "control-reducer", "collective-types"],
        },
        runner: {
          tag: "execution loop",
          body: "`SingleAgentRunner` repeatedly calls `StepExecutor::step`: think builds context and calls the model; act handles control-plane tools, approval, and ordinary tools. `completion_gate` guards completion exits.",
          owns: ["multi-step loop", "think / act", "unified completion gate"],
          boundary: "Stage step / token limits freeze in TaskPolicy and are not recomputed on resume; they are not shared by the whole Turn.",
          evidence: ["runner-run", "step-executor", "completion-gate"],
        },
        ctx: {
          tag: "context",
          body: "`ContextBuilder` builds a request from visible events, summary checkpoints, the current goal, and failure anchors. `visible_to_model_v1` (a compatibility name) still applies thread rules: Shared means the same thread only, Task(t) belongs to the current Task; `SummaryService` covers older events; tokens are estimated with cl100k_base plus headroom.",
          owns: ["thread visibility", "token budget", "summary and trimming"],
          boundary: "No vector retrieval; no cross-thread shortcut. Boundary material comes only via ContextMaterialized / TaskResultDelivered. Summary text is untrusted historical context.",
          evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1"],
        },
        llm: {
          tag: "model port",
          body: "`LlmTransport` is a contracts port; production adapters are OpenAI-compatible Chat Completions and Anthropic Messages. `LlmTransportHandle` allows swapping the transport at runtime; the optional `ModelRouter` routes `model.model_bindings` to different provider/models (unbound roles still use the global active provider/model).",
          owns: ["ChatRequest / LlmReply", "SSE streaming adapters", "retries and model discovery", "optional model binding"],
          boundary: "Only text and function tool calling; `AgentDefinition.model` is still not consumed—real per-role routing goes through `model_binding` / `ModelRouter`.",
          evidence: ["llm-port", "llm-handle", "llm-retry", "model-binding", "model-router"],
        },
        tools: {
          tag: "tool plane",
          body: "`ToolCatalog` owns catalog tools and approval rules; `CommandExecutor` owns Bash process groups, environment, timeouts, and output. `ToolExecution` lifecycles are written to the event stream.",
          owns: ["Read / Write / Bash / web_search", "approval classification", "Bash execution isolation"],
          boundary: "Control-plane tools are not here; approval is not OS isolation either. An AgentV2 writer tool must acquire the workspace write lease and waits durably in Waiting(WorkspaceWriteLease) when busy.",
          evidence: ["tool-catalog", "bash-confirm", "command-exec", "write-lease"],
        },
        state: {
          tag: "state",
          body: "`SessionWriter::commit_control` replays, validates, appends one ControlRecord (JSONL format v16), and updates projections inside one writer gate; `SessionOpener` handles open, replay, normalization, and restore. The legacy read-only index never executes again.",
          owns: ["Session write protocol", "ControlRecord reducer / journal", "collective state reduction", "replay / normalization"],
          boundary: "JSONL lands first and a projection failure does not roll back committed events; only the whole changes list of one ControlRecord is atomic.",
          evidence: ["writer-commit", "control-reducer", "control-journal", "session-opener"],
        },
        storage: {
          tag: "persistence",
          body: "`JsonlEventStore` holds the authoritative event stream (format v16); SQLite (schema v5, with execution_profile and control_command) holds session meta, writer lease, dedupe, workspace session, and a rebuildable control idempotency index.",
          owns: ["JSONL files", "SQLite metadata / lease / dedupe", "control_command idempotency index"],
          boundary: "No Turn / Task / Tool state tables and no cross-store transaction; control_command is a derived cache.",
          evidence: ["jsonl-store", "sqlite-schema", "control-command", "writer-projection"],
        },
        agentdef: {
          tag: "host templates",
          body: "`AgentDefinition` + `AgentRegistry` compile roles from a host-owned, versioned template catalog: built-in assistant / researcher / reviewer and `agent.agents.<role>` profiles share that catalog. A profile may set `version` (default 1); editing a role should bump it. In AgentV2 a model may only choose a template authorized by frozen `spawn_targets` (`template_id`; legacy `agent_id` is an alias) and supply values for its closed parameters. Parameters are an untrusted data block appended after host instructions and cannot change tools, targets, budgets, or models. `resolve_for_spawn` resolves the selection into an `AgentDefinition` before creating a child, then `effective_policy` intersects; template id, version, effective params, rendered instructions, and the complete policy freeze with the child.",
          owns: ["assistant / researcher / reviewer and configured roles", "versioned host templates and closed parameters", "tool and budget upper bounds", "frozen InstancePolicy / TaskPolicy", "role model_binding"],
          boundary: "No `Agent` trait and no Runner per Agent; the model cannot create templates or edit definitions, tools, or permissions; the catalog comes only from host code and config, never workspace files. Old `AgentDefinition.model` is still unused; an already-frozen parent model_binding wins and a template binding cannot replace it.",
          evidence: ["agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "template-config", "effective-policy", "model-binding"],
        },
        platform: {
          tag: "platform",
          body: "Config, AppHome, logging, signals, fault hooks, and `WorkspaceTrustStore`. `AgentConfig` provides budget / step defaults and optional approval mode `ask_all_approvals`; the AgentV1 gate fields and `agent_v2_collective_gate` are removed, and stale keys are ignored. The `/setting` whitelist saves atomically and reloads automatically.",
          owns: ["config and provider choice", "runtime constants", "Workspace Trust", "`/setting`"],
          boundary: "Trust is not per-call authorization, and it does not replace approval or the sandbox.",
          evidence: ["trust-store", "config-defaults", "agent-v1-removal", "settings-key"],
        },
      },
      runtimeEdges: [
        {
          "from": "cli",
          "to": "turn",
          "label": "submit / resume / answer",
          "kind": "call"
        },
        {
          "from": "turn",
          "to": "control",
          "label": "root ControlRecord",
          "kind": "call"
        },
        {
          "from": "turn",
          "to": "orch",
          "label": "drive AgentV2 turn",
          "kind": "call"
        },
        {
          "from": "turn",
          "to": "host",
          "label": "holds handle",
          "kind": "call"
        },
        {
          "from": "orch",
          "to": "control",
          "label": "snapshot · submit records",
          "kind": "call"
        },
        {
          "from": "orch",
          "to": "runner",
          "label": "start stage → run",
          "kind": "call"
        },
        {
          "from": "control",
          "to": "state",
          "label": "apply changes",
          "kind": "state"
        },
        {
          "from": "agentdef",
          "to": "runner",
          "label": "definition · tools · budget",
          "kind": "data"
        },
        {
          "from": "runner",
          "to": "ctx",
          "label": "build visible context",
          "kind": "call"
        },
        {
          "from": "ctx",
          "to": "llm",
          "label": "ChatRequest / LlmReply",
          "kind": "call"
        },
        {
          "from": "runner",
          "to": "tools",
          "label": "invoke approved tool",
          "kind": "call"
        },
        {
          "from": "runner",
          "to": "host",
          "label": "TaskHost: commit · UI",
          "kind": "port"
        },
        {
          "from": "host",
          "to": "control",
          "label": "ControlTaskHost: commit",
          "kind": "port"
        },
        {
          "from": "tools",
          "to": "state",
          "label": "claim · finish",
          "kind": "state"
        },
        {
          "from": "host",
          "to": "state",
          "label": "SessionWriter",
          "kind": "state"
        },
        {
          "from": "state",
          "to": "storage",
          "label": "JSONL authoritative · SQLite index",
          "kind": "state"
        },
        {
          "from": "platform",
          "to": "turn",
          "label": "config · trust",
          "kind": "data"
        }
      ],
      crateNodes: {
        "agent-contracts": {
          tag: "protocols",
          body: "Cross-crate DTOs, IDs, errors, status enums, ports, plus value types for ControlRecord / WorkScope / TaskStage / Team / ModelBinding / policy. No internal dependencies.",
          evidence: ["workspace-cargo", "llm-port", "control-record", "collective-types"],
        },
        "agent-platform": {
          tag: "platform",
          body: "Config, AppHome, logging, fault, signals, workspace, and WorkspaceTrust.",
          evidence: ["trust-store", "config-defaults"],
        },
        "agent-llm": {
          tag: "adapters",
          body: "OpenAI-compatible and Anthropic transports, SSE decoding, retry, model discovery, ModelRouter, and rate-limit / queue metrics.",
          evidence: ["llm-retry", "llm-retryable", "model-router", "rate-limit-metrics"],
        },
        "agent-state": {
          tag: "state policy",
          body: "Replay, the control reducer / journal, collective state reduction, budget checks, normalization, Writer / Opener; legacy events remain readable.",
          evidence: ["writer-commit", "session-opener", "control-reducer", "collective-types"],
        },
        "agent-storage": {
          tag: "storage implementation",
          body: "JSONL EventStore and SQLite SessionManager / Projection / schema / migration.",
          evidence: ["jsonl-store", "sqlite-schema"],
        },
        "agent-tools": {
          tag: "tools and boundaries",
          body: "ToolCatalog, approval, path fences, the OS write sandbox, CommandExecutor, web_search, and the writer-effect cgroup process domain.",
          evidence: ["tool-catalog", "sandbox", "process-domain"],
        },
        "agent-runtime": {
          tag: "execution engine",
          body: "AgentDefinition / Registry (host template catalog, resolution, and version freezing), ContextBuilder, Summary, SingleAgentRunner, StepExecutor, policies, usage, and the TaskHost ports.",
          evidence: ["runner-run", "effective-policy", "template-catalog"],
        },
        "agent-ui": {
          tag: "ui contract",
          body: "UI event contract and Hub, independent of runtime / app / cli: StepExecutor and UiCommitObserver only write events into a bounded, coalescing UiHub, and the Renderer drains increments in seq order. UI events are never persisted and do not take part in Turn settlement.",
          evidence: ["agent-ui-hub"],
        },
        "agent-app": {
          tag: "composition root",
          body: "App, TurnService, SessionRuntime / SessionHandle, the AgentV2 TeamDriver, artifacts, and view; wires concrete implementations.",
          evidence: ["turn-submit", "team-driver", "control-turn-view"],
        },
        "agent-devtools": {
          tag: "devtools",
          body: "Diagnostic and benchmark development tools split out of the app library: context_bench, fault_runner, and their bin entry points.",
          evidence: ["agent-devtools"],
        },
        "agent-cli": {
          tag: "entry",
          body: "The agentcc binary, REPL / TUI / onboarding, slash commands, and terminal interaction.",
          evidence: ["readme"],
        },
      },
      crateEdges: [
        { from: "agent-platform", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-llm", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-llm", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-state", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-state", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-storage", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-storage", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-tools", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-tools", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-tools", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-ui", label: "", kind: "dep" },
        { from: "agent-ui", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-llm", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-storage", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-tools", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-runtime", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-ui", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-app", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-runtime", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-storage", label: "", kind: "dep" },
        { from: "agent-devtools", to: "agent-tools", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-app", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-ui", label: "", kind: "dep" },
      ],
      nodeListLabel: "Node list",
      detailEmpty: "Select a node in the map or the node list to see its details.",
      ownsLabel: "Owns",
      boundaryLabel: "Boundary",
      graphNote:
        "Edge kinds are in the legend above. The crate map contains only the eleven production members; `agent-testkit` is allowed only as a dev-dependency, and `agent-sandbox-v2` is excluded from the current workspace.",
    },
    principles: {
      title: "Two boundaries matter more than one diagram",
      items: [
        {
          title: "The composition root stays on top",
          body: "App wires concrete providers, storage, tools, and runtime. The runtime knows contracts’ LLM port and state’s store; it does not depend on storage, llm, or app.",
          evidence: ["workspace-cargo", "workspace-deps-test"],
        },
        {
          title: "Ports are dynamic edges, not reverse dependencies",
          body: "`TaskHost` is implemented by SessionHandle and `LlmTransport` is injected by App. They dispatch through `Arc<dyn ...>` / a handle and never appear as a Cargo dependency in the reverse direction.",
          evidence: ["llm-handle", "workspace-deps-test"],
        },
        {
          title: "An architecture test only proves so much",
          body: "The dependency test reads Cargo metadata and checks the allowed matrix and production acyclicity; it does not inspect source imports, re-exports, or dynamic trait implementations. `provider_isolation` only covers the SDK references it matches.",
          evidence: ["workspace-deps-test", "provider-isolation"],
        },
      ],
    },
  },
  execution: {
    header: {
      index: "03",
      kicker: "WITHIN ONE TURN / 执行",
      title: "Who actually moves inside one Turn",
      lede: "No background worker is waiting for you. After submission, AgentV2's TeamDriver runs TaskStages concurrently under TeamPolicy (the lead by default), while every control change is still committed serially. How it stops is also part of the state machine.",
    },
    lab: {
      title: "Scenario lab",
      description:
        "Choose a scenario, then step through the state, the event, and who is waiting. Numbers on the arrows correspond one-to-one with the notes beside the diagram.",
      stepLabel: "Current step",
      scenarioLabel: "Scenario",
      autoplay: "Autoplay",
      autoplayStop: "Stop",
      diagramAlt: "Scenario sequence diagram",
      scenarios: [
        {
          "id": "qa",
          "tab": "Plain Turn",
          "tabMeta": "agent_v2 · lead alone",
          "title": "An AgentV2 Turn",
          "intro": "From submission to terminal state, a sequence of ControlRecords still decides state; by default there is only one lead stage, and dispatch happens through form_team.",
          "participants": [
            {
              "id": "u",
              "label": "User"
            },
            {
              "id": "cli",
              "label": "CLI · TurnService"
            },
            {
              "id": "control",
              "label": "Control writer · TeamDriver"
            },
            {
              "id": "run",
              "label": "Runner · StepExecutor"
            },
            {
              "id": "ctx",
              "label": "ContextBuilder"
            },
            {
              "id": "llm",
              "label": "LlmTransport"
            },
            {
              "id": "writer",
              "label": "SessionWriter"
            }
          ],
          "steps": [
            {
              "id": "q1",
              "from": "u",
              "to": "cli",
              "kind": "call",
              "arrowLabel": "submit message",
              "title": "Entry accepts the input",
              "detail": "`TurnService::submit` checks writable access under `turn_lock`; every new Session is `agent_v2`, and a legacy Session gets a read-only rejection here.",
              "state": "turn_lock held",
              "event": "user_input",
              "waiting": "nothing"
            },
            {
              "id": "q2",
              "from": "cli",
              "to": "control",
              "kind": "call",
              "arrowLabel": "TurnRootStarted",
              "title": "Fix one Turn",
              "detail": "`submit_agent_v2` freezes `TurnGate`, `TurnBudget`, `WorkContract`, and TaskPolicy; one ControlRecord creates the root WorkScope, root TaskStage, and Team (the first Turn also creates the lead instance and main thread).",
              "state": "root scope Open · root stage Queued",
              "event": "control_record",
              "waiting": "dispatch"
            },
            {
              "id": "q3",
              "from": "control",
              "to": "run",
              "kind": "call",
              "arrowLabel": "select stage → Running",
              "title": "Select one TaskStage",
              "detail": "`TeamDriver` picks runnable stages from the reduced DomainState and starts concurrent work up to TeamPolicy; with only the lead it still reuses `SingleAgentRunner / StepExecutor` and moves the stage to Running.",
              "state": "TaskStage Running",
              "waiting": "Runner"
            },
            {
              "id": "q4",
              "from": "run",
              "to": "ctx",
              "kind": "call",
              "arrowLabel": "build context",
              "title": "What the model sees",
              "detail": "ContextBuilder reads only what thread visibility allows: Shared in the same thread, Task(t) for the current Task, summary checkpoints, and explicitly materialized boundary material.",
              "state": "Context built",
              "waiting": "model"
            },
            {
              "id": "q5",
              "from": "ctx",
              "to": "llm",
              "kind": "call",
              "arrowLabel": "complete_stream(request)",
              "title": "One think",
              "detail": "With a UI sink it calls complete_stream; streaming sends only text deltas to the UI. AgentV2 always uses the budget ledger: reserve tokens before the call and settle against actual usage after it.",
              "state": "LLM call in flight",
              "event": "usage",
              "waiting": "reply / first token"
            },
            {
              "id": "q6",
              "from": "llm",
              "to": "run",
              "kind": "return",
              "arrowLabel": "LlmReply",
              "title": "Reply returns to the Runner",
              "detail": "The model returns final text. After the StepExecutor completion gate, the outcome goes back to the driver; this path writes no TurnLifecycle / TaskLifecycle event.",
              "state": "StepOutcome::Completed (candidate)",
              "event": "assistant_message",
              "waiting": "completion gate"
            },
            {
              "id": "q7",
              "from": "run",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "commit events",
              "title": "Written, then it counts",
              "detail": "`ControlTaskHost` appends snapshots and drafts through the same SessionWriter; control state and visible records share one JSONL log, but state is reduced only from control records.",
              "state": "events in JSONL",
              "event": "assistant_message / usage",
              "waiting": "settle"
            },
            {
              "id": "q8",
              "from": "control",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "close_record (one ControlRecord)",
              "title": "One record closes it",
              "detail": "TransitionTaskStage(Completed) and CloseWorkScope share one ControlRecord; the reducer applies all or nothing. Turn state is derived from the root WorkScope, not settled separately.",
              "state": "TaskStage Completed · WorkScope Closed",
              "event": "control_record",
              "waiting": "reducer"
            },
            {
              "id": "q9",
              "from": "control",
              "to": "cli",
              "kind": "return",
              "arrowLabel": "TurnView",
              "title": "Return the result",
              "detail": "`view_control` builds a `ControlTurnView` from the reduced scope / stage, including the wait chain, budget, and quarantine views; turn_lock is released.",
              "state": "terminal",
              "waiting": "nothing"
            }
          ],
          "afterword": "There is no hidden auto-retry step. Transport-level transient retries remain a request-level budget; AgentV2 never auto-restarts a Task, and legacy Sessions are never auto-resumed.",
          "boundary": "A control record does not exist before fsync and lands whole after it; external tool side effects are outside that atomic boundary.",
          "evidence": ["turn-submit", "turn-lock", "turn-root-started", "team-driver", "agent-v2-default", "context-visibility-v1", "control-reducer"]
        },
        {
          "id": "approval",
          "tab": "Tool approval",
          "tabMeta": "Bash · per-call approval",
          "title": "Bash: stop, decide, then continue",
          "intro": "Approval is still part of the durable state machine. AgentV2 uses a control record to move the TaskStage to Waiting(Approval); once Bash is in a writer-capable policy, every valid call still needs a human decision.",
          "participants": [
            {
              "id": "human",
              "label": "User · CLI"
            },
            {
              "id": "llm",
              "label": "LLM reply"
            },
            {
              "id": "step",
              "label": "StepExecutor"
            },
            {
              "id": "catalog",
              "label": "ToolCatalog · Approval"
            },
            {
              "id": "service",
              "label": "TurnService · control"
            },
            {
              "id": "writer",
              "label": "SessionWriter"
            },
            {
              "id": "command",
              "label": "CommandExecutor"
            }
          ],
          "steps": [
            {
              "id": "a1",
              "from": "llm",
              "to": "step",
              "kind": "return",
              "arrowLabel": "tool_call(Bash)",
              "title": "The model proposes a call",
              "detail": "The think LlmReply carries a Bash call. The default assistant tool set includes Bash; only a writer-capable TaskPolicy keeps it.",
              "state": "model reply received",
              "event": "assistant_message",
              "waiting": "tool plan"
            },
            {
              "id": "a2",
              "from": "step",
              "to": "catalog",
              "kind": "call",
              "arrowLabel": "plan_calls / decide_call",
              "title": "Decide whether a human is needed",
              "detail": "Tool and arguments must be valid. Bash’s ToolSpec declares requires_confirmation = true: no command name, AST, or risk tier auto-approves it; a response containing a call needing approval waits as one batch.",
              "state": "NeedsApproval",
              "event": "tool_call",
              "waiting": "human approval"
            },
            {
              "id": "a3",
              "from": "step",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolLifecycle · AwaitingApproval",
              "title": "Write the wait into the log",
              "detail": "`request_tool` writes the ToolLifecycle snapshot and batch index; ToolLifecycle is Audit visibility and never enters model context. Pending is derived from these events.",
              "state": "Tool AwaitingApproval",
              "event": "tool_lifecycle",
              "waiting": "control record"
            },
            {
              "id": "a4",
              "from": "step",
              "to": "service",
              "kind": "call",
              "arrowLabel": "TransitionTaskStage → Waiting",
              "title": "The TaskStage starts waiting",
              "detail": "The Runner returns NeedsConfirmation; AgentV2 writes one ControlRecord moving the TaskStage to Waiting(Approval) with a wait_reason. Waiting is durable state, not UI state.",
              "state": "Waiting(Approval)",
              "event": "control_record",
              "waiting": "human decision"
            },
            {
              "id": "a5",
              "from": "service",
              "to": "human",
              "kind": "pause",
              "arrowLabel": "pause and ask",
              "title": "Stop here",
              "detail": "The submit returns a pending batch and durable wait state; the approval queue shows the call and arguments and waits for approve, reject, or a modified decision. Approvals have no expiry.",
              "state": "waiting",
              "waiting": "user"
            },
            {
              "id": "a6",
              "from": "human",
              "to": "service",
              "kind": "call",
              "arrowLabel": "approve / reject batch",
              "title": "The human decision",
              "detail": "The decision is recorded per batch. `DecisionInput.modified_arguments` still exists and the CLI passes None; the lower-level API still accepts edits—a boundary that has not been closed.",
              "state": "decision submitted",
              "event": "tool_lifecycle",
              "waiting": "resume"
            },
            {
              "id": "a7",
              "from": "service",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolLifecycle decision + ControlRecord",
              "title": "Persist first, then resume",
              "detail": "Approval writes ToolLifecycle (Approved); the AgentV2 resume path writes another ControlRecord moving the TaskStage from Waiting to Running and prepares to resume the pending tool.",
              "state": "Approved → Running",
              "event": "control_record",
              "waiting": "execution"
            },
            {
              "id": "a8",
              "from": "service",
              "to": "command",
              "kind": "call",
              "arrowLabel": "run the approved Bash",
              "title": "The writer-effect isolation layer",
              "detail": "Bash in a writer-capable stage uses the writer-effect bridge: register a cgroup v2 process domain → admission → CommandExecutor runs inside it → empty-domain evidence. Without cgroup v2 it fails closed and never falls back to an ordinary shell.",
              "state": "Running",
              "waiting": "command exit"
            },
            {
              "id": "a9",
              "from": "command",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolResult + QuiescenceConfirmed",
              "title": "The result enters the log",
              "detail": "Lifecycle, output, cwd checkpoint, and paired ToolResult enter the log. A clean terminal state needs the process domain confirmed empty; otherwise the path is OutcomeUnknown + quarantine.",
              "state": "Succeeded / Failed / OutcomeUnknown",
              "event": "tool_lifecycle / tool_result",
              "waiting": "next think"
            },
            {
              "id": "a10",
              "from": "step",
              "to": "service",
              "kind": "commit",
              "arrowLabel": "completion gate → close_record",
              "title": "Close through the gate",
              "detail": "With no pending tool and the completion gate passed, close_record ends the stage and scope in one ControlRecord and returns the TurnView.",
              "state": "TaskStage / WorkScope Closed",
              "event": "control_record",
              "waiting": "TurnView returned"
            }
          ],
          "afterword": "A rejected call writes a Rejected ToolResult; a Running tool whose cancellation / cleanup is unknown lands in OutcomeUnknown and needs an explicit reconcile. Nothing is retried automatically.",
          "boundary": "Approval answers “may this run”, not OS isolation. writer-capable only says the stage has write capability; Bash's process domain and OS write sandbox are a separate layer, and reads and network remain unisolated.",
          "evidence": ["bash-confirm", "approval-confined", "tool-status", "command-exec", "writer-effect", "process-domain", "agent-v2-wait", "agent-v2-resume"]
        }
      ],
    },
    plan: {
      title: "Plan → Review → Execute: three different things",
      description:
        "The candidate plan, readiness review, user acceptance, and execution progress are four separate records. Collapsing them into “the plan passed” is the mistake this code is built to prevent.",
      stages: [
        {
          id: "candidate",
          flowLabel: "todo_write → candidate",
          title: "An immutable candidate version",
          body: "`todo_write` creates a PlanSnapshot with a `plan_id`, optional acceptance criteria, dependencies, and required tools. Deterministic validation checks unique IDs, non-empty acceptance criteria, resolvable acyclic dependencies, and available tools. Dependencies are validation only; they create no Tasks.",
        },
        {
          id: "review",
          flowLabel: "tool-free review",
          title: "A separate Reviewer with no tools",
          body: "After the candidate, a separate model request runs with no tools. Blocking findings go back to the planner for revision, at most two rounds. A failed review, invalid output, or exhausted revisions is not a pass; `Ready` only means it can be offered to the user.",
        },
        {
          id: "accept",
          flowLabel: "/execute + PlanAcceptance",
          title: "The user accepts a specific version",
          body: "`/execute` accepts only the latest plan version visible to Root with a Ready review. It records `PlanAcceptance(plan_id)` and creates an Execute Task bound to that ID. A later version does not rewrite a running execution.",
        },
        {
          id: "progress",
          flowLabel: "update_plan_progress",
          title: "Progress must cite evidence",
          body: "`update_plan_progress` during execution only appends progress; it does not rewrite the accepted PlanSnapshot. `completed` needs at least one successful ToolResult reference from the same Turn; `blocked` must state a reason.",
        },
        {
          id: "gate",
          flowLabel: "completion gate",
          title: "No evidence, no completion",
          body: "Before a plan-bound Task completes normally, every item must be completed with evidence. Unfinished or blocked items take the failure path. Changing the plan means a new `/plan` version and a new acceptance, not a quiet edit.",
        },
      ],
      guardrails: {
        title: "What you still cannot infer",
        items: [
          "Review Ready is readiness for acceptance, not a feasibility proof; it never accepts a plan automatically.",
          "Item dependencies do not create TaskStages or dispatch work; they participate only in structural validation and display.",
          "A `completed` evidence reference proves a successful ToolResult exists, not that semantic acceptance passed.",
          "Older plans without a review are not treated as accepted automatically.",
        ],
        evidence: ["readme-plan", "plan-acceptance", "plan-progress"],
      },
      gate: {
        title: "The completion gate is one merge point",
        body: "Budget closing, `final_answer`, and worker recovery settlement all pass through the same `completion_gate`. It checks Plan requirements, Verification requirements, and accepted-plan progress instead of letting separate branches each look complete.",
        items: [
          "A Plan Mode candidate needs a `Ready` review; an Execute Task needs a `PlanAcceptance` plan_id.",
          "When `verification_required` is set, the latest verification record must exist and be satisfied.",
          "All items in the accepted plan need completed progress citing a successful ToolResult.",
          "Worker stages inherit plan / verification requirements; switching roles cannot drop them.",
        ],
        evidence: ["completion-gate", "plan-review", "plan-progress", "readme-plan"],
      },
      evidence: ["plan-review", "plan-review-limit", "plan-acceptance", "plan-progress", "completion-gate"],
    },
  },
  collaboration: {
    "header": {
      "index": "04",
      "kicker": "COLLABORATION / WORK SCOPE TREE",
      "title": "Not resident Agents. A WorkScope tree.",
      "lede": "AgentV2 separates identity, waiting, and context: an AgentInstance owns a thread, a WorkScope owns waiting, budget, and delivery, and a TaskStage lives for one stage. It is the default and only writable profile for new Sessions: TeamDriver runs several TaskStages concurrently under TeamPolicy, and Team, Channel, TeamMessage, DiscussionRound / Vote / TeamDecision, Blackboard, and WorkspaceWriteLease all land in the same v16 JSONL. AgentV1 and its gates are removed; Legacy is read-only, and old AgentV1 Sessions fail closed on open."
    },
    "explorer": {
      "title": "Five topologies: Team, completion, discussion, write lease, and read-only legacy",
      "description": "Pick one. The graph shows only current AgentV2 collaboration paths or read-only views of old logs; policy, budget, and boundaries sit alongside.",
      "modeLabel": "Collaboration mode",
      "resultLabel": "What actually happens",
      "caveatLabel": "Boundary",
      "diagramAlt": "Collaboration topology",
      "modes": [
        {
          "id": "team",
          "label": "form_team · Team",
          "badge": "default path",
          "badgeTone": "commit",
          "summary": "Every new Session is AgentV2. TeamDriver runs several TaskStages concurrently inside one Turn under TeamPolicy; `form_team` selects an authorized host template (`template_id` + closed params) and is the only current worker dispatch entry.",
          "direction": "LR",
          "nodes": [
            {
              "id": "lead",
              "label": "lead stage · form_team",
              "tone": "model"
            },
            {
              "id": "team",
              "label": "Team · channel / discussion",
              "tone": "human"
            },
            {
              "id": "workers",
              "label": "worker stages × N · concurrent",
              "tone": "neutral"
            },
            {
              "id": "lease",
              "label": "WorkspaceWriteLease",
              "tone": "warn"
            }
          ],
          "edges": [
            {
              "from": "lead",
              "to": "team",
              "label": "form_team",
              "kind": "call"
            },
            {
              "from": "team",
              "to": "workers",
              "label": "bounded concurrency",
              "kind": "call"
            },
            {
              "from": "workers",
              "to": "lease",
              "label": "writer tools · acquire",
              "kind": "state"
            },
            {
              "from": "team",
              "to": "workers",
              "label": "messages / vote / blackboard",
              "kind": "data"
            }
          ],
          "bullets": ["Every new Session is `agent_v2`, with no gate; `/new`, `--new`, and the initial workspace Session create it directly, and `/new --agent-v2` is only an alias. AgentV1, `agent_v1_*`, and `agent_v2_collective_gate` are removed, stale keys are ignored, and old AgentV1 Sessions fail closed without migration.", "`TeamDriver` takes runnable stages from the durable DomainState and runs bounded concurrency under TeamPolicy (defaults: max_members 8, max_concurrent_agents 4, max_rounds 3). `form_team` is the only current dispatch entry; `spawn_agent` / `invite_agent` and others remain only for parsing and replay.", "The host catalog contains built-in assistant / researcher / reviewer and absorbs `agent.agents` profiles; a default AgentV2 root stage can dispatch all three (subject to host config and TeamPolicy). `form_team` members choose with `template_id` (legacy `agent_id` is an alias), and `params` may contain only schema-declared bool / enum / bounded string values—at most 8 entries, string values at most 64 bytes.", "The built-in `reviewer` is a read-only code-review template: its only tool is Read and it cannot delegate; `focus` is one of correctness / concurrency / security / performance (default correctness), and optional `language` is an identifier of at most 24 characters. Template selection and parameters cannot add tools or permissions.", "Every control change still goes through the same ControlRecord sequence: a single control writer and concurrent model calls are two different things. Team / Channel / TeamMessage / DiscussionRound / Vote / TeamDecision / Blackboard / WorkspaceWriteLease all go through the reducer.", "Writer tools first take the team-scoped WorkspaceWriteLease; if it is busy, the stage enters durable `Waiting(WorkspaceWriteLease)` and resumes the pending Approved call on release or crash reopen."],
          "caveat": "Still one process: no cross-process / network Agents, MCP/A2A, or resident daemon. The fixed Phase 6 gate passed on 2026-12-30 (18/18, +0.57% median), but p90 and same-quality readings still diverge.",
          "evidence": ["agent-v2-default", "agent-v1-removal", "collective-types", "team-driver", "write-lease", "collective-ops", "template-catalog", "template-authorization", "template-params", "builtin-reviewer", "agent-template-binding", "form-team-template"]
        },
        {
          "id": "completion",
          "label": "Worker completion contract",
          "badge": "runtime-owned",
          "badgeTone": "warn",
          "summary": "Every `form_team` member carries a `completion`: `reply` / `read_result` / `write_result` decides how the worker ends, and `finish_task` / `wait_for_team` are no longer offered to the model.",
          "direction": "LR",
          "nodes": [
            {
              "id": "lead",
              "label": "lead · form_team",
              "tone": "model"
            },
            {
              "id": "worker",
              "label": "worker stage · completion contract",
              "tone": "neutral"
            },
            {
              "id": "report",
              "label": "ToolResult / TaskResultDelivered · report",
              "tone": "commit"
            }
          ],
          "edges": [
            {
              "from": "lead",
              "to": "worker",
              "label": "goal + completion",
              "kind": "call"
            },
            {
              "from": "worker",
              "to": "report",
              "label": "read_result / write_result / reply",
              "kind": "state"
            }
          ],
          "bullets": [
            "`completion: read_result` returns the real ToolResult as the worker report right after a successful Read-only batch and ends the worker; `write_result` ends after a successful write-only tool batch; `reply` is for tasks that must reason over tool results.",
            "When the goal clearly needs analysis, lookup, confirmation, or voting, the runtime conservatively falls back to `reply`; a plain-text answer that does not satisfy the contract is not completion.",
            "A successful final write batch (including after approval resume) completes from the persisted result without asking the model to write again. `finish_task`, `wait_for_team`, `ack_messages`, `spawn_agent`, and `invite_agent` remain for parsing / replay only and are not offered to an AgentV2 model.",
            "`form_team` is still the only dispatch entry; a worker cannot form another team and does not see `ask_user_question`."
          ],
          "caveat": "The `ControlPlaneTool` enum still lists 21 tools, but the model-visible surface is trimmed by the task view, TeamPolicy, task flags, and role; an enum variant does not mean the model can call it.",
          "evidence": [
            "form-team",
            "form-team-completion",
            "control-plane",
            "team-driver"
          ]
        },
        {
          "id": "discussion",
          "label": "Discussion, votes, and blackboard",
          "badge": "explicit task opt-in",
          "badgeTone": "warn",
          "summary": "Ordinary tasks do not load discussion / blackboard schemas; only an explicit task request adds `open_discussion` / `propose` / `critique` / `cast_vote` / `close_discussion` / `request_decision` and blackboard tools to the surface.",
          "direction": "LR",
          "nodes": [
            {
              "id": "lead",
              "label": "lead stage",
              "tone": "model"
            },
            {
              "id": "round",
              "label": "DiscussionRound · proposals / votes",
              "tone": "human"
            },
            {
              "id": "members",
              "label": "members · propose / critique / vote",
              "tone": "neutral"
            },
            {
              "id": "decision",
              "label": "TeamDecision · Decision message",
              "tone": "commit"
            },
            {
              "id": "blackboard",
              "label": "Blackboard · CAS entries",
              "tone": "warn"
            }
          ],
          "edges": [
            {
              "from": "lead",
              "to": "round",
              "label": "open_discussion",
              "kind": "call"
            },
            {
              "from": "members",
              "to": "round",
              "label": "propose / critique / cast_vote",
              "kind": "call"
            },
            {
              "from": "round",
              "to": "decision",
              "label": "quorum / leader decision",
              "kind": "state"
            },
            {
              "from": "decision",
              "to": "members",
              "label": "Decision message",
              "kind": "data"
            },
            {
              "from": "lead",
              "to": "blackboard",
              "label": "blackboard_put / get / list",
              "kind": "call"
            }
          ],
          "bullets": [
            "A discussion round supports leader / quorum / unanimous and a deadline; `quorum` closes as Rejected when remaining votes cannot make any proposal pass, `unanimous` closes on any Reject, and a leader's `request_decision` must carry an evidence message from the round channel.",
            "Participants are only members still able to act; an unreachable quorum is rejected when opening, the runtime closes once as NoQuorum without reopening or voting for anyone, and omitting participants includes the currently actionable members.",
            "`blackboard_put/get/list` use `expected_version` CAS with size / entry limits; messages, votes, discussions, and blackboard content enter context as untrusted boundary material, and cross-Team references are rejected.",
            "`open_discussion` / `propose` / `cast_vote` can chain inside one model response: the runtime resolves the sole open round / proposal in the caller's team, while the reducer still performs authoritative validation."
          ],
          "caveat": "Not a general message bus or RPC: no cross-process or cross-Team communication; the default inbox window is 12 messages / 16 KiB, each round allows 16 messages, and overflow is clipped.",
          "evidence": [
            "control-plane",
            "collective-types",
            "collective-ops",
            "turn-limits"
          ]
        },
        {
          "id": "write-lease",
          "label": "WorkspaceWriteLease",
          "badge": "serialized writers",
          "badgeTone": "warn",
          "summary": "Concurrent stages may call models at the same time, but writer tools must first take a team-level workspace write lease; a busy lease parks the stage in durable `Waiting(WorkspaceWriteLease)`.",
          "direction": "LR",
          "nodes": [
            {
              "id": "writerA",
              "label": "worker A · writer tools",
              "tone": "model"
            },
            {
              "id": "lease",
              "label": "WorkspaceWriteLease",
              "tone": "warn"
            },
            {
              "id": "writerB",
              "label": "worker B · writer tools",
              "tone": "neutral"
            },
            {
              "id": "restore",
              "label": "crash reopen · stale release",
              "tone": "commit"
            }
          ],
          "edges": [
            {
              "from": "writerA",
              "to": "lease",
              "label": "acquire",
              "kind": "call"
            },
            {
              "from": "writerB",
              "to": "lease",
              "label": "wait · FIFO",
              "kind": "call"
            },
            {
              "from": "lease",
              "to": "writerA",
              "label": "release → wake next",
              "kind": "state"
            },
            {
              "from": "restore",
              "to": "lease",
              "label": "recover pending Approved call",
              "kind": "state"
            }
          ],
          "bullets": [
            "Writer tools acquire the lease before `claim_tool` / admission; while it is busy the tool neither runs nor consumes tool-call budget, and the stage enters durable `Waiting(WorkspaceWriteLease)`. Waiting over 30s fails the stage with Conflict.",
            "Release wakes waiters in FIFO order; cancel and close paths release; after a crash reopen the new driver releases the stale lease and resumes from the persisted pending Approved snapshot without calling the model again.",
            "Bash still asks before every valid call and, in a writer-capable stage, uses a cgroup v2 process domain and QuiescenceConfirmed; without cgroup v2 it fails closed.",
            "The write lease constrains workspace writes only: reads, network, cross-Agent credentials, and OS permission domains are outside its guarantee."
          ],
          "caveat": "The lease is in-process control-plane state; it is not a cross-host lock, and it does not make Write an atomic filesystem transaction.",
          "evidence": [
            "write-lease",
            "writer-effect",
            "process-domain",
            "bash-confirm",
            "approval-confined"
          ]
        },
        {
          "id": "legacy-fork",
          "label": "Legacy Fork",
          "badge": "read-only history",
          "badgeTone": "neutral",
          "summary": "Old fork_tasks, delegate_task, and parallel Branch records remain readable as legacy logs, but there is no new execution path for any of them.",
          "direction": "TB",
          "nodes": [
            {
              "id": "parent",
              "label": "Legacy Root Task",
              "tone": "model"
            },
            {
              "id": "a",
              "label": "Branch A",
              "tone": "neutral"
            },
            {
              "id": "b",
              "label": "Branch B",
              "tone": "neutral"
            },
            {
              "id": "c",
              "label": "Branch C",
              "tone": "neutral"
            },
            {
              "id": "d",
              "label": "Branch D",
              "tone": "neutral"
            },
            {
              "id": "merge",
              "label": "Merge gate",
              "tone": "commit"
            }
          ],
          "edges": [
            {
              "from": "parent",
              "to": "a",
              "label": "fork",
              "kind": "call"
            },
            {
              "from": "parent",
              "to": "b",
              "label": "fork",
              "kind": "call"
            },
            {
              "from": "parent",
              "to": "c",
              "label": "fork",
              "kind": "call"
            },
            {
              "from": "parent",
              "to": "d",
              "label": "fork",
              "kind": "call"
            },
            {
              "from": "a",
              "to": "merge",
              "label": "result",
              "kind": "merge"
            },
            {
              "from": "b",
              "to": "merge",
              "label": "result",
              "kind": "merge"
            },
            {
              "from": "c",
              "to": "merge",
              "label": "result",
              "kind": "merge"
            },
            {
              "from": "d",
              "to": "merge",
              "label": "result",
              "kind": "merge"
            }
          ],
          "bullets": [
            "`TaskKind::Branch`, Handoff, and Workflow event values survive only for Legacy read-only decode or control-record compatibility; AgentV2 is the only writable profile.",
            "A legacy Session opens without a writer lease, projection repair, or normalization write; every mutate returns NotSupported.",
            "An old AgentV1 Session (control-record profile) is not Legacy: it fails closed on open in this build, with no migration or resume; rollback needs both the old binary and its data."
          ],
          "caveat": "Only for reading old logs, not current capability; rolling back to an old binary needs the pre-upgrade backup, and that binary cannot read the new schema / format.",
          "evidence": [
            "profile-decision",
            "legacy-cutover",
            "agent-v1-removal"
          ]
        }
      ]
    },
    "formula": {
      "title": "Effective policy only intersects",
      "expression": "Root = instancePolicy ∩ TurnGate · Worker = target ∩ predecessor ∩ TurnGate ∩ TeamPolicy",
      "cases": [
        {
          "kind": "Root",
          "rule": "The lead InstancePolicy ∩ the new TurnGate; the first Turn freezes the definition snapshot."
        },
        {
          "kind": "Worker",
          "rule": "`form_team` picks a host template authorized by the parent `spawn_targets` and validates its params; template upper bound ∩ parent TaskPolicy ∩ TurnGate, with budgets and limits taking minima."
        },
        {
          "kind": "TeamPolicy",
          "rule": "Bounds members / concurrency / rounds / messages / write lease / discussion and blackboard tools; it never expands policy."
        },
        {
          "kind": "Template",
          "rule": "A host template owns instructions / tool upper bounds / targets / budget defaults / model_binding / parameter schema; the model only selects the template id and bool / string params declared by it, never policy."
        },
        {
          "kind": "Model binding",
          "rule": "An already-frozen parent model_binding wins over a template binding, which cannot replace it; with no binding, the global transport remains."
        }
      ],
      "caveat": "Template selection and parameters grant no extra capability; neither TurnGate nor TeamPolicy is per-call authorization; approval is still decided by ToolCatalog and the durable decision state machine. AgentV1's `transfer_to_agent` / `run_workflow` / `fork_tasks` / `delegate_task` execution paths and `agent_v1_*` gates are removed; `spawn_agent` and others remain only for parsing / replay compatibility.",
      "evidence": ["effective-policy", "agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "control-plane", "collective-types", "model-binding", "turn-gate"]
    },
    "limits": {
      "title": "Limits belong to the Turn or to one stage",
      "stats": [
        {
          "value": "8",
          "label": "AgentInstances per Turn",
          "note": "TurnLimits.max_agents"
        },
        {
          "value": "3",
          "label": "spawn depth",
          "note": "max_spawn_depth"
        },
        {
          "value": "4",
          "label": "concurrent Team stages",
          "note": "TeamPolicy.max_concurrent_agents"
        },
        {
          "value": "8 / 16",
          "label": "Team members / messages per round",
          "note": "TeamPolicy.max_members / max_messages_per_round"
        },
        {
          "value": "48",
          "label": "default max_steps / stage",
          "note": "from AgentConfig"
        },
        {
          "value": "always",
          "label": "budget gate (internal)",
          "note": "AgentV2 always reserves / settles"
        },
        {
          "value": "4",
          "label": "max_inflight_per_model",
          "note": "concurrent requests per provider/model"
        },
        {
          "value": "≤8 / ≤64B",
          "label": "template params / string value",
          "note": "closed schema; bool / enum / bounded string"
        }
      ],
      "note": "These limits freeze per Turn in TurnLimits / TeamPolicy; budget, steps, and deadline follow the WorkScope BudgetLedger / TaskPolicy. TurnLimits still keeps max_handoffs = 4, but current AgentV2 has no new handoff execution path.",
      "evidence": ["turn-limits", "collective-types", "config-defaults", "budget-ledger", "collective-ops", "collective-record", "template-params"]
    },
    "stateMachine": {
      "title": "The TaskStage state machine: Waiting is not the end",
      "body": "`TaskStageStatus` has eight values. Waiting carries a `wait_reason` (Children / Approval / Answer / ToolReconcile / WorkspaceQuarantine / Message / DiscussionRound / WorkspaceWriteLease). Current AgentV2 is driven concurrently by TeamDriver under TeamPolicy; HandedOff and the nine-value AgentTaskStatus belong only to legacy / old-AgentV1 read compatibility.",
      "note": "The full transition table is `TASK_STAGE` in `agent-state::execution::state`; Queued can only go to Running or Cancelled, and a terminal state never changes.",
      "evidence": [
        "task-stage-transitions",
        "task-stage",
        "collective-types"
      ]
    }
  },
  state: {
    "header": {
      "index": "05",
      "kicker": "TRUTH & RECOVERY / 状态与恢复",
      "title": "What counts as fact, and what survives a crash",
      "lede": "It is easy to mistake “there is a database” for “the database stores the state”. Here JSONL control records are authoritative; SQLite can lag, can be rebuilt, and does not share a transaction with JSONL."
    },
    "persistence": {
      "title": "Write and open: three protocols",
      "description": "A Session has three key paths: the writer-lease gate, ControlRecord reduction for AgentV2, and opening under an execution profile. Opening is not resume.",
      "tabLabel": "Choose a flow",
      "panels": [
        {
          "id": "write",
          "label": "Write",
          "title": "SessionWriter · writer gate",
          "body": "The default control path replays current logs and validates before appending a whole ControlRecord; visible events (AssistantMessage / ToolResult, …) still enter the same event stream.",
          "flow": {
            "direction": "TB",
            "nodes": [
              {
                "id": "caller",
                "label": "TaskHost / TurnService",
                "tone": "neutral"
              },
              {
                "id": "writer",
                "label": "SessionWriter",
                "tone": "model"
              },
              {
                "id": "gate",
                "label": "writer gate · lease / dedupe",
                "tone": "warn"
              },
              {
                "id": "jsonl",
                "label": "JsonlEventStore · append + fsync",
                "tone": "commit"
              },
              {
                "id": "project",
                "label": "SQLite projection · EventCache",
                "tone": "model"
              },
              {
                "id": "observe",
                "label": "CommitObserver · UI",
                "tone": "neutral"
              }
            ],
            "edges": [
              {
                "from": "caller",
                "to": "writer",
                "label": "commit(drafts)",
                "kind": "call"
              },
              {
                "from": "writer",
                "to": "gate",
                "label": "begin_writer_commit",
                "kind": "call"
              },
              {
                "from": "gate",
                "to": "jsonl",
                "label": "known keys checked",
                "kind": "state"
              },
              {
                "from": "jsonl",
                "to": "project",
                "label": "events committed",
                "kind": "state"
              },
              {
                "from": "project",
                "to": "observe",
                "label": "publish after apply",
                "kind": "call"
              }
            ]
          },
          "bullets": [
            "The writer gate renews the lease, appends JSONL, and writes projections in one holding period; the next commit from an old writer is rejected by epoch.",
            "If SQLite projection fails after JSONL succeeded, commit returns `projection_error` and marks health stale; `commit_control` also replays and validates the whole record before appending.",
            "Multiple JSONL records are not a database transaction; a torn tail is truncated or recovered before the next write. On SQLite loss, part of the metadata can come back from JSONL headers."
          ],
          "evidence": [
            "writer-commit",
            "writer-projection",
            "jsonl-append",
            "sqlite-schema"
          ]
        },
        {
          "id": "control",
          "label": "Control record",
          "title": "ControlRecord: the transaction unit of control state",
          "body": "The current control path does not write several lifecycle events; it submits one `ControlRecord` with a `changes` array. The reducer validates all of it before applying.",
          "flow": {
            "direction": "TB",
            "nodes": [
              {
                "id": "snapshot",
                "label": "OpenedControlWriter · replay_control_events",
                "tone": "neutral"
              },
              {
                "id": "validate",
                "label": "validate_state",
                "tone": "warn"
              },
              {
                "id": "journal",
                "label": "ControlJournal · command_key idempotency",
                "tone": "warn"
              },
              {
                "id": "record",
                "label": "one ControlRecord → JSONL",
                "tone": "commit"
              },
              {
                "id": "reduce",
                "label": "apply_control_record",
                "tone": "model"
              },
              {
                "id": "state",
                "label": "DomainState · turn / scope / stage / ledger",
                "tone": "commit"
              },
              {
                "id": "view",
                "label": "ControlTurnView",
                "tone": "neutral"
              }
            ],
            "edges": [
              {
                "from": "snapshot",
                "to": "validate",
                "label": "rebuild",
                "kind": "call"
              },
              {
                "from": "validate",
                "to": "journal",
                "label": "invariants ok",
                "kind": "call"
              },
              {
                "from": "journal",
                "to": "record",
                "label": "prepare",
                "kind": "call"
              },
              {
                "from": "record",
                "to": "reduce",
                "label": "one record",
                "kind": "state"
              },
              {
                "from": "reduce",
                "to": "state",
                "label": "all changes or none",
                "kind": "state"
              },
              {
                "from": "state",
                "to": "view",
                "label": "projection",
                "kind": "return"
              }
            ]
          },
          "bullets": [
            "`ControlRecord` carries transition_id, command_key, cause, turn_id, source_stage_id, context_thread_id, and changes. TurnRootStarted / SpawnCommitted / TaskResultDelivered and AgentV2's CreateTeam / PostTeamMessage / CastTeamVote / AcquireWorkspaceWriteLease are all change variants; old Handoff / Workflow changes survive only in historical records and decode compatibility.",
            "`commit_control` re-reads the latest log, replays and runs `validate_state`, then appends only that record inside the writer gate; `control_command` is a rebuildable (command_key → transition) idempotency index.",
            "A retry with the same key and digest returns the old result (Duplicate); the same key with a different payload is Conflict. The reducer never applies half of a changes list."
          ],
          "evidence": [
            "control-record",
            "control-reducer",
            "control-journal",
            "control-command",
            "collective-types",
            "write-lease"
          ]
        },
        {
          "id": "recover",
          "label": "Open / profile",
          "title": "SessionOpener · decide_profile",
          "body": "Opening first decides the Session's execution profile (legacy / agent_v2) and then picks one of two paths; only the writable path needs a lease.",
          "flow": {
            "direction": "TB",
            "nodes": [
              {
                "id": "runtime",
                "label": "SessionRuntime::open",
                "tone": "model"
              },
              {
                "id": "decide",
                "label": "decide_profile(JSONL header, SQLite)",
                "tone": "warn"
              },
              {
                "id": "v1",
                "label": "SessionOpener::open_control_for_write (agent_v2)",
                "tone": "commit"
              },
              {
                "id": "legacy",
                "label": "SessionOpener::open_legacy_read_only",
                "tone": "neutral"
              },
              {
                "id": "replay",
                "label": "replay_control_events → validate_state",
                "tone": "commit"
              },
              {
                "id": "restore",
                "label": "restore DomainState + wait / budget",
                "tone": "commit"
              },
              {
                "id": "report",
                "label": "ControlTurnView / Legacy read-only views",
                "tone": "neutral"
              }
            ],
            "edges": [
              {
                "from": "runtime",
                "to": "decide",
                "label": "profile",
                "kind": "call"
              },
              {
                "from": "decide",
                "to": "v1",
                "label": "agent_v2",
                "kind": "call"
              },
              {
                "from": "decide",
                "to": "legacy",
                "label": "legacy (read-only)",
                "kind": "call"
              },
              {
                "from": "v1",
                "to": "replay",
                "label": "control records",
                "kind": "state"
              },
              {
                "from": "replay",
                "to": "restore",
                "label": "invariants",
                "kind": "state"
              },
              {
                "from": "restore",
                "to": "report",
                "label": "read",
                "kind": "return"
              }
            ]
          },
          "bullets": [
            "`decide_profile` compares the JSONL header with SQLite's execution_profile first (now only legacy / agent_v2): a mismatch, one-sided claim, or mixed write fails closed; the old agent_v1 value no longer parses and old AgentV1 Sessions are not opened.",
            "Legacy goes through `open_legacy_read_only`: no lease, no projection repair, no normalization writes, only a read-only in-memory index; every mutating entrypoint returns NotSupported before writing.",
            "`agent_v2` goes through the control opener: replay control records from JSONL, validate state, then build DomainState. Opening normalizes only; it never auto-resumes or calls the model."
          ],
          "evidence": [
            "profile-decision",
            "legacy-cutover",
            "control-reducer",
            "session-opener"
          ]
        }
      ],
      "note": "ControlRecord makes a multi-object transition all-or-nothing; JSONL and SQLite writes are still not transactional, and legacy read-only plus external side effects remain boundaries. The main ones follow."
    },
    "dual": {
      "title": "Two stores, two responsibilities",
      "description": "One question separates them: if this data is lost, can the business be rebuilt from the event log?",
      "columns": {
        "jsonl": {
          "title": "JSONL event log",
          "tag": "authoritative",
          "body": "`sessions/<workspace>/<session>/events.jsonl` holds the full event sequence and ControlRecord (format v16). Sequence is the only ordering key."
        },
        "sqlite": {
          "title": "SQLite",
          "tag": "index and lease",
          "body": "`sessions.db` (schema v5) holds session metadata, writer lease, dedupe, execution_profile, workspace binding, and the control_command idempotency index."
        }
      },
      "rows": [
        {
          "label": "Owns",
          "jsonl": "Turn / WorkScope / TaskStage / Team / Message / Tool / Plan ... events and ControlRecord",
          "sqlite": "session metadata, writer lease / epoch, dedupe, execution_profile, control_command"
        },
        {
          "label": "Authority",
          "jsonl": "authoritative state; losing it loses history",
          "sqlite": "a rebuildable index; control_command is rebuilt from the log; never authoritative"
        },
        {
          "label": "After loss",
          "jsonl": "the historical events themselves cannot be recovered",
          "sqlite": "dedupe / progress and control_command rebuild from the log; archived / deleting metadata may be lost"
        },
        {
          "label": "Consistency",
          "jsonl": "append + fsync first, then let projections catch up",
          "sqlite": "may lag or be rebuilt; no atomic transaction with JSONL"
        },
        {
          "label": "Who owns it",
          "jsonl": "agent-storage::JsonlEventStore",
          "sqlite": "agent-storage::SqliteSessionManager / Projection"
        }
      ],
      "note": "SQLite schema v5 has no Turn / TaskStage / WorkScope / Team state tables; execution_profile is Session metadata and control_command is an idempotency query cache. Do not read last_seq as an independent execution-state copy.",
      "evidence": [
        "jsonl-store",
        "sqlite-schema",
        "control-command",
        "session-profile",
        "writer-commit",
        "collective-types"
      ]
    },
    "event": {
      "title": "The skeleton of an event",
      "body": "An event is not a “chat message”. It binds correlation IDs, visibility, time, and typed ContentItems; in AgentV2 a context_thread_id says which thread's Viewer may see a record, and a ControlRecord is the atomic payload of control state (JSONL format v16).",
      "fields": [
        {
          "name": "event_id · sequence",
          "description": "The event’s own ID and a contiguous per-Session sequence; sequence is the only ordering key."
        },
        {
          "name": "turn_id · execution_id · task_id · parent_task_id · agent_id",
          "description": "Legacy events attach the record to a Turn, attempt, Task tree, and Agent; the AgentV2 ControlRecord uses source_stage_id / source_instance_id and context_thread_id."
        },
        {
          "name": "kind · content[]",
          "description": "The event kind and typed content items; an empty event cannot be written."
        },
        {
          "name": "occurred_at · visibility",
          "description": "Wall-clock time is for display, not ordering; AgentV2 scopes Shared to the same thread, Task(t) to the current Task, and keeps Audit / UserOnly out of the model."
        },
        {
          "name": "context_thread_id · visibility",
          "description": "The lane and access level of model-visible AgentV2 content; missing or unclassifiable content fails closed."
        },
        {
          "name": "correlation_id · causation_id",
          "description": "Reserved trace fields; production constructors mostly leave them None, so locating work relies on the IDs and sequence above."
        },
        {
          "name": "dedupe_key (from EventDraft)",
          "description": "Unique inside the Session; a repeated submission during recovery hits it and writes no new line."
        }
      ],
      "note": "Full auditing lives in the event stream; log level is not an operation audit. `/trace`, `/failures`, `/recovery`, `/team`, `/messages`, and `/cost` are diagnostics over current events / in-memory reports. An AgentV2 Turn no longer writes TurnLifecycle.",
      "evidence": [
        "event-envelope",
        "event-kinds",
        "control-record"
      ]
    },
    "vocabulary": {
      "title": "23 event kinds, still one ledger",
      "body": "The enum still has 23 event kinds. `ControlRecord` is the AgentV2 control envelope: its changes can be TurnRootStarted, SpawnCommitted … TaskResultDelivered, or CreateTeam, PostTeamMessage, CastTeamVote, AcquireWorkspaceWriteLease, and so on. AgentV2 adds no EventKind.",
      "note": "Source: the `EventKind` enum at baseline c30a49a. ContentItem has more variants than event kinds; legacy TurnLifecycle / TaskLifecycle remain readable, but a new AgentV2 Turn does not write them.",
      "evidence": [
        "event-kinds"
      ]
    },
    "limits": {
      "title": "Known recovery boundaries",
      "items": [
        {
          "title": "Two stores still have no transaction",
          "body": "A ControlRecord’s changes reduce atomically, but JSONL append and SQLite projection are still two steps; a failed projection can stay stale. External tool side effects are outside that boundary too."
        },
        {
          "title": "Legacy is read-only; AgentV1 is removed",
          "body": "A legacy Session cannot continue: no writer lease, no normalization. Old AgentV1 Sessions fail closed on open in this build, with no migration or resume; `execution_profile` accepts only legacy / agent_v2, and rollback requires the old binary plus the pre-upgrade backup."
        },
        {
          "title": "The value gate passed, with a limited reading",
          "body": "The 2026-12-30 fixed gate: 18/18 success, 15/15 structural checks, median 3,457.0 ms versus the measurement-only AgentV1 baseline's 3,437.5 ms (+0.57%), with no waiver. p90 was 8,570 ms versus 4,813 ms, most baseline runs stopped early on structural checks, and the frozen-baseline reanalysis notes these are not comparable populations."
        },
        {
          "title": "AgentV2 concurrency serializes through a write lease",
          "body": "TeamDriver allows several concurrent TaskStages, but writer tools first take the WorkspaceWriteLease; a busy lease persists Waiting(WorkspaceWriteLease). The writer boundary is still one; read/network and cross-process isolation are not promised."
        },
        {
          "title": "Writer-capable Bash has a platform prerequisite",
          "body": "Bash in a writer-capable stage needs a cgroup v2 process domain and fails closed without one; the OS write sandbox also only restricts writes, leaving reads, network, and total resources unisolated."
        },
        {
          "title": "OutcomeUnknown / quarantine still need a human",
          "body": "Cancellation, expiry, or unknown cleanup can leave OutcomeUnknown or durable quarantine; nothing retries or clears it automatically."
        }
      ],
      "evidence": ["control-reducer", "profile-decision", "process-domain", "workspace-quarantine", "collective-record", "frozen-reanalysis", "collective-types", "write-lease"]
    }
  },
  boundaries: {
    "header": {
      "index": "06",
      "kicker": "PERMISSION ≠ ISOLATION / 工具与边界",
      "title": "Being allowed is not being isolated",
      "lede": "The profile (only legacy / agent_v2), frozen policy, and approval decide what this Turn can do; the execution layer limits what it can touch. These are separate mechanisms; treating them as one safety guarantee is the misread this chapter avoids."
    },
    "gates": {
      "title": "Five boundaries, five jobs",
      "description": "From workspace trust and Session profile through frozen policy and approval to execution isolation—each layer has one job.",
      "items": [
        {
          "number": "01",
          "title": "Workspace Trust",
          "body": "At startup, trust is matched exactly by canonical workspace; untrusted means no Session opens. Interactive mode asks; non-interactive needs an explicit flag.",
          "limit": "Not per-call authorization; it does not stop workspace code from reading external files or using the network. When AppHome is inside the workspace, trust is process-local only.",
          "evidence": [
            "trust-store"
          ]
        },
        {
          "number": "02",
          "title": "Session profile: AgentV2 is the default and only writable profile",
          "body": "`execution_profile` now has only legacy / agent_v2. `/new`, `--new`, and the initial workspace Session create agent_v2 directly, with no gate; `/new --agent-v1` no longer exists. Old AgentV1 Sessions fail closed on open; stale `agent_v2_collective_gate` / `agent_v1_*` keys in config are ignored. Legacy is read-only.",
          "limit": "The profile is not per-call authorization; it does not decide whether an individual call is allowed.",
          "evidence": ["session-profile", "agent-v2-default", "agent-v1-removal", "profile-decision"]
        },
        {
          "number": "03",
          "title": "Agent templates, capability, and frozen policy",
          "body": "`AgentDefinition` instructions / tools / collaboration upper bounds / budget defaults / model_binding / parameter schema all belong to a host template; built-in assistant / researcher / reviewer and `agent.agents.<role>` compile from the same catalog. In AgentV2 a model may only choose a `template_id` authorized by frozen `spawn_targets` and supply values for its closed parameters; parameters render only as a data block after host instructions and cannot affect policy. Template upper bounds freeze into InstancePolicy first, then `effective_policy` intersects with parent TaskPolicy and TurnGate; TaskStage stores the full TaskPolicy and resume never recomputes it. A child also freezes template id / version / effective params / rendered instructions, and recovery never consults the catalog again.",
          "limit": "Not an OS permission domain; template parameters are untrusted model data, shape-checked but never permissions, and cannot name tools, targets, budgets, or models. No per-agent file / network / credential space; old `AgentDefinition.model` is still unused; the catalog comes only from host code and config, never workspace files; edits should bump the version and never change an already frozen child.",
          "evidence": ["effective-policy", "turn-gate", "agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "template-adr"]
        },
        {
          "number": "04",
          "title": "Call approval",
          "body": "`ToolCatalog::decide_call`, the approval policy, and the durable tool state machine. Production defaults to `Approval::confined()`; every valid Bash call asks, never auto-approved from an AST. `ask_all_approvals` switches every side-effect tool to asking. AgentV2's multiple pending batches share one approval queue.",
          "limit": "Does not grant extra authority and is not a sandbox; approval has no expiry time today.",
          "evidence": ["approval-confined", "bash-confirm", "agent-v2-wait"]
        },
        {
          "number": "05",
          "title": "Execution isolation",
          "body": "Read / Write path fences, Bash working-directory boundary, environment allowlist, timeouts, output limits, process-group cleanup, plus Seatbelt / Landlock write restrictions where available. Bash in a writer-capable stage also uses a cgroup v2 process domain and QuiescenceConfirmed. AgentV2 writer tools first take the WorkspaceWriteLease; a busy lease waits.",
          "limit": "The OS sandbox restricts writes only and depends on a backend; reads and network are not isolated. Writer-capable Bash fails closed without cgroup v2.",
          "evidence": [
            "sandbox",
            "command-exec",
            "process-domain"
          ]
        }
      ]
    },
    "tools": {
      "title": "Only four catalog tools",
      "description": "They enter ToolCatalog with approval decisions and ToolExecution lifecycles. Visibility still depends on TaskPolicy; the default assistant includes Write / Bash, and AgentV2 writer tools also take a workspace write lease first.",
      "constraintsLabel": "Key constraints",
      "items": [
        {
          "name": "Read",
          "tag": "Pure · auto",
          "body": "Reads bounded content from the workspace and scratch; path fences stop traversal or symlink escape.",
          "constraints": [
            "FD path fence",
            "max 64 KiB result",
            "no shell"
          ],
          "evidence": [
            "tool-catalog",
            "read-limit",
            "sandbox"
          ]
        },
        {
          "name": "Write",
          "tag": "NonIdempotent · auto inside workspace",
          "body": "Auto inside a writable workspace root; rejected outside. AgentV2 writer tools first acquire the WorkspaceWriteLease; only `ask_all_approvals` turns them into per-call questions.",
          "constraints": ["auto inside workspace under Confined", "deny outside the workspace", "truncating write, not atomic replace", "AgentV2 needs WorkspaceWriteLease"],
          "evidence": ["approval-confined", "sandbox", "tool-catalog", "write-lease"]
        },
        {
          "name": "Bash",
          "tag": "NonIdempotent · always asks",
          "body": "The default assistant tool set includes Bash; only a writer-capable stage keeps it. Regardless of command name, arguments, or context, every valid Bash call goes through Ask; besides the write lease, it needs a cgroup v2 process domain to run.",
          "constraints": ["cwd checkpoint", "env_clear + allowlist", "process group / timeout / output limits", "platform write sandbox when available", "writer-capable needs a cgroup v2 process domain", "AgentV2 writes serialize on WorkspaceWriteLease"],
          "evidence": ["bash-confirm", "command-exec", "sandbox", "write-lease"]
        },
        {
          "name": "web_search",
          "tag": "Idempotent · auto",
          "body": "Uses the configured official DeepSeek search credential directly against the search endpoint; no OS sandbox. It has its own result cap and error handling.",
          "constraints": [
            "only an explicit DeepSeek credential",
            "8 MiB response hard cap",
            "no fallback to OPENAI_API_KEY"
          ],
          "evidence": [
            "tool-catalog"
          ]
        }
      ]
    },
    "control": {
      "title": "Control plane is not a catalog tool",
      "body": "The model can see these tools too, but they either commit domain events or return a TaskOutcome to StepExecutor. They create no ToolInvoker / ToolExecution record. AgentV1's `transfer_to_agent` / `run_workflow` / `fork_tasks` / `delegate_task` execution paths are gone; AgentV2's `form_team` is the only dispatch entry, while `spawn_agent` / `invite_agent` / `wait_for_team` / `ack_messages` / `finish_task` remain for parsing and replay but are not offered to the model. The `ControlPlaneTool` enum has 21 variants; that does not mean all 21 are model-visible. `form_team` members select a host template with `template_id` (legacy `agent_id` is an alias) and may carry the template's declared `params`; the tool schema lists only templates authorized by the parent policy, with their parameter schemas.",
      "groups": [
        {
          "label": "AgentV2 dispatch",
          "names": [
            "form_team"
          ]
        },
        {
          "label": "AgentV2 collaboration (by task / permission)",
          "names": [
            "send_message",
            "open_discussion",
            "propose",
            "critique",
            "cast_vote",
            "close_discussion",
            "request_decision",
            "blackboard_put",
            "blackboard_get",
            "blackboard_list"
          ]
        },
        {
          "label": "replay / compatibility",
          "names": [
            "finish_task",
            "wait_for_team",
            "ack_messages",
            "spawn_agent",
            "invite_agent"
          ]
        },
        {
          "label": "plan and verification",
          "names": [
            "todo_write",
            "update_plan_progress",
            "record_verification",
            "final_answer"
          ]
        },
        {
          "label": "questions",
          "names": [
            "ask_user_question"
          ]
        }
      ],
      "note": "Control-plane visibility depends on AgentV2, Task kind, mode, tool set, TeamPolicy, and capability. Discussion / blackboard schemas enter only when the task asks for them, worker tools are role-scoped, and `form_team` is the only current dispatch entry; available templates and parameter schemas come from the frozen `spawn_targets`.",
      "evidence": ["control-plane", "effective-policy", "collective-types", "agent-v1-removal", "form-team", "form-team-template", "template-catalog", "template-authorization"]
    },
    "approval": {
      "title": "Approval is driven by events",
      "description": "This is `agent-state`’s legal Tool transition table. The graph merges return paths; full states and edges live in the same table.",
      "notes": [
        "AwaitingApproval is durable state. A batch decision covers every call in the batch; rejection writes Rejected for all of them. AgentV2 also moves its TaskStage to Waiting(Approval) through a ControlRecord.",
        "After Approved, a claim turns it into Running before Succeeded / Failed; cancellation takes Cancelled or Superseded.",
        "OutcomeUnknown is not terminal; only a human reconcile moves it to Succeeded or Failed, and resume never re-executes it automatically.",
        "`modified_arguments` is still available in the production API; the current entrypoint has no check that blocks it, and an approval binds the decided argument snapshot.",
        "AgentV2 can make several TaskStages wait for approval at once; the TUI approval queue handles the current batch or all batches. `ask_user_question` stays a durable pause."
      ],
      "boundary": "Approval is a control-flow constraint. When a cancellation during execution or a failed cleanup leaves a state beyond success / failure, it needs a human; writer-capable Bash with unknown cleanup can also enter OutcomeUnknown / quarantine.",
      "evidence": ["tool-status", "tool-transitions", "control-plane", "agent-v2-wait", "collective-types"]
    },
    "nonGuarantees": {
      "title": "Guarantees the current code does not claim",
      "body": "These are not a to-do list; they are the boundaries you must keep when reading the code today.",
      "items": [
        "The default assistant in a new AgentV2 Session includes Write / Bash; TaskPolicy, per-call approval, and the write lease constrain them, so this is not a default read-only Session.",
        "Bash read, network, and full resource isolation does not exist; OS write sandbox applies only where a backend is available.",
        "Writer-capable Bash works only with a cgroup v2 process domain; without a backend it fails closed and never falls back to an ordinary shell.",
        "Approval has no expiry and no dynamic privilege escalation; Escalation is only a reserved DTO today.",
        "There is no independent permission domain per Agent; optional per-role model binding is not per-agent credential or OS isolation; AgentV2 is the only writable profile.",
        "External side effects have no exactly-once or automatic compensation; reconcile is a human operation, and there is no Task-level automatic retry.",
        "Workspace Trust is a startup gate; revocation usually affects only later launches, not an already running tool.",
        "The fixed Phase 6 gate passed on 2026-12-30, but p90 and same-quality comparisons still differ; it proves neither tail latency nor value against a fixed B0."
      ]
    },
    "policy": {
      "title": "One production-assembly fact",
      "body": "`App::build_runner` installs one global `SandboxMode::WorkspaceWrite` and ToolCatalog: `Approval::confined()` by default, `Approval::ask_all()` only when `ask_all_approvals` is on. AgentV1's gates are removed and AgentV2 is the only writable profile; optional model_bindings still do not add a per-agent OS sandbox, network ACL, or permission domain.",
      "evidence": ["approval-confined", "sandbox", "trust-store", "agent-v1-removal", "agent-v2-default", "model-binding"]
    }
  },
  models: {
    header: {
      index: "07",
      kicker: "WHAT THE MODEL SEES / 上下文与模型",
      title: "The model sees a small slice chosen by the Builder",
      lede: "The event stream can grow without bound; one request can only have finite context. ContextBuilder chooses among visibility, token budget, summaries, and trimming. LlmTransport only delivers that slice.",
    },
    context: {
      title: "From events to a request",
      description: "Visibility and goal filter first, then token estimation, and only then the LLM. Summaries are not just old messages deleted.",
      flow: {
        direction: "TB",
        nodes: [
          { id: "events", label: "event stream · thread / Task visibility", tone: "neutral" },
          { id: "select", label: "ContextBuilder::build", tone: "model" },
          { id: "budget", label: "token estimate · input budget", tone: "warn" },
          { id: "summary", label: "high-water → SummaryService", tone: "warn" },
          { id: "trim", label: "hard overflow → trim oldest (context_trim_oldest)", tone: "warn" },
          { id: "request", label: "ChatRequest → LlmTransport", tone: "model" },
          { id: "usage", label: "LlmReply · usage · next think", tone: "commit" },
        ],
        edges: [
          { from: "events", to: "select", label: "visible events", kind: "call" },
          { from: "select", to: "budget", label: "estimate", kind: "call" },
          { from: "budget", to: "summary", label: "threshold", kind: "call" },
          { from: "budget", to: "trim", label: "over hard limit", kind: "call" },
          { from: "summary", to: "request", label: "summary checkpoint replaces covered events", kind: "state" },
          { from: "trim", to: "request", label: "trimmed history", kind: "state" },
          { from: "request", to: "usage", label: "reply", kind: "return" },
        ],
      },
      bullets: [
        "Input includes events visible in this thread, summary checkpoints, the WorkContract goal / constraints, and failure anchors. `Shared` means the same thread only, `Task(t)` means the current Task, and `Audit` / `UserOnly` never enter the model.",
        "Context is estimated with cl100k_base plus a safety margin. Hard input budget comes from `context_window - reserved_output - safety_margin`. Tool results are also truncated by token budget.",
        "A high-water mark triggers summarization, which writes a Summary event with `covered_seq` and a system checkpoint. Summaries are scoped to a Thread / Task and cannot launder Task(t) private content into a Thread summary; summary `max_tokens=2048`, non-streaming, no tools.",
        "`agent.max_prompt_tokens` can lower the input budget; `agent.context_trim_oldest` explicitly chooses direct trimming or returning OverBudget for summarization. `SummaryService` shares a 64-entry in-process SummaryCache keyed by context window / safety margin / source-content hash; a hit skips model and usage but still writes a Summary event.",
        "When a successful tool result exceeds 16 KiB, ArtifactStore writes it content-addressed to `.agent-artifacts/<session>/<sha256>.txt`; the ToolResult keeps only an `[artifact]` header plus up to 4 KiB preview, falling back to inline content on failure.",
      ],
      evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1", "context-materialized", "summary-cache", "artifact-store"],
    },
    budget: {
      title: "Defaults only describe a starting point",
      items: [
        { value: "65,536", label: "summary_threshold_tokens", note: "a high-water mark, not the hard input budget" },
        { value: "500,000", label: "max_tokens_per_turn", note: "root scope token cap; AgentV2 always reserves / settles" },
        { value: "48", label: "max_steps", note: "AgentConfig max_steps; once in TaskPolicy it is the per-stage step guard" },
        { value: "40 / 3", label: "tool calls / repeated calls", note: "stage limits live in TaskPolicy / BudgetLedger" },
        {
          "value": "always",
          "label": "budget gate (internal)",
          "note": "TeamDriver fixes it to true; no configuration switch"
        },
        { value: "opt-in", label: "max_cost_micros_per_turn", note: "reserve / settle cost in the BudgetLedger from ModelCard prices" },
        { value: "4", label: "max_inflight_per_model", note: "queue cap for concurrent requests to the same provider/model" },
        { value: "12 / 16 KiB", label: "inbox window", note: "default unacked AgentV2 team messages per model request" },
      ],
      evidence: ["config-defaults", "budget-ledger", "model-card", "cost-usage"],
    },
    providers: {
      title: "Two adapters, one neutral port",
      description: "The Agent runtime knows ChatRequest / ChatBlock / LlmReply / LlmTransport. HTTP, SSE, and retry details stay inside agent-llm. Optional `model_bindings` / `model_cards` plus `agent.agents.<role>.model_binding` bring per-role routing and prices into the same policy.",
      cards: [
        {
          name: "OpenAI-compatible",
          tag: "Chat Completions",
          body: "Calls `/chat/completions`; text and function tool calling; streaming and non-streaming share the neutral types. Cache-capable AgentV2 bindings send `prompt_cache_key` (removed and retried once if a provider rejects it with 400).",
        },
        {
          name: "Anthropic",
          tag: "Messages API",
          body: "Calls the Messages API through the same port and tool contract. Streaming reasoning deltas can be displayed, but Anthropic reasoning is not persisted into later requests. Cache-capable bindings can send `cache_control: ephemeral`.",
        },
      ],
      port: "App holds an `LlmTransportHandle`; `/protocol`, `/setting`, or `/config reload` can swap / reload the adapter and model config at runtime without changing Session message shape. Unbound roles use the global active provider/model; `ModelRouter` handles model_bindings routing and fallback.",
      unsupported:
        "Not covered: image / PDF, extra sampling parameters, Responses API, and full reasoning playback. Old `AgentDefinition.model` is still display-only; per-role routing goes through `model_binding` and only when a binding is configured.",
      evidence: ["llm-port", "llm-handle", "model-binding", "model-router", "prompt-cache"],
    },
    retry: {
      title: "Retry belongs to the request, not the Task",
      description:
        "Both adapters share one runner: at most 3 retries (4 total attempts), exponential backoff with jitter, Retry-After capped at 60 seconds, and one total deadline across every attempt.",
      retryTitle: "Will retry",
      noRetryTitle: "Will not retry",
      retryItems: [
        "Connection-establishment failure: request bytes were not sent, so retry cannot create a second processed request.",
        "429 and the transient subclass of 5xx upstream errors (408 / 504 are timeouts and do not take this path).",
      ],
      noRetryItems: [
        "Once a 2xx response is received, a body or stream read failure is not retried; the provider may already have processed and billed it.",
        "Auth failures, ordinary 4xx, timeouts, 3xx (redirects are not followed), and most post-send network errors.",
        "There is no Task-level retry engine; the run path does not rerun a whole Task after one model failure.",
      ],
      note: "So “has retries” does not mean at-least-once or exactly-once; it is a bounded request budget. The shared retry layer also accumulates RateLimitMetrics (attempts / 429 / retry-after / backoff / final failures); success or a failure with non-zero metrics persists a snapshot in Usage, and `/metrics` prints live + persisted counters.",
      evidence: ["llm-retry", "llm-retryable", "llm-stream", "rate-limit-metrics"],
    },
    usage: {
      title: "Usage and the budget ledger are not one number",
      items: [
        {
          title: "Turn / Session usage",
          body: "Aggregates Usage events: main calls, worker stages, and summaries. New events can carry model / provider / cost_micros / currency and rate_limit_metrics; a failed request has no successful reply, but non-zero metrics write an unreported Usage.",
        },
        {
          title: "Context usage",
          body: "Takes reported prompt + completion from only the last Main call. It is current context occupancy, not total session consumption. No usage is shown as Unknown, not zero.",
        },
        {
          title: "Budget ledger · cost",
          body: "AgentV2 writes a ReserveUsage reservation (one ControlRecord) before a call and SettleUsage on reply; unreported usage charges the whole reservation as spent, and an over-report records overspent and terminates the scope. `max_cost_micros_per_turn` makes cost a first-class BudgetCap dimension, reserved / settled from ModelCard prices; without a price it is unknown, never a fake zero.",
        },
        {
          title: "Rate-limit and queue metrics",
          body: "`RateLimitMetrics` tracks requests / attempts / retries / 429 / final failures plus retry-after and backoff time; `ConcurrencyLimitedTransport` adds queued requests, queue wait, and in-flight peak. ModelRouter aggregates per provider/model with queue metrics deduplicated; `/metrics` shows live and persisted snapshots.",
        },
        {
          title: "Known gaps",
          body: "If a later summary chunk fails, earlier successful chunk usage may not be returned; model / provider / cost fields are optional and depend on configured ModelCards (cost is unknown without prices). Usage still has no request id or currency summary.",
        },
      ],
      evidence: ["usage-view", "usage-source", "budget-ledger", "rate-limit-metrics"],
    },
  },
  evidence: {
    header: {
      index: "08",
      kicker: "PROOF, NOT PROMISES / 证据与边界",
      title: "What is verified, and what merely exists",
      lede: "The repo has real engineering verification and also fields that are merely reserved. Separating the two is how you decide which claims to trust.",
    },
    legend: {
      title: "Read the status tags",
      body: "The same labels are used here and elsewhere on the page.",
      items: [
        {
          status: "implemented",
          label: "Implemented",
          description: "Current code has an entry, types, and a call path.",
        },
        {
          status: "partial",
          label: "Partial",
          description: "A main path exists, limited by platform, mode, or part of the lifecycle.",
        },
        {
          status: "reserved",
          label: "Reserved",
          description: "Only a field, enum, or trait exists; no production read/write path.",
        },
      ],
    },
    snapshot: {
      title: "The same scan, again",
      note: "Numbers come from a read-only scan script; the site build does not require the sibling repo. They are baseline facts, not quality conclusions.",
      labels: {
        crates: "production crates / testkit",
        rustFiles: "Rust files",
        rustLines: "Rust lines",
        testAnnotations: "test attributes",
        tlaModels: "TLA models",
        ciJobs: "CI jobs",
        eventKinds: "EventKinds",
        tools: "catalog / control-plane tools",
      },
    },
    tests: {
      title: "Where the tests draw boundaries",
      description: "Having tests is not the same as the current HEAD having passed them; this page did not run the Rust tests. This describes what the test design covers.",
      items: [
        {
          label: "Unit / state machine",
          title: "Values, transitions, protocols",
          body: "Inline tests cover transition matrices, claim, writer/cache, replay/normalize, context builder, SSE, approval, host-template parameter validation and version freezing, plus the control reducer / journal, AgentV2 collective reducer, budget ledger, and policy intersection.",
        },
        {
          label: "Integration / interface",
          title: "Real CLI and loopback",
          body: "agent-cli tests exercise real agentcc, loopback mock LLM, trust, protocol/model, signals, PTY, onboarding, cancellation, approval, the AgentV2 default Session, and read-only rejection.",
        },
        {
          label: "Properties / invariants",
          title: "proptest",
          body: "Arbitrary SSE chunking, budget admission, replay order and normalization idempotence, JSONL append/sequence/dedupe, SQLite projection ordering and dedupe, plus control replay / budget invariants and AgentV2 collective random-sequence property / fuzz.",
        },
        {
          label: "Real system boundaries",
          title: "Subprocesses and OS",
          body: "fault_runner injects open/append/projection/lease failures and AgentV2 collective scenarios; PTY interaction; real shell process groups, Landlock / Seatbelt probes, and Linux cgroup v2 writer admission; plus offline tests of the frozen-baseline evaluation scripts.",
        },
        {
          label: "Bounded models",
          title: "TLA+",
          body: "WriterLease, ToolSafety, DurableRecovery, ProjectionDedupe, Handoff, ForkMerge. Bounded abstractions, not a Rust correctness proof.",
        },
        {
          label: "Architecture gates",
          title: "Cargo metadata and source scan",
          body: "workspace_dependencies checks allowed crate edges and production acyclicity; provider_isolation is a bounded source scan. They cannot prove every public API boundary.",
        },
      ],
      evidence: ["ci-workflow", "workspace-deps-test", "provider-isolation", "tla-model", "collective-record", "frozen-baseline", "template-catalog"],
    },
    formal: {
      title: "Six bounded models",
      description: "They check properties of bounded abstractions and do not replace a code correctness proof or a current test run.",
      note: "The CI formal job uses a pinned Java 17 and TLA+ tools; conclusions hold only for each model’s configuration.",
      evidence: ["tla-model", "ci-workflow"],
    },
    ci: {
      title: "Six CI jobs",
      description: "fmt, clippy, test, architecture, formal, deny. No aggregate job, no coverage or performance regression threshold.",
      note: "A macOS / Windows matrix is not full test coverage in the current CI config. Local `make ci` and CI do not use a completely identical runner and job set.",
      evidence: ["ci-workflow"],
    },
    limits: {
      "title": "Known limits you should not omit in a demo",
      "description": "These are confirmed implementation boundaries and residual issues, not site disclaimers written to sound humble.",
      "items": [
        {
          "title": "AgentV2 is the default, with a limited value reading",
          "body": "The 2026-12-30 fixed gate passed: 18/18 success, 15/15 structural checks, median +0.57%, no waiver; but p90 was 8,570 ms versus 4,813 ms, most baseline runs stopped early on structural checks, and the frozen-baseline reanalysis notes different populations. Neither the certified B0 runner nor the same-commit direct arm is provisioned yet, so value / ablation comparisons fail closed."
        },
        {
          "title": "Not a distributed multi-agent system",
          "body": "AgentV2 is still one-process TeamDriver; cross-process / network Agents, MCP/A2A, and a resident daemon are only in TODO. Concurrent writes in one workspace serialize through the team write lease, not cross-host coordination."
        },
        {
          "title": "Cost and model binding depend on configuration",
          "body": "Without a ModelCard price, cost is unknown; `model_bindings`, `agent.agents`, and the cost cap are opt-in, and unbound roles still use the global transport. Missing provider reporting leaves usage / cost incomplete."
        },
        {
          "title": "The sandbox is partial",
          "body": "Writer-capable Bash needs a cgroup v2 process domain and fails closed without one; the OS write sandbox only restricts writes and depends on a backend. Reads and network are not isolated."
        },
        {
          "title": "Automatic recovery does not exist",
          "body": "Opening replays control records and rebuilds state; there is no Task-level retry attempt, auto-resume, or automatic rollback."
        },
        {
          "title": "The test contract is incomplete",
          "body": "No cross-implementation shared trait conformance suite; event_format is an enum/tag fingerprint; many tests do not mean every recovery window, platform, and real Provider is covered."
        }
      ],
      "evidence": ["collective-record", "frozen-reanalysis", "frozen-baseline", "agent-v2-default", "profile-decision", "process-domain", "writer-projection"]
    },
    reserved: {
      "title": "Reserved design is not implemented functionality",
      "description": "These fields / modules and future designs are not in the core call path today. Read the names as future interfaces, not current features.",
      "items": [
        {
          "name": "AgentDefinition.model",
          "body": "The old field is still on `AgentDefinition`, but execution reads `model_binding` → `ModelRouter`; `model` is still unused. real per-role routing comes from `agent.agents.<role>.model_binding` / `model.model_bindings`."
        },
        {
          "name": "distributed MAS / MCP / A2A",
          "body": "Cross-process / network Agents, MCP/A2A, and resident autonomous Agents are only future items in docs/TODO.md; AgentV2 is single-process, not a distributed system."
        },
        {
          "name": "AttemptReason::Retry / CrashRecovery",
          "body": "The types exist with no production caller; ExecutionAttempt is not persisted and attempt_no increments only in memory."
        },
        {
          "name": "idempotency_key / Escalation",
          "body": "Protocol or DTO fields remain; production constructors mostly pass None, and there is no exactly-once external side effect or dynamic privilege escalation."
        },
        {
          "name": "agent-sandbox-v2",
          "body": "An independent crate excluded from the current workspace and not in the production assembly; this page’s security chapter describes the existing Sandbox path."
        }
      ]
    },
    sources: {
      "title": "Reference files in the repository",
      "description": "The source repository is private, so this page gives no external links. These names help locate files locally; judgments still follow the pinned source, not every number in older audits.",
      "items": [
        {
          "label": "README",
          "body": "Build, configuration, /setting, the AgentV2 default profile, host templates, model binding, and security contracts."
        },
        {
          "label": "Current Architecture",
          "body": "Logical and physical architecture, dependencies, flow sequences, and known limits; some old audit sections keep their historical dates."
        },
        {
          "label": "Multi-Agent design v1.1",
          "body": "The target design for AgentInstance / WorkScope / TaskStage and ControlRecord; AgentV1 is removed, so ADR 0009 and current source take precedence."
        },
        {
          "label": "Agent Collective v2 operations",
          "body": "AgentV2's default profile, model_binding / model_cards, Team protocol tools, observability commands, and evaluation."
        },
        {
          "label": "ADR 0008 · Agent Collective v2",
          "body": "Team / Message / Discussion / Blackboard / write lease / cost governance and the single-process concurrency boundary."
        },
        {
          "label": "Phase 6 record · 2026-12-30",
          "body": "Real-provider fixed gate: 18/18 success and +0.57% median pass; p90 and same-quality readings remain limited."
        },
        {
          "label": "ADR 0009 · Remove AgentV1",
          "body": "AgentV1 removal, feature-gate deletion, old-AgentV1 incompatibility, and rollback requirements."
        },
        {
          "label": "ADR 0010 · Controlled agent templates",
          "body": "Host-owned versioned role templates, closed parameters, built-in reviewer, and frozen child policies."
        },
        {
          "label": "Frozen baseline evaluation",
          "body": "Outcome-only tasks, sealed experiments, paired reports, and fixed B0; neither the certified B0 nor the same-commit direct arm is provisioned, so value / ablation comparisons fail closed."
        },
        {
          "label": "Phase 8 cutover guide",
          "body": "Historical record; still describes legacy read-only and migration backup, while AgentV1 gate portions are superseded by ADR 0009."
        },
        {
          "label": "Frozen-baseline reanalysis · 2026-12-30",
          "body": "Read-only recomputation: all-run medians and verifier-pass medians come from different populations, and missing repeat identity makes pairs incomparable."
        },
        {
          "label": "Review & Refactor · 2026-12-22",
          "body": "An earlier round of review, fixes, and residual issues."
        },
        {
          "label": "Source at c30a49a",
          "body": "The full Rust code and tests at the pinned commit."
        }
      ]
    },
  },
  run: {
    header: {
      index: "09",
      kicker: "READ IT, RUN IT / 运行",
      title: "Run it once, then read it again",
      lede: "The entry to this runtime is a local CLI, not a service. After installing, finish provider configuration and workspace trust interactively, then start with a short submission. Every new Session is agent_v2; legacy is read-only, and AgentV1 is removed.",
    },
    steps: [
      {
        number: "01",
        title: "Build and install",
        body: "On a machine with a Rust toolchain, run `make install` from the repo root. It defaults to INSTALL_JOBS=1 (serial release build, safer on low-memory servers) and installs `agentcc`; override with `INSTALL_JOBS=2`, or use `make install-fast` to reuse the workspace release build and install it directly.",
        code: [
          "git clone https://github.com/s1line1/agent-claude-code-rust.git",
          "cd agent-claude-code-rust",
          "make install",
          "agentcc --help",
        ],
      },
      {
        number: "02",
        title: "First start: model and trust",
        body: "Interactive startup checks config first. If it is missing, the wizard asks for provider name, protocol, Base URL, and API key, then queries the model catalog and lets you pick a model. Then it asks whether to trust this workspace.",
        note: "Non-interactive runs never open the wizard. Provider-independent commands work, but need a stored workspace trust record or an explicit `--trust-workspace`.",
      },
      {
        number: "03",
        title: "Plan first, then execute",
        body: "Use `/plan` to arm the next message, submit a task and let the model produce a candidate plan with acceptance criteria; once it is Review Ready, use `/execute`. During execution, `/trace`, `/failures`, and `/recovery` show diagnostics.",
        code: ["/plan add a ... to this repo", "/execute", "/trace", "/recovery"],
        note: "A bare `/plan` only arms the next message in-process and creates no Turn; `/plan off` clears it. `/execute` binds the latest Review Ready plan version.",
      },
      {
        number: "04",
        title: "Interrupt and repair when needed",
        body: "`Esc` / `Ctrl+C` / `/cancel` can request cancellation of the current Turn. After a restart, opening recovers state first; if you see `OutcomeUnknown`, `/reconcile` before an explicit resume.",
        note: "The default assistant in a new AgentV2 Session includes Write / Bash; every valid Bash call needs a human decision, and writer tools also need the workspace write lease. Legacy Fork / Delegation are read-only logs.",
      },
      {
        number: "05",
        title: "Tune runtime settings with /setting, then start with /new",
        body: "`/setting` lists whitelisted keys and accepts `/setting <key> <value>`; valid values save atomically and reload automatically. For example `/setting agent.max_tokens_per_turn 1000000` or `/setting agent.ask_all_approvals on`. `/new` creates AgentV2 directly, `/new --agent-v2` is an alias, and `/new --agent-v1` no longer exists.",
        note: "`/setting` has no old profile gate, and no switch can take this build back to AgentV1; stale gate keys in config are ignored. Writer-capable Bash still needs a Linux cgroup v2 process domain.",
      },
    ],
    commands: {
      title: "A few entry points",
      description: "Command details can change by version; the pinned README is the reference for this baseline.",
      items: [
        { code: "agentcc", description: "Open the interactive Session bound to this workspace (creating one if needed)." },
        { code: "agentcc --session <id>", description: "Open an explicit Session without replacing this workspace’s default binding." },
        { code: "/model", description: "Open the cross-provider model picker in the TUI; the last entry lets you add a provider." },
        { code: "/protocol", description: "Show or switch this process’s LLM protocol; `/protocol default` clears a temporary override." },
        { code: "/trust", description: "Show trust state; `/trust grant` / `/trust revoke` change the record." },
        { code: "/setting", description: "List whitelisted settings or show one value; `/setting <key> <value>` validates, saves atomically, and auto-reloads." },
        {
          "code": "/setting agent.max_tokens_per_turn 1000000",
          "description": "Tune the per-Turn token cap; there is no AgentV2 on/off switch, and a valid value reloads automatically."
        },
        { code: "/team", description: "AgentV2 Team / Messages / Cost panel in the TUI; plain mode prints diagnostics." },
        { code: "/metrics", description: "Show 429 / retry / queue metrics live and persisted; a scrollable panel in the TUI." },
        { code: "/new", description: "Create and bind a Session: it creates agent_v2 directly; `/new --agent-v2` is an alias. Legacy Sessions are read-only." },
      ],
    },
    notes: [
      "The source repository is private; the commands below assume you already have access. This page is a source reading, not an installation guarantee or security audit. Provider credentials and trust decisions are the user’s responsibility.",
      "The repo has AC-21 8-task × 3-repeat comparison results (`bench/results/ac21-*`), but only for those tasks and deepseek-flash; it is not a general throughput benchmark, and this site does not turn latency or token changes into quality claims.",
      "AgentV2's fixed Phase 6 gate passed on 2026-12-30 (18/18 success, 15/15 structural checks, median 3,457.0 ms vs 3,437.5 ms / +0.57%, no waiver); but p90 was 8,570 ms vs 4,813 ms and most baseline runs stopped early on structural checks, so this is not a claim of same-quality or tail-latency parity.",
    ],
    links: {
      title: "Reference files in the repository",
      items: [
        { label: "Repository", body: "s1line1/agent-claude-code-rust (private)" },
        {
          label: "README at baseline",
          body: "Build, provider, the AgentV2 default profile, plan, and persistence contracts.",
        },
        {
          label: "Architecture doc",
          body: "A fuller audit with an earlier audit date.",
        },
        {
          label: "ADR 0009 · Remove AgentV1",
          body: "AgentV1 and its feature gates are removed; old AgentV1 Sessions are incompatible and rollback needs both the old binary and its data.",
        },
        {
          label: "Agent Collective v2 operations",
          body: "AgentV2's default profile, model binding / cost, Team tools, and /team · /metrics.",
        },
        {
          label: "ADR 0008 · Phase 6 record",
          body: "Design boundaries for the collective control plane, and the 2026-12-30 fixed gate pass (p90 and same-quality readings remain limited).",
        },
        {
          label: "MIT License",
          body: "The upstream license.",
        },
      ],
    },
  },
  ui: {
    skipToContent: "Skip to content",
    primaryNav: "Primary navigation",
    openMenu: "Open chapter menu",
    closeMenu: "Close menu",
    menuTitle: "Chapters",
    themeLabel: "Change theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    languageLabel: "Change language",
    languageCurrent: "Language",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed—select the text manually",
    expandDiagram: "Open full screen",
    closeDialog: "Close",
    diagramLoading: "Drawing diagram…",
    diagramError: "The diagram could not render.",
    diagramRetry: "Retry",
    textAlternative: "Text version",
    diagramView: "Diagram",
    previous: "Previous",
    next: "Next",
    stepOf: "Step {current} of {total}",
    stepNumber: "Step",
    stateLabel: "State",
    eventLabel: "Event",
    waitingLabel: "Waiting on",
    limitLabel: "Not covered",
    connectionsLabel: "Connections",
    selectNode: "Select node",
    details: "Details",
    sourceAtBaseline: "Source @ {shortCommit}",
    opensOnGithub: "Open on GitHub",
    graphZoomHint: "Drag the canvas and select a node for details; controls zoom.",
    mobileGraphHint: "Swipe sideways to explore, select a node below, or open full screen.",
    statusLabels: {
      implemented: "Implemented",
      partial: "Partial",
      reserved: "Reserved",
    },
    footerBaseline: "Source baseline",
    footerIndependent: "Independent technical reading; not official documentation.",
    footerLicense: "Source is MIT licensed",
    footerLinks: "Keep reading",
    homeLabel: "Back to top",
    tocLabel: "Chapter contents",
    readingProgress: "Reading progress",
  },
  footer: {
    statement:
      "A runtime read from its source—not official documentation, and not a substitute for your own review.",
    builtLine: "Static baseline {shortCommit} · scanned {scannedAt}",
    sourceLine: "The site reads source only; it calls no LLM and stores no user data.",
  },
};

export default en;
