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
      "Take agent-claude-code-rust apart and see how it actually runs: one process, deterministic control, and an event log as the source of truth. New Sessions use agent_v1 by default—WorkScope owns waiting and budgets, Thread owns context, and the multi-agent gates start off.",
    primaryCta: "Start with one Turn",
    traceLabel: "ILLUSTRATIVE TRACE / 01",
    traceTitle: "One agent_v1 Turn",
    traceNote:
      "Illustrative trace. Event names and states come from control records and projections at e37e5a5; this is not a line-for-line replay of a recorded session.",
    traceRows: [
      {
        seq: "001",
        tag: "user_input",
        title: "The user submits a task",
        detail: "TurnService takes turn_lock and turns the submission into a TurnRootStarted control record.",
        tone: "human",
        state: "agent_v1",
      },
      {
        seq: "002",
        tag: "control_record",
        title: "TurnRootStarted lands",
        detail: "One ControlRecord creates the root WorkScope, WorkContract, frozen TaskPolicy, and root TaskStage; the first Turn also creates the lead instance and main thread.",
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
        detail: "With the writer gate on, Bash still asks every time. The ToolResult and cwd checkpoint enter the log for the next think.",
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
      { tone: "warn", label: "Waiting / gate" },
      { tone: "commit", label: "Commit / terminal" },
    ],
    meta: [
      { value: "{productionCrates} + {testCrates}", label: "crates", hint: "production + testkit" },
      { value: "1", label: "process", hint: "no daemon, no worker pool" },
      { value: "2", label: "protocols", hint: "OpenAI-compatible · Anthropic" },
      { value: "{regularTools} + {controlPlaneTools}", label: "tools", hint: "catalog + control plane; 3 gates off" },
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
        body: "`drive_agent_v1_turn` selects a runnable TaskStage from the durable `OpenedControlWriter` projection; the reducer applies a `ControlRecord`’s changes all-or-nothing. The model only decides inside one think; it cannot mutate control state directly.",
        evidence: ["control-reducer", "agent-v1-drive", "control-record"],
      },
      {
        number: "02",
        title: "An Agent is a frozen policy; WorkScope owns waiting and budget.",
        body: "New Sessions default to `agent_v1`: an `AgentInstance` has identity and a thread, a `TaskStage` is one execution stage, and a `WorkScope` owns waiting, delivery, and budget. Collaboration still runs in one process over one JSONL log.",
        evidence: ["agent-instance", "work-scope", "task-stage"],
      },
      {
        number: "03",
        title: "JSONL is truth. SQLite is an index.",
        body: "Authoritative state lives in the event stream. SQLite (schema v5) stores session metadata, writer leases, dedupe, and the rebuildable control_command idempotency index; it does not own a separate Turn/Task/Tool projection. A lagging projection can catch up and a lost one can be rebuilt; there is still no cross-store transaction.",
        evidence: ["jsonl-store", "sqlite-schema", "writer-commit"],
      },
      {
        number: "04",
        title: "Approval is a state machine, not a modal.",
        body: "`AwaitingApproval` is durable state, not UI ephemera. Every valid Bash call needs a human decision; only an explicit decision moves `Approved → Running → Succeeded/Failed`, and `OutcomeUnknown` leaves only by human reconciliation. With all three gates off by default, a new agent_v1 Session has read-only tools only.",
        evidence: ["bash-confirm", "tool-status", "approval-confined"],
      },
      {
        number: "05",
        title: "A plan is reviewed, accepted, then closed with evidence.",
        body: "A tool-free Reviewer returning `Ready` only means it may be offered to a human. `/execute` records `PlanAcceptance(plan_id)`; `TurnGate` is frozen in the Turn root TaskPolicy and inherited by every spawn / handoff / workflow descendant, and completion evidence must cite a successful ToolResult from the same Turn.",
        evidence: ["plan-review", "plan-acceptance", "plan-progress"],
      },
      {
        number: "06",
        title: "Recovery rebuilds state; it does not replay side effects.",
        body: "Opening an `agent_v1` Session replays control records, validates invariants, and rebuilds DomainState; it cannot auto-resume or replay side effects. Legacy Sessions are read-only in this build: no lease, no projection repair, no event append.",
        evidence: ["profile-decision", "control-reducer", "session-opener", "validate-state"],
      },
    ],
    objects: {
      title: "Eight words that must not blur",
      body: "Session is the event container; a Turn is one submission rooted at a WorkScope. WorkScope owns waiting and budget, TaskStage is one execution stage, and AgentInstance / AgentThread make collaboration addressable. A Tool still has its own lifecycle; ExecutionAttempt is still not persisted.",
      levels: [
        {
          id: "session",
          label: "Session",
          role: "The event container for a workspace",
          durable: "JSONL header + SQLite profile",
          note: "`execution_profile` is fixed at creation; new Sessions default to `agent_v1`, legacy is read-only in this build.",
          tone: "neutral",
        },
        {
          id: "turn",
          label: "Turn",
          role: "One user input to a terminal state",
          durable: "ControlRecord · TurnRootStarted",
          note: "gate / budget of the root WorkScope; `turn_lock` serializes and Turn state is derived from the root scope.",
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
          note: "Root / Spawn / Handoff / WorkflowNode; owner and TaskPolicy freeze at creation.",
          tone: "model",
        },
        {
          id: "instance",
          label: "AgentInstance",
          role: "A stable actor inside a Session",
          durable: "control-record projection",
          note: "Lead survives across Turns; Worker and Handoff instances are single-use; state is only Open / Closed.",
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
        "`ExecutionAttempt` recovery metadata is still not persisted, and agent_v1 has no Task-level automatic retry. Do not hear replaying control records as “auto-resumable”.",
    },
    not: {
      title: "A name does not make it something else",
      items: [
        "Not a default multi-agent swarm: spawn / handoff / workflow sit behind gates that start off; there is no inter-agent RPC, mailbox, or resident Worker.",
        "Not general Durable Execution: no automatic retries, compensation, or exactly-once external side effects.",
        "Not a complete OS sandbox: OS write isolation applies only when available; read and network are outside Bash’s sandbox.",
        "Not one model per Agent: routing comes from the global transport today; `AgentDefinition.model` is not consumed.",
        "Not a graph engine: a WorkflowRun is a deterministic sequential / loop controller, not an LLM-planned DAG.",
      ],
      note: "These are not things “not thought of yet.” They are abstractions the current code explicitly does not provide. Later chapters take each one apart.",
    },
    snapshot: {
      title: "Scan snapshot",
      note: "Static lexical scan at `e37e5a5`; includes test files and is not a pass count or quality score.",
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
          body: "`TurnService::submit_inner` reads the Session profile first: `agent_v1` goes to `submit_agent_v1_inner`, which is what new Sessions use; legacy Sessions have only a read-only entry. `SessionRuntime` selects JSONL, SQLite, opener, and writer.",
          owns: ["Turn use cases", "profile and gates", "Session assembly"],
          boundary: "Turns in one Session serialize through turn_lock; agent_v1 Turn state is projected from the root WorkScope, with no separate TurnLifecycle write path.",
          evidence: ["turn-submit", "turn-lock", "session-profile"],
        },
        host: {
          tag: "runtime port",
          body: "`SessionHandle` is the App-held session handle. Since agent_v1, `AgentV1TaskHost` routes StepExecutor reads and writes through `OpenedControlWriter` and the same JSONL writer; the legacy TaskHost remains in compatibility tests.",
          owns: ["TaskHost adapter", "event commits", "UI notification"],
          boundary: "The port is defined by the runtime and implemented in App; the only control-state entry is a ControlRecord.",
          evidence: ["writer-commit", "runner-run", "agent-v1-drive"],
        },
        control: {
          tag: "control kernel",
          body: "`OpenedControlWriter` writes every change that must take effect together as one `ControlRecord`: the reducer validates invariants and then applies the whole changes list. `drive_agent_v1_turn` selects a TaskStage from the reduced DomainState, not an in-memory scheduler table.",
          owns: ["ControlRecord", "DomainState reduction", "budget / wait / close"],
          boundary: "The model can only propose through a tool call; policy and state transitions are checked by the control plane.",
          evidence: ["control-record", "control-reducer", "agent-v1-drive"],
        },
        orch: {
          tag: "legacy scheduling",
          body: "The legacy `Orchestrator` picks an AgentTask through pure `scheduler::{next_runnable,next_runnable_batch,admit}` functions, then calls `TaskRunner`. A new Session takes the agent_v1 control path and no longer enters this parallel Branch scheduler.",
          owns: ["legacy Task choice", "admission and budget", "settlement and convergence"],
          boundary: "Legacy Sessions are read-only now; parallel Branch and the default 120s deadline exist only in old logs and tests, not as new-Session capabilities.",
          evidence: ["orchestrator-drive", "orchestrator-drive-inner", "scheduler-limits"],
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
          body: "`ContextBuilder` builds a request from visible events, summary checkpoints, the current goal, and failure anchors. agent_v1 first applies `visible_to_model_v1`: Shared means the same thread only, Task(t) belongs to the current Task. `SummaryService` covers older events; tokens are estimated with cl100k_base plus headroom.",
          owns: ["thread visibility", "token budget", "summary and trimming"],
          boundary: "No vector retrieval; no cross-thread shortcut. Boundary material comes only via ContextMaterialized / TaskResultDelivered. Summary text is untrusted historical context.",
          evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1"],
        },
        llm: {
          tag: "model port",
          body: "`LlmTransport` is a contracts port; production adapters are OpenAI-compatible Chat Completions and Anthropic Messages. `LlmTransportHandle` allows swapping the transport at runtime.",
          owns: ["ChatRequest / LlmReply", "SSE streaming adapters", "retries and model discovery"],
          boundary: "Only text and function tool calling; model choice is one global active provider/model, not per-agent.",
          evidence: ["llm-port", "llm-handle", "llm-retry"],
        },
        tools: {
          tag: "tool plane",
          body: "`ToolCatalog` owns catalog tools and approval rules; `CommandExecutor` owns Bash process groups, environment, timeouts, and output. `ToolExecution` lifecycles are written to the event stream.",
          owns: ["Read / Write / Bash / web_search", "approval classification", "Bash execution isolation"],
          boundary: "Control-plane tools are not here; approval is not OS isolation either. With the writer gate off, an agent_v1 TaskPolicy is not granted writer tools.",
          evidence: ["tool-catalog", "bash-confirm", "command-exec"],
        },
        state: {
          tag: "state",
          body: "`SessionWriter::commit_control` replays, validates, appends one ControlRecord, and updates projections inside one writer gate; `SessionOpener` handles open, replay, normalization, and restore. The legacy `ExecutionStore` remains the old-path in-memory index.",
          owns: ["Session write protocol", "ControlRecord reducer / journal", "replay / normalization"],
          boundary: "JSONL lands first and a projection failure does not roll back committed events; only the whole changes list of one ControlRecord is atomic.",
          evidence: ["writer-commit", "control-reducer", "control-journal", "session-opener"],
        },
        storage: {
          tag: "persistence",
          body: "`JsonlEventStore` holds the authoritative event stream; SQLite (schema v5, with execution_profile and control_command) holds session meta, writer lease, dedupe, workspace session, and a rebuildable control idempotency index.",
          owns: ["JSONL files", "SQLite metadata / lease / dedupe", "control_command idempotency index"],
          boundary: "No Turn / Task / Tool state tables and no cross-store transaction; control_command is a derived cache.",
          evidence: ["jsonl-store", "sqlite-schema", "control-command", "writer-projection"],
        },
        agentdef: {
          tag: "frozen policy",
          body: "`AgentDefinition` + `AgentRegistry` supply assistant and researcher instructions, tool upper bounds, budgets, and collaboration upper bounds (`spawn_targets` / `can_handoff_to` / `allowed_workflows`); `effective_policy` is the single intersection entry.",
          owns: ["assistant / researcher definitions", "tool and budget upper bounds", "frozen InstancePolicy / TaskPolicy"],
          boundary: "No `Agent` trait and no Runner per Agent; `AgentDefinition.model` is not consumed yet.",
          evidence: ["agent-registry", "effective-policy"],
        },
        platform: {
          tag: "platform",
          body: "Config, AppHome, logging, signals, fault hooks, and `WorkspaceTrustStore`. `AgentConfig` also carries three opt-in agent_v1 gates and `ask_all_approvals`, all off by default.",
          owns: ["config and provider choice", "gates and approval mode", "Workspace Trust"],
          boundary: "Trust is not per-call authorization, and it does not replace approval or the sandbox.",
          evidence: ["trust-store", "config-defaults", "agent-gates"],
        },
      },
      runtimeEdges: [
        { from: "cli", to: "turn", label: "submit / resume / answer", kind: "call" },
        { from: "turn", to: "control", label: "ControlRecord · reducer", kind: "call" },
        { from: "turn", to: "orch", label: "drive(turn, execution)", kind: "call" },
        { from: "turn", to: "host", label: "holds handle", kind: "call" },
        { from: "control", to: "runner", label: "select stage → run", kind: "call" },
        { from: "control", to: "state", label: "apply changes", kind: "state" },
        { from: "orch", to: "runner", label: "run task", kind: "call" },
        { from: "agentdef", to: "runner", label: "definition · tools · budget", kind: "data" },
        { from: "runner", to: "ctx", label: "build visible context", kind: "call" },
        { from: "ctx", to: "llm", label: "ChatRequest / LlmReply", kind: "call" },
        { from: "runner", to: "tools", label: "invoke approved tool", kind: "call" },
        { from: "runner", to: "host", label: "TaskHost: commit · UI", kind: "port" },
        { from: "host", to: "control", label: "AgentV1TaskHost: commit", kind: "port" },
        { from: "orch", to: "state", label: "load task · settle", kind: "state" },
        { from: "tools", to: "state", label: "claim · finish", kind: "state" },
        { from: "host", to: "state", label: "SessionWriter", kind: "state" },
        { from: "state", to: "storage", label: "JSONL authoritative · SQLite index", kind: "state" },
        { from: "platform", to: "turn", label: "config · trust", kind: "data" },
      ],
      crateNodes: {
        "agent-contracts": {
          tag: "protocols",
          body: "Cross-crate DTOs, IDs, errors, status enums, ports, plus value types for ControlRecord / WorkScope / TaskStage / policy. No internal dependencies.",
          evidence: ["workspace-cargo", "llm-port", "control-record"],
        },
        "agent-platform": {
          tag: "platform",
          body: "Config, AppHome, logging, fault, signals, workspace, and WorkspaceTrust.",
          evidence: ["trust-store", "config-defaults"],
        },
        "agent-llm": {
          tag: "adapters",
          body: "OpenAI-compatible and Anthropic transports, SSE decoding, retry, and model discovery.",
          evidence: ["llm-retry", "llm-retryable"],
        },
        "agent-state": {
          tag: "state policy",
          body: "Replay, control reducer / journal, budget checks, normalization, Writer / Opener, and legacy Workflow runtime state.",
          evidence: ["writer-commit", "session-opener", "control-reducer"],
        },
        "agent-storage": {
          tag: "storage implementation",
          body: "JSONL EventStore and SQLite SessionManager / Projection / schema / migration.",
          evidence: ["jsonl-store", "sqlite-schema"],
        },
        "agent-tools": {
          tag: "tools and boundaries",
          body: "ToolCatalog, approval, path fences, OS write sandbox, CommandExecutor, web_search, and the cgroup process domain behind the writer gate.",
          evidence: ["tool-catalog", "sandbox", "process-domain"],
        },
        "agent-runtime": {
          tag: "execution engine",
          body: "AgentDefinition / Registry, ContextBuilder, Summary, Runner, StepExecutor, Orchestrator, Scheduler, and Workflow.",
          evidence: ["runner-run", "orchestrator-drive"],
        },
        "agent-app": {
          tag: "composition root",
          body: "App, TurnService, SessionRuntime / SessionHandle, the agent_v1 Turn driver, view, and devtools; wires concrete implementations.",
          evidence: ["turn-submit", "agent-v1-drive"],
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
        { from: "agent-tools", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-runtime", to: "agent-tools", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-llm", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-state", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-storage", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-tools", label: "", kind: "dep" },
        { from: "agent-app", to: "agent-runtime", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-app", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-contracts", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-platform", label: "", kind: "dep" },
        { from: "agent-cli", to: "agent-runtime", label: "", kind: "dep" },
      ],
      nodeListLabel: "Node list",
      detailEmpty: "Select a node in the map or the node list to see its details.",
      ownsLabel: "Owns",
      boundaryLabel: "Boundary",
      graphNote:
        "Edge kinds are in the legend above. The crate map contains only the nine production members; `agent-testkit` is allowed only as a dev-dependency, and `agent-sandbox-v2` is excluded from the current workspace.",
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
          title: "A gate only proves so much",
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
      lede: "No background worker is waiting for you. After submission, one async future in one process drives scheduling, the model, tools, and persistence. How it stops is also part of the state machine.",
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
          "tabMeta": "agent_v1 · no tools",
          "title": "An agent_v1 question",
          "intro": "From submission to terminal state, control records are the only state authority.",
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
              "label": "Control writer · reducer"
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
              "detail": "`TurnService::submit` reads the Session profile under `turn_lock`; a new Session is `agent_v1`, while a legacy Session gets a read-only rejection here.",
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
              "detail": "`submit_agent_v1_inner` freezes `TurnGate`, `TurnBudget`, `WorkContract`, and TaskPolicy; one ControlRecord creates the root WorkScope and root TaskStage (the first Turn also creates the lead instance and main thread).",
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
              "detail": "`drive_agent_v1_turn` finds the one Running stage, or the deepest Queued / Interrupted stage, in the reduced DomainState; another ControlRecord moves it to Running before reusing SingleAgentRunner / StepExecutor.",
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
              "detail": "ContextBuilder reads only what `visible_to_model_v1` allows: Shared in the same thread, Task(t) for the current Task, summary checkpoints, and explicitly materialized boundary content.",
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
              "detail": "With a UI sink it calls complete_stream; streaming sends only text deltas to the UI. With `agent_v1_budget_gate` on, the call also reserves tokens in the WorkScope ledger and records usage first.",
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
              "detail": "AgentV1TaskHost appends snapshots and drafts through the same SessionWriter; control state and visible records share one JSONL log, but state is reduced only from control records.",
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
              "detail": "`view_agent_v1` builds a TurnView from the reduced scope / stage, including the wait chain, budget, and quarantine views; turn_lock is released.",
              "state": "terminal",
              "waiting": "nothing"
            }
          ],
          "afterword": "There is no hidden auto-retry step. Transport-level transient retries remain a request-level budget; agent_v1 never auto-restarts a Task, and legacy Sessions are never auto-resumed.",
          "boundary": "A control record does not exist before fsync and lands whole after it; external tool side effects are outside that atomic boundary.",
          "evidence": [
            "turn-submit",
            "turn-lock",
            "turn-root-started",
            "agent-v1-drive",
            "context-visibility-v1",
            "agent-v1-close",
            "control-reducer"
          ]
        },
        {
          "id": "approval",
          "tab": "Tool approval",
          "tabMeta": "Bash · writer gate",
          "title": "Bash: stop, decide, then continue",
          "intro": "Approval is still part of the durable state machine. The difference is that agent_v1 makes the TaskStage Waiting through a control record, and write tools exist only with the writer gate on.",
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
              "detail": "The think LlmReply carries a Bash call. Bash enters the TaskPolicy allowed_tools only with `agent_v1_writer_gate` on.",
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
              "detail": "The Runner returns NeedsConfirmation; `agent_v1_wait` writes one ControlRecord moving the TaskStage to Waiting(Approval) with a wait_reason. Waiting is durable state, not UI state.",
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
              "detail": "This submit returns the pending batch and the driver exits. The UI shows the call and arguments and waits for approve, reject, or edited arguments; approval has no expiry, while a deadline terminalizes the scope.",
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
              "detail": "Approval writes ToolLifecycle (Approved); `resume_agent_v1_approval` writes a second ControlRecord moving the TaskStage from Waiting to Running and prepares to restart the Runner.",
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
              "detail": "With the writer gate on, Bash uses the writer-effect bridge: register a cgroup v2 process domain → admission → CommandExecutor runs inside it → empty-domain evidence. Without cgroup v2 it fails closed and never falls back to a legacy shell.",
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
          "boundary": "Approval answers “may this run”, not OS isolation. The writer gate only unlocks write policy; Bash’s process domain and OS write sandbox are a separate layer, and reads and network remain unisolated.",
          "evidence": [
            "bash-confirm",
            "approval-confined",
            "tool-status",
            "command-exec",
            "writer-effect",
            "process-domain",
            "agent-v1-close"
          ]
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
          "Item dependencies do not drive the scheduler; they participate only in structural validation and display.",
          "A `completed` evidence reference proves a successful ToolResult exists, not that semantic acceptance passed.",
          "Older plans without a review are not treated as accepted automatically.",
        ],
        evidence: ["readme-plan", "plan-acceptance", "plan-progress"],
      },
      gate: {
        title: "The completion gate is one merge point",
        body: "Budget closing, `final_answer`, handoff, and recovery settlement all pass through the same `completion_gate`. It checks Plan requirements, Verification requirements, and accepted-plan progress instead of letting separate branches each look complete.",
        items: [
          "A Plan Mode candidate needs a `Ready` review; an Execute Task needs a `PlanAcceptance` plan_id.",
          "When `verification_required` is set, the latest verification record must exist and be satisfied.",
          "All items in the accepted plan need completed progress citing a successful ToolResult.",
          "Handoff inherits plan / verification requirements; changing role cannot drop them.",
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
      "lede": "agent_v1 separates identity, waiting, and context: an AgentInstance owns a thread, a WorkScope owns waiting, budget, and delivery, and a TaskStage lives for one stage. spawn, handoff, and workflow all write into the same JSONL and all first pass agent_v1_multi_agent_gate, which starts off."
    },
    "explorer": {
      "title": "Four collaboration topologies; three are new paths",
      "description": "Choose one. The graph only shows scope / stage / thread relations; effective policy, budget, and boundary are beside it.",
      "modeLabel": "Collaboration mode",
      "resultLabel": "What actually happens",
      "caveatLabel": "Boundary",
      "diagramAlt": "Collaboration topology",
      "modes": [
        {
          "id": "spawn",
          "label": "Spawn",
          "badge": "gate off by default",
          "badgeTone": "warn",
          "summary": "`spawn_agent` gives a subtask a child WorkScope, new Worker thread, and new AgentInstance; the parent TaskStage waits for one delivery.",
          "direction": "LR",
          "nodes": [
            {
              "id": "parent",
              "label": "Parent TaskStage · Waiting(Children)",
              "tone": "model"
            },
            {
              "id": "child",
              "label": "child WorkScope · Worker thread",
              "tone": "neutral"
            },
            {
              "id": "result",
              "label": "TaskResultDelivered · one ToolResult",
              "tone": "commit"
            }
          ],
          "edges": [
            {
              "from": "parent",
              "to": "child",
              "label": "spawn_agent · SpawnCommitted",
              "kind": "call"
            },
            {
              "from": "child",
              "to": "result",
              "label": "WorkScopeClosed",
              "kind": "state"
            }
          ],
          "bullets": [
            "The entry is `spawn_agent`, allowed only when `allowed_tools` and `spawn_targets` both allow it. One `SpawnCommitted` control record creates the Worker instance / thread, child WorkScope (with WorkContract), first stage, and budget reservation, and sets the parent TaskStage to `Waiting(Children)`.",
            "The new thread contains only its WorkContract, current tool results, and explicit `ContextMaterialized`; it never sees the parent thread’s raw text. The child scope’s terminal result is delivered once; `TaskResultDelivered` is also the ToolResult for the parent’s spawn call.",
            "`agent_v1_multi_agent_gate` is off by default, so the default assistant loses spawn_agent. When enabled, spawn_targets still only names researcher; `effective_policy` intersects the new policy with the parent."
          ],
          "caveat": "No parallel writes: one Session has at most one Running TaskStage; multiple spawns in one response are rejected as a batch. Defaults: depth 3, 8 AgentInstances per Turn.",
          "evidence": [
            "agent-gates",
            "spawn-committed",
            "context-materialized",
            "turn-limits",
            "effective-policy"
          ]
        },
        {
          "id": "handoff",
          "label": "Handoff",
          "badge": "gate off by default",
          "badgeTone": "warn",
          "summary": "`transfer_to_agent` replaces one stage only on the root / main thread: same WorkScope, same thread, new TaskStage, new Handoff instance.",
          "direction": "LR",
          "nodes": [
            {
              "id": "old",
              "label": "old TaskStage → HandedOff",
              "tone": "model"
            },
            {
              "id": "new",
              "label": "new TaskStage · new Handoff instance",
              "tone": "human"
            }
          ],
          "edges": [
            {
              "from": "old",
              "to": "new",
              "label": "transfer_to_agent · HandoffCommitted",
              "kind": "call"
            }
          ],
          "bullets": [
            "The entry is a model call to `transfer_to_agent`, allowed only from a root WorkScope stage. One `HandoffCommitted` marks the old TaskStage HandedOff and creates a new TaskStage and Handoff instance in the same WorkScope; no new scope, no new thread, no TaskResult.",
            "The WorkContract and BudgetLedger belong to the WorkScope and are neither copied nor reset; the new TaskPolicy = frozen(target) ∩ old TaskPolicy ∩ TurnGate, so capability can only tighten.",
            "Shared history in the same thread remains, but the old stage’s Task(t) tool detail does not become visible; the handoff must carry a bounded handoff_note."
          ],
          "caveat": "Only a root stage can Handoff; Worker / WorkflowNode return via spawn. The multi-agent gate is off by default; `max_handoffs` defaults to 4.",
          "evidence": [
            "agent-gates",
            "handoff-committed",
            "effective-policy",
            "turn-limits"
          ]
        },
        {
          "id": "workflow",
          "label": "Workflow",
          "badge": "fixed flow",
          "badgeTone": "neutral",
          "summary": "`run_workflow` starts a non-LLM WorkflowRun controller; each node gets its own Worker thread and child WorkScope.",
          "direction": "LR",
          "nodes": [
            {
              "id": "initiator",
              "label": "initiating TaskStage · main thread",
              "tone": "model"
            },
            {
              "id": "run",
              "label": "WorkflowRun controller",
              "tone": "human"
            },
            {
              "id": "node1",
              "label": "node WorkScope · Worker thread",
              "tone": "neutral"
            },
            {
              "id": "node2",
              "label": "node WorkScope · Worker thread",
              "tone": "neutral"
            },
            {
              "id": "terminal",
              "label": "run terminal → one delivery",
              "tone": "commit"
            }
          ],
          "edges": [
            {
              "from": "initiator",
              "to": "run",
              "label": "run_workflow",
              "kind": "call"
            },
            {
              "from": "run",
              "to": "node1",
              "label": "WorkflowStarted",
              "kind": "call"
            },
            {
              "from": "node1",
              "to": "node2",
              "label": "WorkflowAdvanced",
              "kind": "state"
            },
            {
              "from": "node2",
              "to": "terminal",
              "label": "terminal → TaskResultDelivered",
              "kind": "state"
            }
          ],
          "bullets": [
            "`run_workflow` is allowed only from a root / main-thread stage and only for a workflow id in `allowed_workflows`. `WorkflowStarted` freezes the input snapshot and creates the first node scope / worker; intermediate node results go only to the WorkflowRun controller.",
            "WorkflowDef is still static Sequential / Loop (built-in research_summary). Each node gets a new AgentInstance / thread / child WorkScope; its policy is intersected through effective_policy with the initiating stage.",
            "A node failure is fail-fast; only a terminal WorkflowRun delivers its final result back to the initiating Task once via TaskResultDelivered and settles its budget."
          ],
          "caveat": "Not an arbitrary DAG and not an LLM planner. multi_agent_gate is off by default; WorkflowRun itself calls no model and is not an AgentInstance.",
          "evidence": [
            "agent-gates",
            "workflow-started",
            "workflow-advanced",
            "workflow-builtin",
            "effective-policy"
          ]
        },
        {
          "id": "legacy-fork",
          "label": "Legacy Fork",
          "badge": "read-only history",
          "badgeTone": "neutral",
          "summary": "Old fork_tasks, delegate_task, and parallel Branch can still be read from old logs, but new Sessions no longer write them: legacy is read-only in this build.",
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
            "`TaskKind::Branch`, MergePolicy, and parallel futures in one Tokio task are 86f314e legacy semantics; `agent_v1` has no fork_tasks and rejects it.",
            "The legacy Session write path is closed: opening returns a read-only event snapshot with no writer lease, projection repair, or normalization writes.",
            "Legacy delegate_task exists only in the read-only legacy view; the new spawn replaces it with a child WorkScope and a single-use Worker thread."
          ],
          "caveat": "It only helps read old logs and is not a capability you can run. Rolling back to an old binary needs the pre-upgrade backup; that binary also cannot read the new schema v5 storage.",
          "evidence": [
            "profile-decision",
            "legacy-cutover",
            "fork-range",
            "branch-deadline",
            "delegation-depth"
          ]
        }
      ]
    },
    "formula": {
      "title": "Effective policy only intersects",
      "expression": "Root = instancePolicy ∩ TurnGate · Spawn / Handoff / WorkflowNode = target ∩ predecessor ∩ TurnGate",
      "cases": [
        {
          "kind": "Root",
          "rule": "lead’s InstancePolicy ∩ the new TurnGate; the first Turn freezes the definition snapshot."
        },
        {
          "kind": "Spawn",
          "rule": "target definition frozen and intersected with the parent TaskPolicy; writer_capable can only tighten."
        },
        {
          "kind": "Handoff",
          "rule": "new Task and Handoff instance inside the same WorkScope: target ∩ old TaskPolicy ∩ TurnGate."
        },
        {
          "kind": "WorkflowNode",
          "rule": "new child WorkScope / Worker thread per node; also target ∩ predecessor ∩ TurnGate."
        }
      ],
      "caveat": "`agent_v1_multi_agent_gate` is off by default and first strips spawn_agent / transfer_to_agent / run_workflow; with `agent_v1_writer_gate` off it grants no writer tools. Legacy effective_tools and can_delegate no longer serve the new path.",
      "evidence": [
        "effective-policy",
        "agent-gates",
        "agent-registry",
        "control-plane"
      ]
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
          "label": "handoffs",
          "note": "max_handoffs"
        },
        {
          "value": "1",
          "label": "Running TaskStage at a time",
          "note": "serialized per Session"
        },
        {
          "value": "48",
          "label": "default max_steps / stage",
          "note": "from AgentConfig"
        },
        {
          "value": "off",
          "label": "multi-agent gate default",
          "note": "AC-21 recommends keeping it off"
        }
      ],
      "note": "TurnLimits freeze on the Turn; budget, steps, and deadline follow the WorkScope BudgetLedger / TaskPolicy. The default agent_v1 deadline is unset.",
      "evidence": [
        "turn-limits",
        "agent-gates",
        "config-defaults",
        "ac21-record"
      ]
    },
    "stateMachine": {
      "title": "The TaskStage state machine: Waiting is not the end",
      "body": "`TaskStageStatus` has eight values. Waiting carries a `wait_reason` (Children / Approval / Answer / ToolReconcile / WorkspaceQuarantine), and `HandedOff` ends a stage without a result. The nine-value legacy AgentTaskStatus is for reading old logs only.",
      "note": "The full table is TASK_STAGE in `agent-state::execution::state`; Queued only goes to Running / Cancelled, and a terminal state never changes.",
      "evidence": [
        "task-stage-transitions",
        "task-stage",
        "task-status"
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
      "description": "A Session has three key paths: the writer gate, the agent_v1 ControlRecord reduction, and opening under an execution profile. Opening is not resume.",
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
            "If SQLite projection fails after JSONL succeeded, commit returns `projection_error` and marks health stale; `agent_v1`’s `commit_control` also replays and validates the whole record before appending.",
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
          "body": "`agent_v1` does not write several lifecycle events; it submits one `ControlRecord` with a `changes` array. The reducer validates all of it before applying.",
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
                "label": "AgentV1TurnView",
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
            "A `ControlRecord` has transition_id, command_key, cause, turn_id, source_stage_id, context_thread_id, and changes. `TurnRootStarted` / `SpawnCommitted` / `HandoffCommitted` / `WorkflowStarted` / `WorkflowAdvanced` / `TaskResultDelivered` are variants of those changes.",
            "`commit_control` re-reads the latest log, replays and runs `validate_state`, then appends only that record inside the writer gate; `control_command` is a rebuildable (command_key → transition) idempotency index.",
            "A retry with the same key and digest returns the old result (Duplicate); the same key with a different payload is Conflict. The reducer never applies half of a changes list."
          ],
          "evidence": [
            "control-record",
            "control-reducer",
            "control-journal",
            "control-command"
          ]
        },
        {
          "id": "recover",
          "label": "Open / profile",
          "title": "SessionOpener · decide_profile",
          "body": "Opening first decides the Session execution profile, then chooses one of two paths; only the writable path needs a lease.",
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
                "label": "SessionOpener::open_agent_v1_control",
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
                "label": "AgentV1TurnView / Legacy read-only views",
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
                "label": "agent_v1 / agent_v1",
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
            "`decide_profile` compares the JSONL header with SQLite’s execution_profile first: missing in both is legacy; a mismatch, a one-sided agent_v1 claim, or a header-less mix fails closed.",
            "Legacy goes through `open_legacy_read_only`: no lease, no projection repair, no normalization writes, only a read-only in-memory index; every mutating entrypoint returns NotSupported before writing.",
            "`agent_v1` goes through `open_agent_v1_control`: replay ControlRecord from JSONL, validate state, then build DomainState. Opening normalizes only; it never auto-resumes or calls the model."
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
          "body": "`sessions/<workspace>/<session>/events.jsonl` holds the full event sequence and ControlRecord. Sequence is the only ordering key."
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
          "jsonl": "Turn / WorkScope / TaskStage / Tool / Plan ... events and ControlRecord",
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
      "note": "SQLite schema v5 has no Turn / TaskStage / WorkScope state tables; execution_profile is Session metadata and control_command is an idempotency query cache. Do not read last_seq as an independent execution-state copy.",
      "evidence": [
        "jsonl-store",
        "sqlite-schema",
        "control-command",
        "session-profile",
        "writer-commit"
      ]
    },
    "event": {
      "title": "The skeleton of an event",
      "body": "An event is not a “chat message”. It binds correlation IDs, visibility, time, and typed ContentItems; in agent_v1 a context_thread_id says which thread’s Viewer may see a record, and a ControlRecord is the atomic payload of control state.",
      "fields": [
        {
          "name": "event_id · sequence",
          "description": "The event’s own ID and a contiguous per-Session sequence; sequence is the only ordering key."
        },
        {
          "name": "turn_id · execution_id · task_id · parent_task_id · agent_id",
          "description": "Legacy events attach the record to a Turn, attempt, Task tree, and Agent; an agent_v1 ControlRecord uses source_stage_id / source_instance_id and context_thread_id."
        },
        {
          "name": "kind · content[]",
          "description": "The event kind and typed content items; an empty event cannot be written."
        },
        {
          "name": "occurred_at · visibility",
          "description": "Wall-clock time is for display, not ordering; agent_v1 scopes Shared to the same thread, Task(t) to the current Task, and keeps Audit / UserOnly out of the model."
        },
        {
          "name": "context_thread_id · visibility",
          "description": "The lane and access level of model-visible agent_v1 content; missing or unclassifiable content fails closed."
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
      "note": "Full auditing lives in the event stream; log level is not an operation audit. `/trace`, `/failures`, and `/recovery` are diagnostics over current events / in-memory reports. An agent_v1 Turn no longer writes TurnLifecycle.",
      "evidence": [
        "event-envelope",
        "event-kinds",
        "control-record"
      ]
    },
    "vocabulary": {
      "title": "23 event kinds, still one ledger",
      "body": "The enum defines the runtime’s vocabulary. The newest member, `ControlRecord`, is the agent_v1 control envelope: its ContentItem is a ControlRecord and its changes can be TurnRootStarted, SpawnCommitted, HandoffCommitted, WorkflowStarted, WorkflowAdvanced, TaskResultDelivered, and so on.",
      "note": "Source: the `EventKind` enum at baseline e37e5a5. ContentItem has more variants than event kinds; legacy TurnLifecycle / TaskLifecycle remain readable, but a new agent_v1 Turn does not write them.",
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
          "title": "Legacy is read-only and cannot be mixed",
          "body": "The new build cannot continue an old Session: no writer lease, no normalization. There is no automatic migration of old Task / TaskBrief; use /new for an agent_v1 Session, and roll back only with the pre-upgrade backup."
        },
        {
          "title": "Multi-agent still defaults off",
          "body": "Phase 8 is a technical cutover only: G8 is still unsigned and AC-21 found no reliable benefit, so the writer / multi-agent / budget gates default to false."
        },
        {
          "title": "The writer gate has a platform requirement",
          "body": "Bash under the writer gate needs a cgroup v2 process domain and fails closed without one; the OS write sandbox also only restricts writes, leaving reads, network, and total resources unisolated."
        },
        {
          "title": "OutcomeUnknown / quarantine still need a human",
          "body": "Cancellation, expiry, or unknown cleanup can leave OutcomeUnknown or durable quarantine; nothing retries or clears it automatically."
        }
      ],
      "evidence": [
        "control-reducer",
        "phase8-gate",
        "ac21-record",
        "profile-decision",
        "process-domain",
        "workspace-quarantine"
      ]
    }
  },
  boundaries: {
    "header": {
      "index": "06",
      "kicker": "PERMISSION ≠ ISOLATION / 工具与边界",
      "title": "Being allowed is not being isolated",
      "lede": "The profile and gates decide what this Turn can do, policy decides who can call, approval decides this one call, and the execution layer limits what it can touch. These are separate mechanisms; treating them as one safety guarantee is the misread this chapter avoids."
    },
    "gates": {
      "title": "Five gates, five jobs",
      "description": "The first two decide the Turn’s capability and context, the third decides whether one call needs a human, and the last limits execution itself.",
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
          "title": "Session profile and gates",
          "body": "A new Session’s execution_profile is `agent_v1` and fixed at creation. `agent_v1_writer_gate`, `agent_v1_multi_agent_gate`, and `agent_v1_budget_gate` all default to false: before freezing TaskPolicy they strip writer and collaboration tools.",
          "limit": "A gate is not per-call authorization; with all three gates off by default, a new agent_v1 Session keeps Read / web_search only.",
          "evidence": [
            "session-profile",
            "agent-gates",
            "writer-gate-filter"
          ]
        },
        {
          "number": "03",
          "title": "Agent capability and frozen policy",
          "body": "`AgentDefinition` instructions / tools / collaboration upper bounds freeze into InstancePolicy first; `effective_policy` then intersects with the parent TaskPolicy and TurnGate. The full TaskPolicy is persisted on the TaskStage and is never recomputed on resume.",
          "limit": "Not an OS permission domain; no per-agent file, network, or credential space. `AgentDefinition.model` is still not consumed.",
          "evidence": [
            "effective-policy",
            "turn-gate",
            "agent-registry"
          ]
        },
        {
          "number": "04",
          "title": "Call approval",
          "body": "`ToolCatalog::decide_call`, the approval policy, and the durable tool state machine. Production defaults to `Approval::confined()`; every valid Bash call asks, never auto-approved from an AST. `ask_all_approvals` switches every side-effect tool to asking.",
          "limit": "Does not grant extra authority and is not a sandbox; approval has no expiry time today.",
          "evidence": [
            "approval-confined",
            "bash-confirm",
            "agent-v1-wait"
          ]
        },
        {
          "number": "05",
          "title": "Execution isolation",
          "body": "Read / Write path fences, Bash working-directory boundary, environment allowlist, timeouts, output limits, process-group cleanup, plus Seatbelt / Landlock write restrictions where available. Under the writer gate, Bash also uses a cgroup v2 process domain and QuiescenceConfirmed.",
          "limit": "The OS sandbox restricts writes only and depends on a backend; reads and network are not isolated. Writer-gated Bash fails closed without cgroup v2.",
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
      "description": "They enter ToolCatalog with approval decisions and ToolExecution lifecycles. Visibility still depends on TaskPolicy; with all three gates off by default, a new agent_v1 Session keeps Read and web_search only.",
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
          "tag": "NonIdempotent · needs writer gate",
          "body": "Auto inside a writable workspace root; rejected outside. It requires agent_v1_writer_gate and a frozen TaskPolicy that includes Write; a new default Session has neither.",
          "constraints": [
            "auto inside workspace under Confined",
            "deny outside workspace",
            "truncating write, not atomic replace",
            "needs agent_v1_writer_gate"
          ],
          "evidence": [
            "approval-confined",
            "sandbox",
            "tool-catalog"
          ]
        },
        {
          "name": "Bash",
          "tag": "NonIdempotent · always asks",
          "body": "It enters policy only with the writer gate on. Regardless of command name, arguments, or context, every valid Bash call goes through Ask and needs a cgroup v2 domain to run.",
          "constraints": [
            "cwd checkpoint",
            "env_clear + allowlist",
            "own process group / timeout / output cap",
            "platform write sandbox where available",
            "writer gate needs cgroup v2 domain"
          ],
          "evidence": [
            "bash-confirm",
            "command-exec",
            "sandbox"
          ]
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
      "body": "The model can see these tools too, but they either commit domain events or return a TaskOutcome to StepExecutor. They create no ToolInvoker / ToolExecution record. v1.1 adds spawn_agent and run_workflow and puts them in TaskPolicy as well.",
      "groups": [
        {
          "label": "agent_v1 collaboration",
          "names": [
            "spawn_agent",
            "transfer_to_agent",
            "run_workflow"
          ]
        },
        {
          "label": "legacy collaboration (read-only)",
          "names": [
            "delegate_task",
            "fork_tasks"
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
      "note": "Control-plane visibility depends on Task kind, mode, tool set, and capability. With multi_agent_gate off, agent_v1 strips the collaboration tools; legacy fork / delegate have no new write path.",
      "evidence": [
        "control-plane",
        "agent-gates",
        "effective-policy"
      ]
    },
    "approval": {
      "title": "Approval is driven by events",
      "description": "This is `agent-state`’s legal Tool transition table. The graph merges return paths; full states and edges live in the same table.",
      "notes": [
        "AwaitingApproval is durable state. A batch decision covers every call in the batch; rejection writes Rejected for all of them. agent_v1 also moves its TaskStage to Waiting(Approval) through a ControlRecord.",
        "After Approved, a claim turns it into Running before Succeeded / Failed; cancellation takes Cancelled or Superseded.",
        "OutcomeUnknown is not terminal; only a human reconcile moves it to Succeeded or Failed, and resume never re-executes it automatically.",
        "`modified_arguments` is still available in the production API; the agent_v1 entrypoint has no check that blocks it, and an approval binds the decided argument snapshot."
      ],
      "boundary": "Approval is a control-flow constraint. When a cancellation during execution or a failed cleanup leaves a state beyond success / failure, it needs a human; under the agent_v1 writer gate it can also enter quarantine.",
      "evidence": [
        "tool-status",
        "tool-transitions",
        "control-plane",
        "agent-v1-wait"
      ]
    },
    "nonGuarantees": {
      "title": "Guarantees the current code does not claim",
      "body": "These are not a to-do list; they are the boundaries you must keep when reading the code today.",
      "items": [
        "A default agent_v1 Session has read-only tools only; writing requires explicitly enabling the writer gate.",
        "Bash read, network, and full resource isolation does not exist; OS write sandbox applies only where a backend is available.",
        "Writer-gated Bash works only with a cgroup v2 process domain; without a backend it fails closed and never falls back to a legacy shell.",
        "Approval has no expiry and no dynamic privilege escalation; Escalation is only a reserved DTO today.",
        "There is no independent permission domain per Agent and no per-Agent model routing.",
        "External side effects have no exactly-once or automatic compensation; reconcile is a human operation, and there is no Task-level automatic retry.",
        "Workspace Trust is a startup gate; revocation usually affects only later launches, not an already running tool."
      ]
    },
    "policy": {
      "title": "One production-assembly fact",
      "body": "`App::build_runner` installs one global `SandboxMode::WorkspaceWrite` and ToolCatalog: `Approval::confined()` by default, `Approval::ask_all()` only when `ask_all_approvals` is on. The three agent_v1 gates default to false; there is no per-agent OS sandbox, network ACL, or permission domain.",
      "evidence": [
        "approval-confined",
        "sandbox",
        "trust-store",
        "agent-gates"
      ]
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
          { id: "trim", label: "hard overflow → trim oldest (on by default)", tone: "warn" },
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
        "Input includes events visible in this thread, summary checkpoints, the WorkContract goal / constraints, and failure anchors. In agent_v1, `Shared` means the same thread only, `Task(t)` means the current Task, and `Audit` / `UserOnly` never enter the model.",
        "Context is estimated with cl100k_base plus a safety margin. Hard input budget comes from `context_window - reserved_output - safety_margin`. Tool results are also truncated by token budget.",
        "A high-water mark triggers summarization, which writes a Summary event with `covered_seq` and a system checkpoint. agent_v1 summaries are scoped to a Thread / Task and cannot launder Task(t) private content into a Thread summary; summary `max_tokens=2048`, non-streaming, no tools.",
      ],
      evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1", "context-materialized"],
    },
    budget: {
      title: "Defaults only describe a starting point",
      items: [
        { value: "65,536", label: "summary_threshold_tokens", note: "a high-water mark, not the hard input budget" },
        { value: "500,000", label: "max_tokens_per_turn", note: "the agent_v1 root scope token cap; only the budget gate reserves / settles it" },
        { value: "48", label: "max_steps", note: "AgentConfig max_steps; once in TaskPolicy it is the per-stage step guard" },
        { value: "40 / 3", label: "tool calls / repeated calls", note: "legacy per-Task counts; agent_v1 stage limits live in TaskPolicy / BudgetLedger" },
        { value: "off", label: "budget gate default", note: "no ReserveUsage / SettleUsage by default" },
      ],
      evidence: ["config-defaults", "budget-ledger", "agent-gates"],
    },
    providers: {
      title: "Two adapters, one neutral port",
      description: "The Agent runtime knows ChatRequest / ChatBlock / LlmReply / LlmTransport. HTTP, SSE, and retry details stay inside agent-llm.",
      cards: [
        {
          name: "OpenAI-compatible",
          tag: "Chat Completions",
          body: "Calls `/chat/completions`; text and function tool calling; streaming and non-streaming share the neutral types.",
        },
        {
          name: "Anthropic",
          tag: "Messages API",
          body: "Calls the Messages API through the same port and tool contract. Streaming reasoning deltas can be displayed, but Anthropic reasoning is not persisted into later requests.",
        },
      ],
      port: "App holds an `LlmTransportHandle`; `/protocol` or `/config reload` can swap the concrete adapter at runtime without changing Session message shape. The model is one global active provider / model.",
      unsupported:
        "Not covered: image / PDF, extra sampling parameters, Responses API, prompt-cache request controls, per-agent model routing. `AgentDefinition.model` is displayed but not read by execution paths.",
      evidence: ["llm-port", "llm-handle"],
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
        "There is no Task-level retry engine; the scheduler does not rerun a whole Task after one model failure.",
      ],
      note: "So “has retries” does not mean at-least-once or exactly-once; it is a bounded request budget.",
      evidence: ["llm-retry", "llm-retryable", "llm-stream"],
    },
    usage: {
      title: "Usage and the budget ledger are not one number",
      items: [
        {
          title: "Turn / Session usage",
          body: "Aggregates Usage events: main calls, Handoff, Spawn, Workflow nodes, and summaries. Counts are recorded by source; a failed request has no successful reply and therefore no Usage.",
        },
        {
          title: "Context usage",
          body: "Takes reported prompt + completion from only the last Main call. It is current context occupancy, not total session consumption. No usage is shown as Unknown, not zero.",
        },
        {
          title: "Budget ledger",
          body: "With `agent_v1_budget_gate` on, a call first writes a ReserveUsage reservation (one ControlRecord) and then SettleUsage on reply; unreported usage charges the whole reservation as spent, and an over-report records overspent and terminates the scope.",
        },
        {
          title: "Known gaps",
          body: "If a later summary chunk fails, earlier successful chunk usage may not be returned; usage carries no model/provider, request id, retry count, or monetary cost.",
        },
      ],
      evidence: ["usage-view", "usage-source", "budget-ledger"],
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
          body: "Inline tests cover transition matrices, claim, writer/cache, replay/normalize, context builder, SSE, approval, plus the agent_v1 control reducer / journal, budget ledger, and policy intersection.",
        },
        {
          label: "Integration / interface",
          title: "Real CLI and loopback",
          body: "agent-cli tests exercise real agentcc, loopback mock LLM, trust, protocol/model, signals, PTY, onboarding, cancellation, approval, the agent_v1 profile, and read-only rejection.",
        },
        {
          label: "Properties / invariants",
          title: "proptest",
          body: "Arbitrary SSE chunking, scheduler choice and budget, replay order and normalization idempotence, JSONL append/sequence/dedupe, SQLite projection ordering and dedupe, plus agent_v1 control replay / budget invariants and workflow advance.",
        },
        {
          label: "Real system boundaries",
          title: "Subprocesses and OS",
          body: "fault_runner injects open/append/projection/lease faults; PTY interaction; real shell process groups, Landlock / Seatbelt probes, and Linux cgroup v2 writer admission.",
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
      evidence: ["ci-workflow", "workspace-deps-test", "provider-isolation", "tla-model"],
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
          "title": "The default is not a writable Agent",
          "body": "New Sessions default to agent_v1 and the writer / multi-agent / budget gates default to false, leaving Read / web_search only. Writing first needs the writer gate; AC-21 recommends keeping the multi-agent gate off, and G8 is still unsigned."
        },
        {
          "title": "The sandbox is partial",
          "body": "Writer-gated Bash needs a cgroup v2 process domain and fails closed without one instead of falling back to an old shell; the OS write sandbox only restricts writes and depends on a backend. Reads and network are not isolated."
        },
        {
          "title": "Automatic recovery does not exist",
          "body": "Opening replays control records and rebuilds state; there is no Task-level retry attempt, auto-resume, or automatic rollback."
        },
        {
          "title": "Legacy is read-only and cannot be mixed",
          "body": "An old Session does not keep running in the new build, and there is no automatic TaskBrief → WorkContract migration. Rolling back to an old binary needs the pre-upgrade backup."
        },
        {
          "title": "Usage / compaction have gaps",
          "body": "A failed model call has no successful usage; a later summary chunk failure may lose earlier chunks’ usage; on hard overflow, old Turns are trimmed by default, so do not say “always summarize first”."
        },
        {
          "title": "The test contract is incomplete",
          "body": "No cross-implementation shared trait conformance suite; event_format is an enum/tag fingerprint; many tests do not mean every recovery window, platform, and real Provider is covered."
        }
      ],
      "evidence": [
        "phase8-gate",
        "ac21-record",
        "profile-decision",
        "process-domain",
        "writer-projection"
      ]
    },
    reserved: {
      "title": "Reserved design is not implemented functionality",
      "description": "These fields / modules and future designs are not in the core call path today. Read the names as future interfaces, not current features.",
      "items": [
        {
          "name": "AgentDefinition.model",
          "body": "Shown by /agent and nearby surfaces, but execution reads the global LlmTransportHandle; there is no per-Agent model routing."
        },
        {
          "name": "Future read-only concurrency",
          "body": "The design lists bounded read-only concurrency, per-instance budget, and cross-Turn identity as Future Work / product decisions; today there is one Running TaskStage and the WorkScope ledger, with no switch."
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
          "body": "Build, configuration, plan gate, persistence, and security contracts."
        },
        {
          "label": "Current Architecture",
          "body": "Logical and physical architecture, dependencies, flow sequences, and known limits (note its older audit date)."
        },
        {
          "label": "Multi-Agent design v1.1",
          "body": "Target design for AgentInstance / WorkScope / TaskStage and ControlRecord; implementation details follow ADR 0002–0007 and source."
        },
        {
          "label": "Phase 8 gate report · 2026-12-27",
          "body": "Cutover scope, G8 still PENDING, AC-21 results and the recommendation to keep the gate off."
        },
        {
          "label": "AC-21 record · 2026-12-27",
          "body": "8 tasks × 3 repeats single / multi comparison; no reliable benefit, recommending multi_agent_gate stays off."
        },
        {
          "label": "Phase 8 cutover guide",
          "body": "Legacy read-only, migration backup, and rollback flow."
        },
        {
          "label": "Review & Refactor · 2026-12-22",
          "body": "An earlier round of review, fixes, and residual issues."
        },
        {
          "label": "Source at e37e5a5",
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
      lede: "The entry to this runtime is a local CLI, not a service. After installing, finish provider configuration and workspace trust interactively, then start with a short submission. New Sessions default to agent_v1; legacy is read-only.",
    },
    steps: [
      {
        number: "01",
        title: "Build and install",
        body: "On a machine with a Rust toolchain, run `make install` from the repo root. It builds a release binary and installs it as `agentcc`.",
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
        note: "All three gates default to false: a default agent_v1 Session keeps Read / web_search only. Writing needs the writer gate; collaboration needs the multi-agent gate. Legacy Fork / Delegation are read-only logs.",
      },
      {
        number: "05",
        title: "New Sessions default to agent_v1; gates start off",
        body: "`/new` creates an agent_v1 Session; legacy Sessions open read-only. To enable write tools, set `agent_v1_writer_gate: true` in the `agent` section of the config JSON; add `agent_v1_multi_agent_gate: true` for collaboration and `agent_v1_budget_gate: true` for ledger reservations.",
        note: "All three gates default to false, and AC-21 recommends keeping the multi-agent gate off; writer-gated Bash also needs a Linux cgroup v2 process domain.",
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
        { code: "/new", description: "Create a Session and replace this workspace’s default binding." },
      ],
    },
    notes: [
      "The source repository is private; the commands below assume you already have access. This page is a source reading, not an installation guarantee or security audit. Provider credentials and trust decisions are the user’s responsibility.",
      "The repo has AC-21 8-task × 3-repeat comparison results (`bench/results/ac21-*`), but only for those tasks and deepseek-flash; it is not a general throughput benchmark, and this site does not turn latency or token changes into quality claims.",
    ],
    links: {
      title: "Reference files in the repository",
      items: [
        { label: "Repository", body: "s1line1/agent-claude-code-rust (private)" },
        {
          label: "README at baseline",
          body: "Build, provider, plan, and persistence contracts.",
        },
        {
          label: "Architecture doc",
          body: "A fuller audit with an earlier audit date.",
        },
        {
          label: "Phase 8 gate report",
          body: "G8 still unsigned, AC-21 conclusions, and the three gate defaults.",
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
