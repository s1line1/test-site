import type { SiteCopy } from "./types";

const zh: SiteCopy = {
  localeName: "中文",
  nav: {
    overview: "全貌",
    architecture: "架构",
    execution: "执行",
    collaboration: "协作",
    state: "状态",
    boundaries: "边界",
    models: "模型",
    evidence: "证据",
    run: "运行",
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
    stamp: "独立源码解读 · {shortCommit} · {scannedAt}",
    titleLead: "每一步，",
    titleAccent: "都留在案上。",
    description:
      "把 agent-claude-code-rust 拆回它真正运行的样子：单进程、事件日志作为事实来源。新 Session 一律是 AgentV2 的 TeamDriver + WorkScope / TaskStage；AgentV1 与功能 gate 已删除，Legacy 只读。",
    primaryCta: "从一次 Turn 开始",
    traceLabel: "ILLUSTRATIVE TRACE / 01",
    traceTitle: "一次 AgentV2 Turn",
    traceNote: "示意轨迹；事件名与状态取自 c30a49a 的控制记录与投影，并非一次真实会话的逐行复刻。",
    traceRows: [
      {
        seq: "001",
        tag: "user_input",
        title: "用户提交任务",
        detail: "TurnService 取得 turn_lock，把这次提交变成一条 TurnRootStarted 控制记录。",
        tone: "human",
        state: "agent_v2",
      },
      {
        seq: "002",
        tag: "control_record",
        title: "TurnRootStarted 落盘",
        detail: "一条 ControlRecord 同时创建 root WorkScope、WorkContract、冻结的 TaskPolicy、root TaskStage 与 Team；首次 Turn 还创建 lead 实例与 main thread。",
        tone: "commit",
        state: "Queued",
      },
      {
        seq: "003",
        tag: "assistant_message",
        title: "一次 think 完成",
        detail: "SingleAgentRunner 复用原有 StepExecutor；ContextBuilder 只读当前 thread 可见的事件。",
        tone: "model",
        state: "step +1",
      },
      {
        seq: "004",
        tag: "control_record",
        title: "等待不是终态",
        detail: "需要审批时，一条控制记录把 TaskStage 置为 Waiting(Approval)；批准后经 resume 的持久化路径再回到 Running。",
        tone: "warn",
        state: "Waiting(Approval)",
      },
      {
        seq: "005",
        tag: "tool_result",
        title: "命令返回",
        detail: "Bash 在 writer-capable stage 中仍逐条人工审批；ToolResult 与 cwd checkpoint 写入日志，下一步 think 才看得到。",
        tone: "commit",
        state: "Succeeded",
      },
      {
        seq: "006",
        tag: "control_record",
        title: "一条记录收尾",
        detail: "TransitionTaskStage → Completed 与 CloseWorkScope 在同一条记录里；Turn 的状态由 root WorkScope 派生，不另写 TurnLifecycle。",
        tone: "commit",
        state: "Completed",
      },
    ],
    legend: [
      { tone: "model", label: "模型" },
      { tone: "human", label: "人的决定" },
      { tone: "warn", label: "等待 / 约束" },
      { tone: "commit", label: "持久化 / 终态" },
    ],
    meta: [
      {
        value: "{productionCrates} + {testCrates}",
        label: "crates",
        hint: "生产 + testkit",
      },
      {
        value: "1",
        label: "进程",
        hint: "无 daemon，无 worker pool",
      },
      {
        value: "2",
        label: "协议",
        hint: "OpenAI-compatible · Anthropic",
      },
      {
        value: "{regularTools} + {controlPlaneTools}",
        label: "工具",
        hint: "普通 + 控制面枚举；部分仅回放兼容",
      },
    ],
    scrollHint: "向下，沿着一次提交读",
  },
  overview: {
    header: {
      index: "01",
      kicker: "先读结论 / BEFORE THE DETAILS",
      title: "六件事，先把地图钉住",
      lede: "这页不把架构说成愿景。每个结论都能落回源码，也都有明确的边界。",
    },
    findings: [
      {
        number: "01",
        title: "控制权在归约后的状态里，不在模型手里。",
        body: "AgentV2 的 `TeamDriver` 从 `OpenedControlWriter` 的持久投影里选可运行 TaskStage，并按 TeamPolicy 有界并发驱动；一条 `ControlRecord` 的 changes 由 reducer 全有或全无地应用，模型不能直接改控制状态。",
        evidence: ["control-reducer", "team-driver", "control-record"],
      },
      {
        number: "02",
        title: "Agent 是冻结策略，WorkScope 才承载等待与预算。",
        body: "新 Session 一律是 `agent_v2`：`AgentInstance` 有身份与 thread，`TaskStage` 是一次执行阶段，`WorkScope` 管等待、交付与预算；Team、Channel、TeamMessage、DiscussionRound / Vote / TeamDecision、Blackboard 与 WorkspaceWriteLease 都进入同一份 v16 JSONL，仍只有一个进程。角色由宿主拥有的版本化模板解析；模型只能选择经 `spawn_targets` 授权的模板并填封闭参数，不能改工具或权限。",
        evidence: ["agent-v2-default", "agent-v1-removal", "collective-types", "task-stage", "template-catalog", "template-authorization"],
      },
      {
        number: "03",
        title: "JSONL 是事实，SQLite 是索引。",
        body: "权威状态在 JSONL（format v16）里面。SQLite（schema v5）保存 Session 元数据、写者租约、去重索引，以及可从日志重建的 control_command 幂等索引；它不承担 Turn/Task/Tool 的独立投影。投影落后可以补，丢了可以重建；两者仍不是同一个事务。",
        evidence: ["jsonl-store", "sqlite-schema", "writer-commit"],
      },
      {
        number: "04",
        title: "审批是状态机，不是弹窗。",
        body: "`AwaitingApproval` 是持久状态，不是 UI 的临时状态。每一条有效 Bash 调用都要人工批准；只有显式决定才会推动 `Approved → Running → Succeeded/Failed`，`OutcomeUnknown` 只能由人 reconcile。AgentV2 的写工具还要先拿 WorkspaceWriteLease；Bash 需要 cgroup v2 进程域。",
        evidence: ["bash-confirm", "tool-status", "approval-confined", "write-lease", "process-domain"],
      },
      {
        number: "05",
        title: "Plan 先评审，再被接受，最后凭证据收尾。",
        body: "无工具 Reviewer 给出 `Ready`，只意味着“可以请人接受”。`/execute` 才记录 `PlanAcceptance(plan_id)`；`TurnGate` 固定在 Turn root 的 TaskPolicy 里，所有 worker 后代都继承，完成条目必须引用同 Turn 的成功 ToolResult。",
        evidence: ["plan-review", "plan-acceptance", "plan-progress"],
      },
      {
        number: "06",
        title: "恢复重建状态，不重放副作用。",
        body: "打开 `agent_v2` 会话会重放控制记录、校验不变量、重建 DomainState；它不会自动续跑或重放副作用。旧 AgentV1 会话打开时 fail closed；legacy 会话只读：不拿 lease、不修复投影、不追加事件。",
        evidence: ["profile-decision", "control-reducer", "session-opener", "validate-state", "agent-v1-removal"],
      },
    ],
    objects: {
      title: "九个词，不要混",
      body: "Session 是事件容器，Turn 是 root WorkScope 的一次提交；WorkScope 管等待与预算，TaskStage 才是一次执行，AgentInstance 与 AgentThread 让协作可以寻址；Team 把并发的 worker 组织起来。Tool 也有生命周期，而 ExecutionAttempt 甚至不落盘。",
      levels: [
        {
          id: "session",
          label: "Session",
          role: "工作区里的事件容器",
          durable: "JSONL header + SQLite profile",
          note: "`execution_profile` 创建时固定，当前只有 legacy / agent_v2；新 Session 一律 `agent_v2`，legacy 只读；旧 `agent_v1` 会话 fail closed，不迁移。",
          tone: "neutral",
        },
        {
          id: "turn",
          label: "Turn",
          role: "一次用户输入到终态",
          durable: "ControlRecord · TurnRootStarted",
          note: "root WorkScope 的 TurnGate / 预算；`turn_lock` 串行，Turn 的状态由 root scope 派生。",
          tone: "neutral",
        },
        {
          id: "scope",
          label: "WorkScope",
          role: "等待、取消、交付、预算的单位",
          durable: "控制记录投影",
          note: "`parent_work_scope_id` 成树；`BudgetLedger` 挂在这里；Open → Closing → Closed。",
          tone: "commit",
        },
        {
          id: "stage",
          label: "TaskStage",
          role: "一次执行阶段",
          durable: "控制记录投影",
          note: "Root / Spawn 是当前路径；旧 Handoff / WorkflowNode 只保留历史事件与兼容类型。owner 与 TaskPolicy 创建后冻结。",
          tone: "model",
        },
        {
          id: "instance",
          label: "AgentInstance",
          role: "会话内稳定的行动者",
          durable: "控制记录投影",
          note: "Lead 跨 Turn 保留；Worker 一次性使用；只有 Open / Closed。",
          tone: "human",
        },
        {
          id: "thread",
          label: "AgentThread",
          role: "上下文 lane",
          durable: "控制记录投影",
          note: "Main / Worker；Shared 只指同 thread，跨 thread 只能靠物化材料。",
          tone: "neutral",
        },
        {
          id: "team",
          label: "Team",
          role: "AgentV2 的并发协作边界",
          durable: "控制记录投影",
          note: "TeamPolicy 限成员 / 并发；写工具先拿 WorkspaceWriteLease，忙则 Waiting(WorkspaceWriteLease)。",
          tone: "warn",
        },
        {
          id: "tool",
          label: "Tool execution",
          role: "一次工具调用的生命周期",
          durable: "ToolLifecycle + ToolResult",
          note: "Pending 由事件派生；`OutcomeUnknown` 不是终态。",
          tone: "warn",
        },
        {
          id: "attempt",
          label: "ExecutionAttempt",
          role: "一次 resume 尝试",
          durable: "仅内存",
          note: "新的 ExecutionId 与 attempt_no；没有持久化 attempt 表。",
          tone: "commit",
        },
      ],
      attemptLabel: "一个容易忽略的边界",
      attemptNote:
        "`ExecutionAttempt` 的恢复元数据仍不落盘；AgentV2 也没有 Task 级自动重试。不要把控制记录的 replay 听成“能自动续跑”。",
    },
    not: {
      title: "名字不会让它变成别的东西",
      items: [
        "不是分布式多 Agent：AgentV2 是单进程 TeamDriver 的有界并发，不是跨进程 / 网络 Agent、MCP/A2A 或常驻 daemon。",
        "不是通用 Durable Execution：没有自动重试、补偿或 exactly-once 外部副作用。",
        "不是完整 OS 沙箱：OS 写隔离可用才生效；读与网络不在 Bash 沙箱内。",
        "不是默认异构模型：只有配置 `model_bindings` / `model_cards` / `agent.agents.<role>.model_binding` 才启用 per-role 路由；未绑定角色仍用全局 active provider/model，旧 `AgentDefinition.model` 仍未消费。",
        "不是图引擎：当前只有 root stage 与 `form_team` 派生的 worker stage；没有任意 DAG、handoff 或 workflow 调度，旧类型只保留读取兼容。",
      ],
      note: "这些不是“还没想到”，而是当前代码明确不提供的抽象。页面后续逐项展开。",
    },
    snapshot: {
      title: "扫描读数",
      note: "截至 `c30a49a` 的静态词法扫描；包含测试文件，不代表通过数量或质量评分。",
      labels: {
        crates: "生产 crate / testkit",
        rustFiles: "Rust 文件",
        rustLines: "Rust 行数",
        testAnnotations: "test 标注",
        tlaModels: "TLA 模型",
        ciJobs: "CI job",
        eventKinds: "EventKind",
        tools: "普通 / 控制面工具",
      },
    },
  },
  architecture: {
    header: {
      index: "02",
      kicker: "结构与依赖 / OWNS & CALLS",
      title: "谁拥有什么，谁调用谁",
      lede: "把运行责任图和 Cargo 依赖图放在一起看，最容易被误读的边会自己暴露出来：端口、回调、直接依赖，不是同一件事。",
    },
    graph: {
      title: "系统地图",
      description: "点一个节点，查看它的职责、边界和源码依据。可在“运行责任”和“Crate 依赖”之间切换。",
      runtimeTab: "运行责任",
      cratesTab: "Crate 依赖",
      runtimeHint: "实线是调用或数据交接，虚线是端口回调。运行图不是编译依赖图。",
      cratesHint: "只画直接 normal 依赖（`cargo metadata --no-deps`）；每条边都从依赖方指向被依赖方。",
      legend: {
        call: "调用 / 数据",
        port: "端口 / 回调",
        state: "状态提交",
        data: "定义 / 配置",
        dep: "normal 依赖",
      },
      runtimeNodes: {
        cli: {
          tag: "入口",
          body: "`agentcc` 的 CLI、plain 输出与 TUI。解析参数、读取输入、展示模态审批与流式输出；它不实现调度或状态机。",
          owns: ["命令解析", "终端 UI", "审批与提问交互"],
          boundary: "UI 通过 TurnService 和 UiSink 工作；审批不是在这里判定的，只在这里呈现。",
          evidence: ["readme"],
        },
        turn: {
          tag: "用例",
          body: "`TurnService` 只接受可写 AgentV2 会话，把请求交给 `submit_agent_v2` 与 TeamDriver；legacy 在 `ensure_writable` 处被拒绝。`SessionRuntime` 负责选 JSONL、SQLite、opener 与 writer。",
          owns: ["Turn 用例", "AgentV2 提交", "Session 装配"],
          boundary: "同 Session 的 Turn 由 turn_lock 串行；Turn 的状态从 root WorkScope 投影，不再有独立 TurnLifecycle 写路径。",
          evidence: ["turn-submit", "turn-lock", "session-profile", "agent-v2-default"],
        },
        host: {
          tag: "运行期端口",
          body: "`SessionHandle` 是 App 持有的会话句柄；`ControlTaskHost` 把 AgentV2 stage 里 StepExecutor 的读写接到 `OpenedControlWriter` 与同一个 JSONL writer。legacy 会话没有可执行 TaskHost 路径。",
          owns: ["TaskHost 适配", "提交事件", "UI 通知"],
          boundary: "端口由 runtime 定义、App 实现；控制状态的唯一入口仍是 ControlRecord。",
          evidence: ["writer-commit", "runner-run", "team-driver"],
        },
        control: {
          tag: "控制内核",
          body: "`OpenedControlWriter` 把每个必须一起生效的变化写成一条 `ControlRecord`：reducer 先校验不变量，再 apply 完整 changes。`TeamDriver` 从归约后的 DomainState 选可运行 TaskStage，并按 TeamPolicy 有界并发驱动，仍逐条提交控制记录。",
          owns: ["ControlRecord", "DomainState 归约", "TeamDriver 并发", "预算 / 等待 / 关闭"],
          boundary: "模型只能通过工具调用提议；policy、TeamPolicy 与状态转换由控制面检查。",
          evidence: ["control-record", "control-reducer", "team-driver"],
        },
        orch: {
          tag: "并发驱动",
          body: "`TeamDriver` 负责一个 AgentV2 Turn：从持久 DomainState 取可运行 stage，按 TeamPolicy 上限启动并发任务，处理等待、唤醒、取消与收敛。`form_team` 派生的 worker 也都是 TaskStage。",
          owns: ["AgentV2 驱动循环", "TeamPolicy 并发", "等待 / 唤醒 / 取消"],
          boundary: "不是独立调度服务；单进程控制循环，所有控制变更仍串行提交。",
          evidence: ["team-driver", "control-reducer", "collective-types"],
        },
        runner: {
          tag: "执行循环",
          body: "`SingleAgentRunner` 反复调用 `StepExecutor::step`：think 组上下文、调模型；act 处理控制面、审批和普通工具。`completion_gate` 在完成出口把关。",
          owns: ["多步循环", "think / act", "统一完成门禁"],
          boundary: "stage 的步数 / token 上限在 TaskPolicy 中冻结，resume 不重算；不是整个 Turn 共享。",
          evidence: ["runner-run", "step-executor", "completion-gate"],
        },
        ctx: {
          tag: "上下文",
          body: "`ContextBuilder` 从可见事件、摘要 checkpoint、当前目标与失败锚点组装请求。`visible_to_model_v1`（兼容命名）仍按 thread 规则筛选：Shared 只等于同 thread，Task(t) 只属于当前 Task；`SummaryService` 生成覆盖旧事件的摘要，用 cl100k_base 估算并留出预算。",
          owns: ["thread 可见性", "token 预算", "摘要与裁剪"],
          boundary: "不是向量检索；跨 thread 没有旁路，只能读 ContextMaterialized / TaskResultDelivered 边界材料。摘要文本是不可信历史上下文。",
          evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1"],
        },
        llm: {
          tag: "模型端口",
          body: "`LlmTransport` 是 contracts 端口；生产适配器是 OpenAI-compatible Chat Completions 与 Anthropic Messages。`LlmTransportHandle` 允许运行中替换 transport；可选的 `ModelRouter` 把 `model.model_bindings` 路由到不同 provider/model（未绑定的角色仍用全局 active provider/model）。",
          owns: ["ChatRequest / LlmReply", "SSE 流式适配", "重试与模型发现", "可选 model binding"],
          boundary: "只覆盖文本与 function tool calling；`AgentDefinition.model` 仍未消费，真正的 per-role 路由走 `model_binding`/`ModelRouter`。",
          evidence: ["llm-port", "llm-handle", "llm-retry", "model-binding", "model-router"],
        },
        tools: {
          tag: "工具面",
          body: "`ToolCatalog` 管普通工具和审批规则；`CommandExecutor` 负责 Bash 的进程组、环境、超时与输出。`ToolExecution` 生命周期写入事件流。",
          owns: ["Read / Write / Bash / web_search", "审批分类", "Bash 执行隔离"],
          boundary: "控制面工具不在这里；审批也不等于 OS 隔离。AgentV2 的写工具要先拿 workspace write lease，忙则进入 Waiting(WorkspaceWriteLease)。",
          evidence: ["tool-catalog", "bash-confirm", "command-exec", "write-lease"],
        },
        state: {
          tag: "状态",
          body: "`SessionWriter::commit_control` 在同一个 writer gate 内 replay → validate → 追加一条 ControlRecord（JSONL format v16）→ 更新投影；`SessionOpener` 负责打开、replay、归一化与 restore。legacy 的只读索引不会继续执行。",
          owns: ["Session 写入协议", "ControlRecord reducer / journal", "collective 状态归约", "replay / normalization"],
          boundary: "JSONL 先落盘；投影失败不回滚已写入的事件；只有一条 ControlRecord 的全部 changes 才是原子的。",
          evidence: ["writer-commit", "control-reducer", "control-journal", "session-opener"],
        },
        storage: {
          tag: "持久化",
          body: "`JsonlEventStore` 保存权威事件流（format v16）；SQLite（schema v5，含 execution_profile 与 control_command）保存 session meta、writer lease、dedupe、workspace session 与可重建的控制幂等索引。",
          owns: ["JSONL 文件", "SQLite 元数据 / 租约 / 去重", "control_command 幂等索引"],
          boundary: "没有 Turn / Task / Tool 状态表，也没有跨存储事务；control_command 只是派生缓存。",
          evidence: ["jsonl-store", "sqlite-schema", "control-command", "writer-projection"],
        },
        agentdef: {
          tag: "宿主模板",
          body: "`AgentDefinition` 与 `AgentRegistry` 从宿主拥有的版本化模板目录编译角色：内置 assistant / researcher / reviewer 与 `agent.agents.<role>` profile 共用同一目录。配置 profile 可设 `version`（默认 1）；修改角色应升版本。AgentV2 中模型只能选择经冻结 `spawn_targets` 授权的模板（`template_id`，旧 `agent_id` 为兼容别名）并填写封闭参数；参数只是追加到宿主指令后的不可信数据块，不能改工具、目标、预算或模型。`resolve_for_spawn` 在创建子实例前解析为 `AgentDefinition`，再交给 `effective_policy` 求交；模板 id、版本、有效参数、渲染后的指令与完整策略随子实例冻结。",
          owns: ["assistant / researcher / reviewer 与配置角色", "版本化宿主模板与封闭参数", "工具与预算上界", "冻结 InstancePolicy / TaskPolicy", "角色 model_binding"],
          boundary: "没有 `Agent` trait，也没有每 Agent 一个 Runner；模型不能创建模板或修改定义、工具、权限；模板目录只来自宿主代码与配置，不从 workspace 文件发现。旧 `AgentDefinition.model` 仍未消费；父级已冻结的 model_binding 优先，模板绑定不能覆盖。",
          evidence: ["agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "template-config", "effective-policy", "model-binding"],
        },
        platform: {
          tag: "平台",
          body: "配置、AppHome、日志、信号、fault hook 与 `WorkspaceTrustStore`。`AgentConfig` 提供预算 / 步数等默认值，`ask_all_approvals` 为可选审批模式；AgentV1 的 gate 字段与 `agent_v2_collective_gate` 已删除，残留键被忽略。`/setting` 白名单可原子修改并自动 reload。",
          owns: ["配置与 provider 选择", "运行时常量", "Workspace Trust", "`/setting`"],
          boundary: "信任记录不是 per-call 授权，也不替代审批或沙箱。",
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
          tag: "协议",
          body: "跨 crate DTO、ID、错误、状态枚举、端口，以及 ControlRecord / WorkScope / TaskStage / Team / ModelBinding / policy 这些值类型；没有内部依赖。",
          evidence: ["workspace-cargo", "llm-port", "control-record", "collective-types"],
        },
        "agent-platform": {
          tag: "基础平台",
          body: "Config、AppHome、logging、fault、signal、workspace 与 WorkspaceTrust。",
          evidence: ["trust-store", "config-defaults"],
        },
        "agent-llm": {
          tag: "适配器",
          body: "OpenAI-compatible 与 Anthropic transport、SSE 解码、重试、模型发现、ModelRouter 与限流/排队指标。",
          evidence: ["llm-retry", "llm-retryable", "model-router", "rate-limit-metrics"],
        },
        "agent-state": {
          tag: "状态策略",
          body: "replay、control reducer / journal、collective 状态归约、budget 校验、normalization、Writer / Opener；旧 legacy 事件仍可读。",
          evidence: ["writer-commit", "session-opener", "control-reducer", "collective-types"],
        },
        "agent-storage": {
          tag: "持久化实现",
          body: "JSONL EventStore 与 SQLite SessionManager / Projection / schema / migration。",
          evidence: ["jsonl-store", "sqlite-schema"],
        },
        "agent-tools": {
          tag: "工具与边界",
          body: "ToolCatalog、审批、路径围栏、OS 写沙箱、CommandExecutor、web_search，以及 writer-effect 的 cgroup 进程域。",
          evidence: ["tool-catalog", "sandbox", "process-domain"],
        },
        "agent-runtime": {
          tag: "执行引擎",
          body: "AgentDefinition / Registry（宿主模板目录、解析与版本冻结）、ContextBuilder、Summary、SingleAgentRunner、StepExecutor、policies、usage 与 TaskHost 端口。",
          evidence: ["runner-run", "effective-policy", "template-catalog"],
        },
        "agent-ui": {
          tag: "UI 契约",
          body: "UI 事件契约与 Hub，独立于 runtime / app / cli：StepExecutor 与 UiCommitObserver 只把事件写入有界、可合并的 UiHub，Renderer 按 seq 排空增量；UI 事件不落盘，也不参与 Turn settle。",
          evidence: ["agent-ui-hub"],
        },
        "agent-app": {
          tag: "组合根",
          body: "App、TurnService、SessionRuntime / SessionHandle、AgentV2 TeamDriver、artifacts 与 view；装配具体实现。",
          evidence: ["turn-submit", "team-driver", "control-turn-view"],
        },
        "agent-devtools": {
          tag: "开发工具",
          body: "从 app 库拆出的诊断与基准开发工具，含 context_bench、fault_runner 及其 bin 入口。",
          evidence: ["agent-devtools"],
        },
        "agent-cli": {
          tag: "入口",
          body: "agentcc binary、REPL / TUI / onboarding、slash commands 与终端交互。",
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
      nodeListLabel: "节点列表",
      detailEmpty: "点击图中节点或下方按钮查看细节。",
      ownsLabel: "负责",
      boundaryLabel: "边界",
      graphNote:
        "运行图的边类型见上方图例。Crate 图只包含 11 个生产成员；`agent-testkit` 仅允许被 dev-dependencies 使用，`agent-sandbox-v2` 被排除在当前 workspace 之外。",
    },
    principles: {
      title: "两条边界，比一张图更重要",
      items: [
        {
          title: "组合根只在上层",
          body: "App 负责把 concrete provider、storage、tools 与 runtime 装起来。runtime 只认识 contracts 的 LLM 端口和 state 的 store；不依赖 storage、llm 或 app。",
          evidence: ["workspace-cargo", "workspace-deps-test"],
        },
        {
          title: "端口是动态边，不是反向依赖",
          body: "`TaskHost` 由 SessionHandle 实现，`LlmTransport` 由 App 注入。它们靠 `Arc<dyn ...>` / handle 动态分派，不会出现在 Cargo 的依赖方向上。",
          evidence: ["llm-handle", "workspace-deps-test"],
        },
        {
          title: "架构测试的证明范围有限",
          body: "依赖测试读取 Cargo metadata，检查允许矩阵与无环性；它不检查源码 import、re-export 或 trait 动态实现。`provider_isolation` 仅覆盖被它捕获的 SDK 引用。",
          evidence: ["workspace-deps-test", "provider-isolation"],
        },
      ],
    },
  },
  execution: {
    header: {
      index: "03",
      kicker: "执行 / WITHIN ONE TURN",
      title: "一次 Turn，究竟谁在动",
      lede: "没有后台 worker 在等你。提交之后，同一进程里的 AgentV2 TeamDriver 按 TeamPolicy 并发驱动 TaskStage（默认只有 lead），但每条控制变更仍串行提交。停下来的方式，也被写进状态机。",
    },
    lab: {
      title: "场景实验台",
      description: "选一个场景，再逐步看状态、事件与“谁在等待”。步骤箭头上的编号与右侧说明一一对应。",
      stepLabel: "当前步骤",
      scenarioLabel: "场景",
      autoplay: "自动播放",
      autoplayStop: "停止",
      diagramAlt: "场景时序图",
      scenarios: [
        {
          "id": "qa",
          "tab": "普通 Turn",
          "tabMeta": "agent_v2 · lead alone",
          "title": "一次 AgentV2 Turn",
          "intro": "从提交到终态，AgentV2 仍由一条条 ControlRecord 决定状态；默认只有一个 lead stage，派工则由 form_team 发生。",
          "participants": [
            {
              "id": "u",
              "label": "用户"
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
              "arrowLabel": "提交消息",
              "title": "入口接收",
              "detail": "`TurnService::submit` 在 `turn_lock` 下校验可写 access；新 Session 一律 `agent_v2`，legacy 在这里得到只读拒绝。",
              "state": "turn_lock 持有中",
              "event": "user_input",
              "waiting": "无"
            },
            {
              "id": "q2",
              "from": "cli",
              "to": "control",
              "kind": "call",
              "arrowLabel": "TurnRootStarted",
              "title": "固定一个 Turn",
              "detail": "`submit_agent_v2` 冻结 `TurnGate`、`TurnBudget`、`WorkContract` 与 TaskPolicy；一条 ControlRecord 创建 root WorkScope、root TaskStage 与 Team（首个 Turn 还创建 lead 实例与 main thread）。",
              "state": "root scope Open · root stage Queued",
              "event": "control_record",
              "waiting": "调度"
            },
            {
              "id": "q3",
              "from": "control",
              "to": "run",
              "kind": "call",
              "arrowLabel": "select stage → Running",
              "title": "选出一个 TaskStage",
              "detail": "`TeamDriver` 从归约后的 DomainState 取可运行的 stage，按 TeamPolicy 上限启动并发任务；只有 lead 时仍复用 `SingleAgentRunner / StepExecutor`，并把 stage 置为 Running。",
              "state": "TaskStage Running",
              "waiting": "Runner"
            },
            {
              "id": "q4",
              "from": "run",
              "to": "ctx",
              "kind": "call",
              "arrowLabel": "build context",
              "title": "模型看到什么",
              "detail": "ContextBuilder 只读取 thread 可见性允许的内容：同 thread 的 Shared、当前 Task 的 Task(t)、摘要 checkpoint 与显式物化的边界材料。",
              "state": "Context 已构建",
              "waiting": "模型"
            },
            {
              "id": "q5",
              "from": "ctx",
              "to": "llm",
              "kind": "call",
              "arrowLabel": "complete_stream(request)",
              "title": "一次 think",
              "detail": "有 UI sink 时走 complete_stream；流式只把文本增量送去 UI。AgentV2 始终启用预算账本：调用前预留 token，返回后按实际 usage 结算。",
              "state": "LLM 调用中",
              "event": "usage",
              "waiting": "模型回复 / 首 token"
            },
            {
              "id": "q6",
              "from": "llm",
              "to": "run",
              "kind": "return",
              "arrowLabel": "LlmReply",
              "title": "回复回到 Runner",
              "detail": "模型给出终端文本。StepExecutor 走完成门后把 outcome 交还 driver；这条路径不写 TurnLifecycle / TaskLifecycle 事件。",
              "state": "StepOutcome::Completed（候选）",
              "event": "assistant_message",
              "waiting": "完成门"
            },
            {
              "id": "q7",
              "from": "run",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "提交事件",
              "title": "写下来才算数",
              "detail": "`ControlTaskHost` 通过同一个 SessionWriter 追加快照与草稿；控制状态与可见记录进同一份 JSONL，但状态只由控制记录归约。",
              "state": "事件写入 JSONL",
              "event": "assistant_message / usage",
              "waiting": "settle"
            },
            {
              "id": "q8",
              "from": "control",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "close_record（一条 ControlRecord）",
              "title": "一条记录收尾",
              "detail": "TransitionTaskStage(Completed) 与 CloseWorkScope 在同一条 ControlRecord；reducer 要么全有，要么全无。Turn 的状态由 root WorkScope 派生，不再分别 settle Turn。",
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
              "title": "返回结果",
              "detail": "`view_control` 从归约后的 scope / stage 构造 `ControlTurnView`，并附上 wait chain、预算与 quarantine 视图；turn_lock 释放。",
              "state": "终态",
              "waiting": "无"
            }
          ],
          "afterword": "没有自动重试的隐藏步骤。模型传输自身的瞬时重试仍只是请求级预算；AgentV2 不做 Task 级自动重启，legacy Session 也不会被自动续跑。",
          "boundary": "控制记录在 fsync 前完全不存在，之后整条生效；但外部工具副作用不在这个原子边界内。",
          "evidence": ["turn-submit", "turn-lock", "turn-root-started", "team-driver", "agent-v2-default", "context-visibility-v1", "control-reducer"]
        },
        {
          "id": "approval",
          "tab": "工具审批",
          "tabMeta": "Bash · 逐条审批",
          "title": "Bash 调用：先停下来，再继续",
          "intro": "审批仍是持久状态机的一部分。AgentV2 用控制记录把 TaskStage 置为 Waiting(Approval)；Bash 进入 writer-capable policy 后，每条有效调用仍需人工批准。",
          "participants": [
            {
              "id": "human",
              "label": "用户 · CLI"
            },
            {
              "id": "llm",
              "label": "LLM 响应"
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
              "title": "模型提出工具调用",
              "detail": "think 的 LlmReply 里带有 Bash 调用。默认 assistant 的工具集包含 Bash；只有 writer-capable 的 TaskPolicy 会保留它。",
              "state": "模型回复已收到",
              "event": "assistant_message",
              "waiting": "工具计划"
            },
            {
              "id": "a2",
              "from": "step",
              "to": "catalog",
              "kind": "call",
              "arrowLabel": "plan_calls / decide_call",
              "title": "先确定是否需要人",
              "detail": "有效工具与参数必须合法。Bash 的 ToolSpec 显式声明 requires_confirmation = true：不按命令名、AST 或风险分级自动放行；一个响应里需要审批时整批一起等。",
              "state": "NeedsApproval",
              "event": "tool_call",
              "waiting": "人工批准"
            },
            {
              "id": "a3",
              "from": "step",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolLifecycle · AwaitingApproval",
              "title": "把等待写进日志",
              "detail": "`request_tool` 写入 ToolLifecycle 快照与 batch 索引；ToolLifecycle 是 Audit visibility，不进入模型上下文。pending 从这些事件派生。",
              "state": "Tool AwaitingApproval",
              "event": "tool_lifecycle",
              "waiting": "控制记录"
            },
            {
              "id": "a4",
              "from": "step",
              "to": "service",
              "kind": "call",
              "arrowLabel": "TransitionTaskStage → Waiting",
              "title": "TaskStage 进入等待",
              "detail": "Runner 返回 NeedsConfirmation；AgentV2 用一条 ControlRecord 把 TaskStage 转为 Waiting(Approval)，并写入 wait_reason。等待是持久状态，不是 UI 状态。",
              "state": "Waiting(Approval)",
              "event": "control_record",
              "waiting": "人工决定"
            },
            {
              "id": "a5",
              "from": "service",
              "to": "human",
              "kind": "pause",
              "arrowLabel": "暂停并请求决定",
              "title": "停下来",
              "detail": "本次 submit 返回 pending batch 与持久等待；审批队列在 UI 展示调用与参数，等待批准、拒绝或修改后的决定。审批没有过期时间。",
              "state": "等待中",
              "waiting": "用户"
            },
            {
              "id": "a6",
              "from": "human",
              "to": "service",
              "kind": "call",
              "arrowLabel": "approve / reject batch",
              "title": "人的决定",
              "detail": "决定按整批记录。`DecisionInput.modified_arguments` 仍存在，生产 CLI 传 None；底层 API 仍接受改参，这是尚未关闭的边界。",
              "state": "决定已提交",
              "event": "tool_lifecycle",
              "waiting": "恢复"
            },
            {
              "id": "a7",
              "from": "service",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolLifecycle 决定 + ControlRecord",
              "title": "先持久化，再恢复",
              "detail": "批准写 ToolLifecycle（Approved）；AgentV2 的 resume 路径另写一条 ControlRecord 把 TaskStage 从 Waiting 转回 Running，并准备恢复 pending 工具。",
              "state": "Approved → Running",
              "event": "control_record",
              "waiting": "执行"
            },
            {
              "id": "a8",
              "from": "service",
              "to": "command",
              "kind": "call",
              "arrowLabel": "执行已批准 Bash",
              "title": "writer-effect 的隔离层",
              "detail": "writer-capable stage 的 Bash 走 writer-effect bridge：注册 cgroup v2 进程域 → admission → CommandExecutor 在域内执行 → 空域证据；没有 cgroup v2 就 fail closed，不会回落普通 shell。",
              "state": "Running",
              "waiting": "命令退出"
            },
            {
              "id": "a9",
              "from": "command",
              "to": "writer",
              "kind": "commit",
              "arrowLabel": "ToolResult + QuiescenceConfirmed",
              "title": "结果进入事件流",
              "detail": "成功或失败的生命周期、输出、cwd checkpoint 与配对 ToolResult 写入日志；只有进程域被确认空，才能进入干净终态，否则 OutcomeUnknown + quarantine。",
              "state": "Succeeded / Failed / OutcomeUnknown",
              "event": "tool_lifecycle / tool_result",
              "waiting": "下一次 think"
            },
            {
              "id": "a10",
              "from": "step",
              "to": "service",
              "kind": "commit",
              "arrowLabel": "completion gate → close_record",
              "title": "按门禁收尾",
              "detail": "没有待处理工具且通过完成门后，close_record 用一条 ControlRecord 结束 stage 与 scope；TurnView 返回。",
              "state": "TaskStage / WorkScope Closed",
              "event": "control_record",
              "waiting": "返回 TurnView"
            }
          ],
          "afterword": "被拒绝的调用写 Rejected ToolResult；取消 / 清理未知的 Running 工具落 OutcomeUnknown，必须显式 reconcile。没有自动重试。",
          "boundary": "审批回答“允许做吗”，不是 OS 隔离。writer-capable 只决定 stage 是否有写能力；Bash 的进程域与 OS 写沙箱是另一层，读和网络仍没有隔离。",
          "evidence": ["bash-confirm", "approval-confined", "tool-status", "command-exec", "writer-effect", "process-domain", "agent-v2-wait", "agent-v2-resume"]
        }
      ],
    },
    plan: {
      title: "Plan → Review → Execute：三件不同的事",
      description:
        "候选计划、可用性评审、用户接受、执行进度是四个独立记录。把它们混成一句“计划已通过”，正是这段代码要防的错误。",
      stages: [
        {
          id: "candidate",
          flowLabel: "todo_write → 候选",
          title: "不可变的候选版本",
          body: "`todo_write` 生成带 `plan_id` 的 PlanSnapshot；可带验收条件、依赖与所需工具。结构校验：ID 唯一、验收非空、依赖可解析且无环、声明工具当前可用。依赖只用于校验，不会创建 Task。",
        },
        {
          id: "review",
          flowLabel: "tool-free review",
          title: "独立 Reviewer，不给工具",
          body: "候选之后另起一次不带工具的模型请求。blocking finding 会回传给规划器重写，最多两轮修订。Review 失败、输出非法或修订耗尽都不算通过；`Ready` 也只表示可提交给用户确认。",
        },
        {
          id: "accept",
          flowLabel: "/execute + PlanAcceptance",
          title: "用户接受的是具体版本",
          body: "`/execute` 只接受当前最新、可被 Root 看见、Review Ready 的计划版本；记录 `PlanAcceptance(plan_id)`，创建绑定这个 ID 的 Execute Task。之后的新版本不会改写一个已经在跑的执行。",
        },
        {
          id: "progress",
          flowLabel: "update_plan_progress",
          title: "进度只能引证据",
          body: "执行期间的 `update_plan_progress` 只追加进度，不改写已接受的 PlanSnapshot。`completed` 至少需要一条同 Turn 的成功 ToolResult 引用；`blocked` 必须给原因。",
        },
        {
          id: "gate",
          flowLabel: "completion gate",
          title: "没有证据，不算完成",
          body: "绑定计划的任务在正常完成前，所有条目都必须是有证据的 completed。未完成或阻塞会走失败路径；要改变计划，重新 `/plan` 生成版本并重新接受，而不是悄悄改写。",
        },
      ],
      guardrails: {
        title: "还不能从这段流程推断什么",
        items: [
          "Review Ready 是可接受性，不是可行性证明；它不会自动接受计划。",
          "条目依赖不会创建 TaskStage 或触发派工；它们只参与结构校验与展示。",
          "`completed` 里的证据引用证明“存在成功 ToolResult”，不等于语义验收通过。",
          "旧会话里没有 Review 的计划不会被自动视为已接受。",
        ],
        evidence: ["readme-plan", "plan-acceptance", "plan-progress"],
      },
      gate: {
        title: "完成门禁是一张合流表",
        body: "预算收尾、`final_answer` 与 worker 恢复 settlement 这些出口都走同一个 `completion_gate`。它检查 Plan 要求、Verification 要求与已接受计划的进度，而不是多个分支各自“看起来完成”。",
        items: [
          "Plan Mode 的候选必须有 `Ready` 的评审；执行任务必须有 `PlanAcceptance` 绑定的 plan_id。",
          "`verification_required` 时必须存在最新且 satisfied 的验证记录。",
          "已接受计划中的所有条目必须有带成功 ToolResult 证据的 completed 进度。",
          "Worker stage 继承 plan / verification 要求；不能靠换一个角色把它们丢掉。",
        ],
        evidence: ["completion-gate", "plan-review", "plan-progress", "readme-plan"],
      },
      evidence: ["plan-review", "plan-review-limit", "plan-acceptance", "plan-progress", "completion-gate"],
    },
  },
  collaboration: {
    "header": {
      "index": "04",
      "kicker": "协作 / WORK SCOPE TREE",
      "title": "不是常驻 Agent，是一棵 WorkScope 树",
      "lede": "AgentV2 把身份、等待和上下文分开：AgentInstance 有 thread，WorkScope 管等待、预算与交付，TaskStage 只活在一个阶段。它是新 Session 默认且唯一可写 profile：TeamDriver 按 TeamPolicy 有界并发多个 TaskStage，Team、Channel、TeamMessage、DiscussionRound / Vote / TeamDecision、Blackboard 与 WorkspaceWriteLease 全写进同一份 v16 JSONL。AgentV1 与它的 gate 已被移除；Legacy 只读，旧 AgentV1 会话打开即 fail closed。"
    },
    "explorer": {
      "title": "五种拓扑：Team、完成契约、讨论、写租约与只读 legacy",
      "description": "选一种。图只画当前 AgentV2 的协作路径，或旧日志的只读视图；有效策略、预算与边界写在旁边。",
      "modeLabel": "协作方式",
      "resultLabel": "实际发生什么",
      "caveatLabel": "边界",
      "diagramAlt": "协作拓扑图",
      "modes": [
        {
          "id": "team",
          "label": "form_team · Team",
          "badge": "默认路径",
          "badgeTone": "commit",
          "summary": "新 Session 一律是 AgentV2。TeamDriver 在一个 Turn 里按 TeamPolicy 并发驱动多个 TaskStage；`form_team` 从宿主模板目录选择授权角色（`template_id` + 封闭参数），是当前唯一的 worker 派工入口。",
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
          "bullets": ["新 Session 一律 `agent_v2`，没有 gate；`/new`、`--new` 与初始 workspace 会话直接创建它，`/new --agent-v2` 只是同义入口。AgentV1、`agent_v1_*` 与 `agent_v2_collective_gate` 字段已删除，残留键被忽略；旧 AgentV1 会话 fail closed，不迁移。", "`TeamDriver` 从持久 DomainState 取可运行 stage，按 TeamPolicy 有界并发（默认 max_members 8、max_concurrent_agents 4、max_rounds 3）。`form_team` 是当前唯一派工入口；`spawn_agent` / `invite_agent` 等只保留解析与回放兼容。", "宿主模板目录内置 assistant / researcher / reviewer，并吸收 `agent.agents` 配置；默认 AgentV2 根 stage 可派工的模板包含这三者（仍受宿主配置与 TeamPolicy 约束）。`form_team` 成员用 `template_id` 选择模板（旧 `agent_id` 兼容），`params` 只能填模板 schema 声明的 bool / enum / 有界 string，最多 8 个、字符串值最多 64 字节。", "内置 `reviewer` 是只读代码审查模板：工具仅 Read、不能委派；`focus` ∈ correctness / concurrency / security / performance（默认 correctness），可选 `language` 是至多 24 字符的标识符。模板选择与参数不能增加工具或权限。", "每条控制变更仍写同一条 ControlRecord 序列：控制单写者与模型调用并发是两件事。Team / Channel / TeamMessage / DiscussionRound / Vote / TeamDecision / Blackboard / WorkspaceWriteLease 都走 reducer。", "写工具先取 team-scoped WorkspaceWriteLease；忙则 stage 进入持久 `Waiting(WorkspaceWriteLease)`，释放或崩溃重开后恢复 pending Approved 调用。"],
          "caveat": "仍是单进程：没有跨进程 / 网络 Agent、MCP/A2A 或常驻 daemon。Phase 6 固定门禁在 2026-12-30 通过（18/18、中位 +0.57%），但 p90 与同质量样本口径仍有差距。",
          "evidence": ["agent-v2-default", "agent-v1-removal", "collective-types", "team-driver", "write-lease", "collective-ops", "template-catalog", "template-authorization", "template-params", "builtin-reviewer", "agent-template-binding", "form-team-template"]
        },
        {
          "id": "completion",
          "label": "Worker 完成契约",
          "badge": "runtime 收尾",
          "badgeTone": "warn",
          "summary": "`form_team` 的每个成员都带 `completion`：`reply` / `read_result` / `write_result` 决定 worker 如何在同一 Turn 内结束；`finish_task` 与 `wait_for_team` 不再提供给模型。",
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
            "`completion: read_result` 在成功的 Read-only 批次后直接用真实 ToolResult 作为 worker 报告并结束；`write_result` 在成功的只写工具批次后结束；需要看工具结果再推理时用 `reply`。",
            "目标明确需要分析、查找、确认或投票时，运行时保守地降级为 `reply`；未满足 contract 的纯文本回复不算完成。",
            "成功最终写批次（含审批恢复后）直接从持久化结果完成，不再让模型写第二次；`finish_task`、`wait_for_team`、`ack_messages`、`spawn_agent`、`invite_agent` 仅保留解析 / 回放兼容，不出现在 AgentV2 模型工具面。",
            "`form_team` 仍是唯一派工入口；worker 不能另立团队，也看不到 `ask_user_question`。"
          ],
          "caveat": "`ControlPlaneTool` 枚举仍列 21 个工具，但模型可见面由 task view、TeamPolicy、任务标志与角色裁剪；枚举存在不等于模型可调用。",
          "evidence": [
            "form-team",
            "form-team-completion",
            "control-plane",
            "team-driver"
          ]
        },
        {
          "id": "discussion",
          "label": "讨论、投票与黑板",
          "badge": "按任务显式开启",
          "badgeTone": "warn",
          "summary": "普通任务不加载讨论 / 黑板 schema；只有任务明确要求时，`open_discussion` / `propose` / `critique` / `cast_vote` / `close_discussion` / `request_decision` 与 blackboard 工具才进入工具面。",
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
            "讨论轮次支持 leader / quorum / unanimous 与 deadline；`quorum` 在剩余票无法让任何 proposal 达标时关闭为 Rejected，`unanimous` 遇到 Reject 立即关闭；leader 的 `request_decision` 必须带 round-channel 的 evidence message。",
            "参与者只纳入仍可行动的成员；不可达 quorum 在建轮前拒绝，运行时以 NoQuorum 关闭一次且不自动重开，也不会代投票；省略 participants 时默认纳入当前可行动成员。",
            "`blackboard_put/get/list` 带 `expected_version` CAS、大小 / 条数上限；消息、投票、讨论与黑板内容都以不可信边界材料注入上下文，跨 Team 引用会被拒绝。",
            "`open_discussion` / `propose` / `cast_vote` 可在同一条模型响应里链式执行：运行时从调用者所在团队解析唯一开放 round / proposal，仍由 reducer 做权威校验。"
          ],
          "caveat": "不是通用消息总线或 RPC：没有跨进程、跨 Team 通信；默认 inbox 窗口 12 条 / 16 KiB，每轮消息 16 条，超限裁剪。",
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
          "badge": "写者串行",
          "badgeTone": "warn",
          "summary": "并发 stage 可以同时调用模型，但写工具必须先拿团队级 workspace 写租约；租约忙时停在持久化的 `Waiting(WorkspaceWriteLease)`。",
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
            "写工具在 `claim_tool` / admission 之前获取租约；租约忙时工具不执行、也不消耗工具调用预算，stage 进入持久化 `Waiting(WorkspaceWriteLease)`；超过 30s 会以 Conflict 失败该 stage。",
            "租约释放按等待顺序 FIFO 唤醒；取消与关闭路径会释放；崩溃重开后新驱动释放 stale lease，并按 pending Approved 快照恢复执行，不重新调用模型。",
            "Bash 仍在每次有效调用前人工审批，并在 writer-capable stage 走 cgroup v2 进程域与 QuiescenceConfirmed；缺 cgroup v2 时 fail closed。",
            "写租约只约束工作区写：读、网络、跨 Agent 凭据或 OS 权限域不在保证内。"
          ],
          "caveat": "租约是单进程控制面状态；不是跨主机锁，也不让 Write 变成原子文件系统事务。",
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
          "badge": "只读历史",
          "badgeTone": "neutral",
          "summary": "旧的 fork_tasks、delegate_task 与并行 Branch 仍能从 legacy 日志读出，但当前没有任何新的执行路径。",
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
            "`TaskKind::Branch`、Handoff / Workflow 等旧事件值只保留 Legacy 只读解码或控制记录类型兼容；当前可写 profile 只有 AgentV2。",
            "legacy Session 打开不拿 writer lease、不修投影、不写 normalization，所有 mutate 返回 NotSupported。",
            "旧 AgentV1 会话（control-record profile）不是 Legacy：新 build 打开时 fail closed，不迁移、不 resume；回滚要恢复旧二进制与旧数据。"
          ],
          "caveat": "只用于读懂旧日志，不代表当前可执行能力；回滚旧二进制需要升级前备份，旧二进制也读不了新 schema / format。",
          "evidence": [
            "profile-decision",
            "legacy-cutover",
            "agent-v1-removal"
          ]
        }
      ]
    },
    "formula": {
      "title": "有效 policy 只做交集",
      "expression": "Root = instancePolicy ∩ TurnGate · Worker = target ∩ predecessor ∩ TurnGate ∩ TeamPolicy",
      "cases": [
        {
          "kind": "Root",
          "rule": "lead 的 InstancePolicy ∩ 新 TurnGate；首次 Turn 冻结定义快照。"
        },
        {
          "kind": "Worker",
          "rule": "`form_team` 选择经父 `spawn_targets` 授权的宿主模板并校验参数；模板上界 ∩ 父 TaskPolicy ∩ TurnGate，预算与限制取最小值。"
        },
        {
          "kind": "TeamPolicy",
          "rule": "限制成员 / 并发 / 轮次 / 消息 / 写租约 / 讨论与黑板工具；不放大策略。"
        },
        {
          "kind": "Template",
          "rule": "宿主模板拥有 instructions / 工具上界 / 目标 / 预算默认 / model_binding / 参数 schema；模型只选 template id 与声明内的 bool / string 参数，不能改策略。"
        },
        {
          "kind": "Model binding",
          "rule": "父级已冻结的 model_binding 优先于模板绑定，模板不能覆盖父级；没有绑定时仍用全局 transport。"
        }
      ],
      "caveat": "模板选择与参数不会授予额外能力；TurnGate 与 TeamPolicy 也都不是 per-call 授权；审批仍由 ToolCatalog 与持久决定状态机判定。AgentV1 的 `transfer_to_agent` / `run_workflow` / `fork_tasks` / `delegate_task` 执行路径与 `agent_v1_*` gate 已删除；`spawn_agent` 等只保留解析 / 回放兼容。",
      "evidence": ["effective-policy", "agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "control-plane", "collective-types", "model-binding", "turn-gate"]
    },
    "limits": {
      "title": "上限属于整个 Turn，或一次 stage",
      "stats": [
        {
          "value": "8",
          "label": "Turn 内 AgentInstance 上限",
          "note": "TurnLimits.max_agents"
        },
        {
          "value": "3",
          "label": "spawn 深度",
          "note": "max_spawn_depth"
        },
        {
          "value": "4",
          "label": "Team 并发 stage",
          "note": "TeamPolicy.max_concurrent_agents"
        },
        {
          "value": "8 / 16",
          "label": "Team 成员 / 单轮消息",
          "note": "TeamPolicy.max_members / max_messages_per_round"
        },
        {
          "value": "48",
          "label": "默认 max_steps / stage",
          "note": "来自 AgentConfig"
        },
        {
          "value": "always",
          "label": "budget gate（内部）",
          "note": "AgentV2 固定预留 / 结算"
        },
        {
          "value": "4",
          "label": "max_inflight_per_model",
          "note": "同 provider/model 的并发请求上限"
        },
        {
          "value": "≤8 / ≤64B",
          "label": "模板参数 / 字符串值",
          "note": "封闭 schema；bool / enum / 有界 string"
        }
      ],
      "note": "这些上限随 TurnLimits / TeamPolicy 冻结在 Turn；预算、步数与 deadline 走 WorkScope 的 BudgetLedger / TaskPolicy。TurnLimits 仍保留 max_handoffs = 4，但当前 AgentV2 没有 handoff 新执行路径。",
      "evidence": ["turn-limits", "collective-types", "config-defaults", "budget-ledger", "collective-ops", "collective-record", "template-params"]
    },
    "stateMachine": {
      "title": "TaskStage 状态机：Waiting 不是结束",
      "body": "`TaskStageStatus` 有 8 个值；Waiting 带 `wait_reason`（Children / Approval / Answer / ToolReconcile / WorkspaceQuarantine / Message / DiscussionRound / WorkspaceWriteLease）。当前 AgentV2 由 TeamDriver 在 TeamPolicy 约束下并发驱动；HandedOff 与 9 值 AgentTaskStatus 只属于 legacy / 旧 AgentV1 的读取兼容。",
      "note": "完整转换表在 `agent-state::execution::state` 的 TASK_STAGE；Queued 只能向 Running / Cancelled，终态之后不可变。",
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
      "kicker": "状态与恢复 / TRUTH & RECOVERY",
      "title": "什么算事实，崩了以后留下什么",
      "lede": "这里最容易把“有数据库”误认为“数据库保存状态”。在这个 runtime 里，JSONL 里的控制记录才是权威；SQLite 可以落后、可以重建，也不能和 JSONL 共享一个事务。"
    },
    "persistence": {
      "title": "写入与打开：三条协议",
      "description": "同一个 Session 有三条关键路径：写入租约 gate、AgentV2 的 ControlRecord 归约，以及先看 execution_profile 的打开流程。打开不是 resume。",
      "tabLabel": "选择流程",
      "panels": [
        {
          "id": "write",
          "label": "写入",
          "title": "SessionWriter · writer gate",
          "body": "默认的控制写入先 replay 当前日志并 validate，再把整条 ControlRecord 追加；可见事件（AssistantMessage / ToolResult 等）仍写入同一个事件流。",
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
            "writer gate 在同一个持有期内完成续约、JSONL 追加和投影写入；旧 writer 的下一次提交会被 epoch 拒绝。",
            "JSONL 已追加成功后 SQLite 投影失败，commit 返回 `projection_error` 并标 stale；`commit_control` 还会在写入前 replay 日志并 validate 整条记录。",
            "多条 JSONL 记录不是数据库事务；撕裂尾会在后续写入前截断或恢复。SQLite 丢失时，元数据可从 JSONL header 回补一部分。"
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
          "label": "控制记录",
          "title": "ControlRecord：控制状态的事务单位",
          "body": "当前控制路径不写多条 lifecycle 事件，而是提交一条带 `changes` 数组的 `ControlRecord`；reducer 先全量校验，再原子应用。",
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
                "label": "ControlJournal · command_key 幂等",
                "tone": "warn"
              },
              {
                "id": "record",
                "label": "一条 ControlRecord → JSONL",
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
            "`ControlRecord` 有 transition_id、command_key、cause、turn_id、source_stage_id、context_thread_id、changes。`TurnRootStarted` / `SpawnCommitted` / `TaskResultDelivered` 以及 AgentV2 的 `CreateTeam` / `PostTeamMessage` / `CastTeamVote` / `AcquireWorkspaceWriteLease` 等都是 changes 的变体；旧 Handoff / Workflow changes 只在历史记录与解码兼容中保留。",
            "`commit_control` 在 writer gate 内重读最新日志、replay 并 `validate_state`，然后只 append 这一条记录；`control_command` 是 (command_key → transition) 的可重建幂等索引。",
            "同 key 同 digest 的重试返回旧结果（Duplicate）；同 key 不同 payload 是 Conflict。reducer 不会把半条 changes 应用出去。"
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
          "label": "打开 / profile",
          "title": "SessionOpener · decide_profile",
          "body": "打开先决定 Session 的 execution profile（legacy / agent_v2），再在两条路径之间二选一；可写路径才需要 lease。",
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
                "label": "legacy（只读）",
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
            "`decide_profile` 先比较 JSONL header 与 SQLite 的 execution_profile（现在只有 legacy / agent_v2）：不匹配、单边声称或混写一律 fail closed；旧 agent_v1 值无法解析，旧 AgentV1 会话不会被打开。",
            "legacy 走 `open_legacy_read_only`：不拿 lease、不修 projection、不写 normalization，只恢复只读内存索引；所有 mutate 入口在写前返回 NotSupported。",
            "`agent_v2` 走 control opener：从 JSONL 重放控制记录、validate state 再构建 DomainState。打开只归一化，不自动 resume 或调用模型。"
          ],
          "evidence": [
            "profile-decision",
            "legacy-cutover",
            "control-reducer",
            "session-opener"
          ]
        }
      ],
      "note": "ControlRecord 让多个对象的转换要么全有要么全无；跨 JSONL 与 SQLite 的写入仍不是事务，legacy 只读和外部副作用也都还有边界。下面列出主要几条。"
    },
    "dual": {
      "title": "两套存储，两个职责",
      "description": "用一个问题来区分它们：这份数据丢了，业务还能不能从事件里重建？",
      "columns": {
        "jsonl": {
          "title": "JSONL 事件日志",
          "tag": "权威",
          "body": "`sessions/<workspace>/<session>/events.jsonl` 保存完整事件序列与 ControlRecord（format v16）。序号是唯一排序依据。"
        },
        "sqlite": {
          "title": "SQLite",
          "tag": "索引与租约",
          "body": "`sessions.db`（schema v5）保存 session 元数据、writer 租约、dedupe、execution_profile、workspace 绑定与 control_command 幂等索引。"
        }
      },
      "rows": [
        {
          "label": "拥有什么",
          "jsonl": "Turn / WorkScope / TaskStage / Team / Message / Tool / Plan ... 的事件与 ControlRecord",
          "sqlite": "session 元数据、writer lease / epoch、dedupe、execution_profile、control_command"
        },
        {
          "label": "权威性",
          "jsonl": "状态权威；丢失则历史不在",
          "sqlite": "可重建的索引；control_command 可由日志重建；不是状态权威"
        },
        {
          "label": "丢失之后",
          "jsonl": "无法恢复历史事件本身",
          "sqlite": "从日志重建 dedupe / progress 与 control_command；archived / deleting 等元数据可能丢失"
        },
        {
          "label": "一致性",
          "jsonl": "先 append + fsync，再让投影追赶",
          "sqlite": "可以落后或重建；与 JSONL 没有原子事务"
        },
        {
          "label": "谁负责",
          "jsonl": "agent-storage::JsonlEventStore",
          "sqlite": "agent-storage::SqliteSessionManager / Projection"
        }
      ],
      "note": "SQLite schema v5 里没有 Turn / TaskStage / WorkScope / Team 的状态表；execution_profile 是 Session 元数据，control_command 是幂等查询缓存。不要把 last_seq 误解为独立的执行状态副本。",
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
      "title": "一条事件的骨架",
      "body": "事件不是“聊天消息”。它把关联 ID、可见性、发生时间与一个或多个有类型的 ContentItem 绑在一起；AgentV2 由 context_thread_id 决定这条记录可被哪个 thread 的 Viewer 看到，ControlRecord 则是整个控制状态的原子载荷（JSONL format v16）。",
      "fields": [
        {
          "name": "event_id · sequence",
          "description": "事件自己的 ID 与 Session 内连续序号；sequence 是唯一排序依据。"
        },
        {
          "name": "turn_id · execution_id · task_id · parent_task_id · agent_id",
          "description": "legacy 事件把记录挂回 Turn、尝试、Task 树与 Agent；AgentV2 的 ControlRecord 用 source_stage_id / source_instance_id 与 context_thread_id。"
        },
        {
          "name": "kind · content[]",
          "description": "事件类型与有类型的内容项；空事件禁止写入。"
        },
        {
          "name": "occurred_at · visibility",
          "description": "墙钟用于展示、不用于排序；AgentV2 把 Shared 限定在同 thread，Task(t) 限定在当前 Task，Audit / UserOnly 永不进模型。"
        },
        {
          "name": "context_thread_id · visibility",
          "description": "AgentV2 模型可见内容的 lane 与访问级别；缺失或无法分类的内容 fail closed。"
        },
        {
          "name": "correlation_id · causation_id",
          "description": "预留的追踪字段；当前生产构造中大多为 None，定位主要靠上述 ID 与 sequence。"
        },
        {
          "name": "dedupe_key（来自 EventDraft）",
          "description": "同一 Session 内唯一；恢复时重复提交命中它，不产生新行。"
        }
      ],
      "note": "完整审计靠事件流；日志级别不等于操作审计。`/trace`、`/failures`、`/recovery`、`/team`、`/messages`、`/cost` 是基于当前事件 / 内存报告的诊断入口。AgentV2 的 Turn 不再另写 TurnLifecycle。",
      "evidence": [
        "event-envelope",
        "event-kinds",
        "control-record"
      ]
    },
    "vocabulary": {
      "title": "23 种事件，仍在同一本账",
      "body": "枚举仍是 23 种事件；`ControlRecord` 是 AgentV2 的控制信封，其 changes 可以是 TurnRootStarted、SpawnCommitted … TaskResultDelivered，也可以是 CreateTeam、PostTeamMessage、CastTeamVote、AcquireWorkspaceWriteLease 等。AgentV2 没有新增 EventKind。",
      "note": "Source: `EventKind` enum at baseline c30a49a. ContentItem 的变体比事件类型更多；旧 TurnLifecycle / TaskLifecycle 仍可读，但新 AgentV2 Turn 不写它们。",
      "evidence": [
        "event-kinds"
      ]
    },
    "limits": {
      "title": "已知的恢复边界",
      "items": [
        {
          "title": "两条存储仍然没有事务",
          "body": "ControlRecord 的 changes 原子归约，但 JSONL append 与 SQLite 投影仍是先后两步；投影失败可以留 stale。外部工具副作用更不在这个边界里。"
        },
        {
          "title": "legacy 只读，AgentV1 已移除",
          "body": "legacy Session 不能继续：不拿 writer lease、不 normalize。旧 AgentV1 会话在新 build 打开 fail closed，不迁移、不 resume；`execution_profile` 只接受 legacy / agent_v2，回退要靠旧二进制与升级前备份。"
        },
        {
          "title": "价值门禁通过，但口径有限",
          "body": "2026-12-30 固定门禁：18/18 成功、15/15 结构通过，中位 3,457.0ms vs 测量用 AgentV1 baseline 3,437.5ms（+0.57%），无 waiver；p90 为 8,570ms vs 4,813ms，baseline 多数运行因结构失败提前结束，冻结基线重算也指出这不是同质量人群。"
        },
        {
          "title": "AgentV2 并发靠写租约串行化",
          "body": "TeamDriver 允许多个 TaskStage 并发，但写工具要先拿 WorkspaceWriteLease；租约忙时持久化 Waiting(WorkspaceWriteLease)，写者边界仍只有一个。读/网络和跨进程隔离不在保证内。"
        },
        {
          "title": "写能力的 Bash 有平台前提",
          "body": "writer-capable stage 的 Bash 依赖 cgroup v2 进程域，缺后端时 fail closed；OS 写沙箱也只限制写，读 / 网络与全量资源仍无隔离。"
        },
        {
          "title": "OutcomeUnknown / quarantine 仍需人",
          "body": "取消、过期或清理未知都可能留下 OutcomeUnknown 或持久 quarantine；没有自动重试，也没有自动清除。"
        }
      ],
      "evidence": ["control-reducer", "profile-decision", "process-domain", "workspace-quarantine", "collective-record", "frozen-reanalysis", "collective-types", "write-lease"]
    }
  },
  boundaries: {
    "header": {
      "index": "06",
      "kicker": "工具与边界 / PERMISSION ≠ ISOLATION",
      "title": "允许做，不等于被隔离",
      "lede": "profile（只有 legacy / agent_v2）、冻结 policy、审批决定这一次，执行层才限制能碰什么。这是几套机制；把它们说成同一个安全保证，是这一章要避免的误读。"
    },
    "gates": {
      "title": "五层边界，各管一件事",
      "description": "从 workspace 信任、Session profile、冻结 policy、调用审批到执行隔离，各管一件事。",
      "items": [
        {
          "number": "01",
          "title": "Workspace Trust",
          "body": "启动时按 canonical workspace 精确匹配信任记录；未信任则不打开会话。交互式会询问，非交互需要显式标志。",
          "limit": "不是 per-call 授权，不阻止工作区代码读外部文件或访问网络；AppHome 在 workspace 内时信任只对本进程有效。",
          "evidence": [
            "trust-store"
          ]
        },
        {
          "number": "02",
          "title": "Session profile：AgentV2 默认且唯一可写",
          "body": "`execution_profile` 现在只有 legacy / agent_v2。`/new`、`--new` 与初始 workspace 会话直接创建 agent_v2，没有 gate；`/new --agent-v1` 已不存在。旧 AgentV1 会话打开 fail closed；配置里残留的 `agent_v2_collective_gate` / `agent_v1_*` 键会被忽略。legacy 只读。",
          "limit": "profile 不是 per-call 授权；它不决定单次调用是否允许。",
          "evidence": ["session-profile", "agent-v2-default", "agent-v1-removal", "profile-decision"]
        },
        {
          "number": "03",
          "title": "Agent 模板、能力与冻结 policy",
          "body": "`AgentDefinition` 的 instructions / tools / 协作上界 / 预算默认值 / model_binding / 参数 schema 都属于宿主模板；内置 assistant / researcher / reviewer 与 `agent.agents.<role>` 都从同一目录编译。AgentV2 中模型只能选择经冻结 `spawn_targets` 授权的 `template_id` 并填写封闭参数；参数只作为数据块渲染进宿主指令，不能影响策略。模板上界先冻结为 InstancePolicy，再由 `effective_policy` 与父 TaskPolicy、TurnGate 求交；TaskStage 保存完整 TaskPolicy，resume 不会重算。子实例还冻结模板 id / 版本 / 有效参数 / 渲染后的指令，恢复时不再查询目录。",
          "limit": "不是独立 OS 权限域；模板参数是模型提供的不可信数据，校验只限制形状，不是权限；不能指定工具、目标、预算或模型。没有 per-agent 文件 / 网络 / 凭据空间；旧 `AgentDefinition.model` 仍未消费；模板目录只来自宿主代码与配置，不从 workspace 文件发现；修改应升版本且不影响已冻结子实例。",
          "evidence": ["effective-policy", "turn-gate", "agent-registry", "template-catalog", "template-resolution", "template-authorization", "agent-template-binding", "template-adr"]
        },
        {
          "number": "04",
          "title": "调用审批",
          "body": "`ToolCatalog::decide_call`、审批策略和持久工具状态机。生产默认 `Approval::confined()`；Bash 每条有效调用都 Ask，不能靠 AST 推断自动放行。`ask_all_approvals` 可把所有副作用工具都改为询问。 AgentV2 的多个 pending batch 进入统一审批队列。",
          "limit": "不自动授予额外权限，不等于沙箱；目前没有审批过期时间。",
          "evidence": ["approval-confined", "bash-confirm", "agent-v2-wait"]
        },
        {
          "number": "05",
          "title": "执行隔离",
          "body": "Read / Write 的路径围栏，Bash 的工作目录边界、环境白名单、超时、输出上限、进程组清理，以及可用时的 Seatbelt / Landlock 写限制。writer-capable stage 的 Bash 还经 cgroup v2 进程域与 QuiescenceConfirmed。AgentV2 的写工具先拿 WorkspaceWriteLease；租约忙则 Wait。",
          "limit": "OS 沙箱只限制写且依赖平台后端；读与网络没有隔离。writer-capable Bash 缺 cgroup v2 时 fail closed。",
          "evidence": [
            "sandbox",
            "command-exec",
            "process-domain"
          ]
        }
      ]
    },
    "tools": {
      "title": "普通工具只有四个",
      "description": "它们进入 ToolCatalog，拥有审批判定与 ToolExecution 生命周期。具体可见性还要过 TaskPolicy；默认 assistant 含 Write / Bash，写工具在 AgentV2 中还要先拿 workspace write lease。",
      "constraintsLabel": "关键约束",
      "items": [
        {
          "name": "Read",
          "tag": "Pure · 自动",
          "body": "读取工作区与 scratch 中的文件，返回有界内容；路径围栏阻止通过路径穿越或 symlink 逃逸。",
          "constraints": [
            "FD 路径围栏",
            "最多 64 KiB 结果",
            "不执行 shell"
          ],
          "evidence": [
            "tool-catalog",
            "read-limit",
            "sandbox"
          ]
        },
        {
          "name": "Write",
          "tag": "NonIdempotent · 工作区内自动",
          "body": "在工作区可写根内自动；根外直接拒绝。AgentV2 写工具先获取 WorkspaceWriteLease；`ask_all_approvals` 打开时才改为逐次询问。",
          "constraints": ["Confined 下 workspace 内 auto", "工作区外 deny", "截断写，不是原子替换", "AgentV2 需 WorkspaceWriteLease"],
          "evidence": ["approval-confined", "sandbox", "tool-catalog", "write-lease"]
        },
        {
          "name": "Bash",
          "tag": "NonIdempotent · 必人工审批",
          "body": "默认 assistant 的工具集包含 Bash；只有 writer-capable stage 才保留它。不管命令名、参数或上下文，每条有效 Bash 调用都进入 Ask；写租约之外，还需要 cgroup v2 进程域才执行。",
          "constraints": ["cwd checkpoint", "env_clear + allowlist", "独立进程组 / 超时 / 输出上限", "平台写沙箱可用才生效", "writer-capable 需 cgroup v2 进程域", "AgentV2 写操作受 WorkspaceWriteLease 串行"],
          "evidence": ["bash-confirm", "command-exec", "sandbox", "write-lease"]
        },
        {
          "name": "web_search",
          "tag": "Idempotent · 自动",
          "body": "直接用配置的官方 DeepSeek 搜索凭据访问搜索端点；不走 OS 沙箱。结果使用独立上限与错误处理。",
          "constraints": [
            "只认显式配置的 DeepSeek credential",
            "响应体 8 MiB 硬上限",
            "不回退到 OPENAI_API_KEY"
          ],
          "evidence": [
            "tool-catalog"
          ]
        }
      ]
    },
    "control": {
      "title": "控制面不是普通工具",
      "body": "模型同样能看见这些工具，但它们要么直接提交领域事件，要么让 StepExecutor 返回一个 TaskOutcome。它们不创建 ToolInvoker / ToolExecution 记录。AgentV1 的 `transfer_to_agent` / `run_workflow` / `fork_tasks` / `delegate_task` 执行路径已删除；AgentV2 的 `form_team` 是唯一派工入口，`spawn_agent` / `invite_agent` / `wait_for_team` / `ack_messages` / `finish_task` 保留解析与回放兼容但不出现在模型工具面。`ControlPlaneTool` 枚举有 21 项，不等于 21 项都对模型可见。`form_team` 的成员以 `template_id`（旧 `agent_id` 为兼容别名）选择宿主模板，并可携带模板声明的 `params`；工具 schema 只列出父 policy 授权模板及其参数 schema。",
      "groups": [
        {
          "label": "AgentV2 派工",
          "names": [
            "form_team"
          ]
        },
        {
          "label": "AgentV2 协作（按任务 / 权限出现）",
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
          "label": "回放 / 兼容保留",
          "names": [
            "finish_task",
            "wait_for_team",
            "ack_messages",
            "spawn_agent",
            "invite_agent"
          ]
        },
        {
          "label": "计划与验证",
          "names": [
            "todo_write",
            "update_plan_progress",
            "record_verification",
            "final_answer"
          ]
        },
        {
          "label": "提问",
          "names": [
            "ask_user_question"
          ]
        }
      ],
      "note": "控制面是否可见由 AgentV2、Task 类型、模式、工具集、TeamPolicy 与能力共同决定。讨论 / 黑板 schema 只在任务要求时开启，worker 工具面按角色裁剪；`form_team` 是当前唯一派工入口，可用模板与参数 schema 按冻结 `spawn_targets` 生成。",
      "evidence": ["control-plane", "effective-policy", "collective-types", "agent-v1-removal", "form-team", "form-team-template", "template-catalog", "template-authorization"]
    },
    "approval": {
      "title": "审批状态机由事件推动",
      "description": "这是 `agent-state` 的合法 Tool 转换表。图中合并了返回路径；完整状态与边都在同一张表里。",
      "notes": [
        "AwaitingApproval 是持久状态。整批决定会覆盖同批所有调用；拒绝会把同批写为 Rejected。AgentV2 另由一条 ControlRecord 把 TaskStage 置为 Waiting(Approval)。",
        "Approved 之后要由 claim 转成 Running，才能进入 Succeeded / Failed；取消走 Cancelled 或 Superseded。",
        "OutcomeUnknown 不是终态；它只能由人工 reconcile 到 Succeeded 或 Failed，不会被 resume 自动再执行。",
        "`modified_arguments` 仍在生产 API 中可用，当前入口没有禁用它的检查；批准绑定的是决定后的参数快照。",
        "AgentV2 可以让多个 TaskStage 同时等待审批；TUI 的统一审批队列支持当前 batch / 全部 batch。`ask_user_question` 仍是持久暂停。"
      ],
      "boundary": "审批是控制流约束。命令运行到一半发生取消或进程清理失败时，状态会比“成功 / 失败”多出一个必须由人处理的分支；writer-capable Bash 的清理未知也会进入 OutcomeUnknown / quarantine。",
      "evidence": ["tool-status", "tool-transitions", "control-plane", "agent-v2-wait", "collective-types"]
    },
    "nonGuarantees": {
      "title": "当前代码不声称的保证",
      "body": "这些不是待办清单，而是今天读代码时必须保留下来的边界。",
      "items": [
        "新 AgentV2 会话的默认 assistant 含 Write / Bash；它们受 TaskPolicy、逐次审批与写租约约束，不是默认只读会话。",
        "Bash 的读、网络与全量资源隔离并不存在；OS 写沙箱也只在后端可用时生效。",
        "writer-capable stage 的 Bash 只在有 cgroup v2 进程域时可用；缺后端就 fail closed，不会退回普通 shell。",
        "审批没有过期时间，也没有动态提权流程；Escalation 目前只是 DTO 预留。",
        "没有跨 Agent 独立权限域；可选 per-role model binding 不等于 per-agent 凭据或 OS 隔离；AgentV2 是唯一可写 profile。",
        "外部副作用没有 exactly-once 或自动补偿；reconcile 是人工语义，也没有 Task 级自动重试。",
        "Workspace Trust 是启动门，撤销通常只影响之后启动的会话，不立即终止正在运行的工具。",
        "Phase 6 固定门禁在 2026-12-30 通过，但 p90 与同质量样本口径仍有差距；它不证明尾部延迟或相对固定 B0 的价值。"
      ]
    },
    "policy": {
      "title": "生产装配的一个事实",
      "body": "`App::build_runner` 只装一个全局 `SandboxMode::WorkspaceWrite` 与 ToolCatalog：默认 `Approval::confined()`，`ask_all_approvals` 打开才用 `Approval::ask_all()`。AgentV1 的 gate 已删除，AgentV2 是唯一可写 profile；可选 model_bindings 也不提供 per-agent 的 OS 沙箱、网络 ACL 或权限域。",
      "evidence": ["approval-confined", "sandbox", "trust-store", "agent-v1-removal", "agent-v2-default", "model-binding"]
    }
  },
  models: {
    header: {
      index: "07",
      kicker: "上下文与模型 / WHAT THE MODEL SEES",
      title: "模型看到的，是 Builder 选出来的一小段",
      lede: "事件流可以无限增长；一次请求只能有有限上下文。ContextBuilder 在可见性、token 预算、摘要和裁剪之间做决定，LlmTransport 只负责把这一小段送出去。",
    },
    context: {
      title: "从事件到请求",
      description: "先由可见性和目标筛选，再估算 token，最后才轮到 LLM。摘要不是简单把旧消息删掉。",
      flow: {
        direction: "TB",
        nodes: [
          { id: "events", label: "事件流 · thread / Task 可见性", tone: "neutral" },
          { id: "select", label: "ContextBuilder::build", tone: "model" },
          { id: "budget", label: "token 估算 · 输入预算", tone: "warn" },
          { id: "summary", label: "高水位 → SummaryService", tone: "warn" },
          { id: "trim", label: "硬超限 → trim oldest（context_trim_oldest）", tone: "warn" },
          { id: "request", label: "ChatRequest → LlmTransport", tone: "model" },
          { id: "usage", label: "LlmReply · usage · 下一次 think", tone: "commit" },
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
        "输入包含当前 thread 可见的事件、摘要 checkpoint、WorkContract 的目标 / 约束与失败锚点。`Shared` 只指同 thread，`Task(t)` 只指当前 Task，`Audit` / `UserOnly` 永不进入模型。",
        "上下文用 cl100k_base 估算并加安全余量；硬输入预算由 `context_window - reserved_output - safety_margin` 推得。工具结果也会按 token 截断。",
        "高水位触发摘要：成功写入带 `covered_seq` 的 Summary 事件与 system checkpoint。摘要按 Thread / Task scope 生成，不能拿 Task(t) 私有内容洗成 Thread 摘要；摘要固定 `max_tokens=2048`，非流式、无工具。",
        "`agent.max_prompt_tokens` 可再压低输入预算；`agent.context_trim_oldest` 显式选择超硬限时直接裁剪旧上下文还是返回 OverBudget 走摘要。`SummaryService` 共享 64 条进程内 SummaryCache，按 context window / safety margin / 摘要源内容哈希命中时跳过模型与 usage，但仍写 Summary 事件。",
        "工具成功且结果超过 16 KiB 时，ArtifactStore 会内容寻址落盘到 `.agent-artifacts/<session>/<sha256>.txt`；ToolResult 只留 `[artifact]` 头加最多 4 KiB preview。落盘失败会 warning 并保留 inline 内容。",
      ],
      evidence: ["context-builder", "context-budget", "summary-service", "context-visibility-v1", "context-materialized", "summary-cache", "artifact-store"],
    },
    budget: {
      title: "默认值只说明起点",
      items: [
        { value: "65,536", label: "summary_threshold_tokens", note: "高水位，不等同于硬输入预算" },
        { value: "500,000", label: "max_tokens_per_turn", note: "root scope 的 token cap；AgentV2 始终预留 / 结算" },
        { value: "48", label: "max_steps", note: "AgentConfig 的 max_steps；进 TaskPolicy 后是每个 stage 的步数 guard" },
        { value: "40 / 3", label: "工具调用 / 重复调用", note: "stage 上限在 TaskPolicy / BudgetLedger" },
        {
          "value": "always",
          "label": "budget gate（内部）",
          "note": "TeamDriver 固定 true；没有配置开关"
        },
        { value: "opt-in", label: "max_cost_micros_per_turn", note: "按 ModelCard 的价格在 BudgetLedger 预留 / 结算 cost" },
        { value: "4", label: "max_inflight_per_model", note: "同 provider/model 并发请求的排队上限" },
        { value: "12 / 16 KiB", label: "inbox 窗口", note: "单次注入未 ack AgentV2 团队消息的默认上限" },
      ],
      evidence: ["config-defaults", "budget-ledger", "model-card", "cost-usage"],
    },
    providers: {
      title: "两个适配器，一个中立端口",
      description: "Agent runtime 只认识 ChatRequest / ChatBlock / LlmReply / LlmTransport；HTTP、SSE 与重试细节留在 agent-llm。可选 `model_bindings` / `model_cards` 与 `agent.agents.<role>.model_binding` 让 per-role 路由与价格进入同一套策略。",
      cards: [
        {
          name: "OpenAI-compatible",
          tag: "Chat Completions",
          body: "调用 `/chat/completions`；文本与 function tool calling；流式与非流式都经同一中立类型。支持 cache 的 AgentV2 绑定会带 `prompt_cache_key`（被 provider 400 拒绝时去掉并重试一次）。",
        },
        {
          name: "Anthropic",
          tag: "Messages API",
          body: "调用 Messages API；同样的端口与工具契约。流式 reasoning delta 可以展示，但 Anthropic 不把它持久化回后续请求。cache-capable 绑定可带 `cache_control: ephemeral`。",
        },
      ],
      port: "App 持有 `LlmTransportHandle`；`/protocol`、`/setting` 或 `/config reload` 可以在运行中替换 / 重载 adapter 与模型配置，而不改 Session 的消息格式。未绑定角色用全局 active provider/model；`ModelRouter` 负责 model_bindings 的路由与 fallback。",
      unsupported:
        "未覆盖：图片 / PDF、额外采样参数、Responses API、完整 reasoning 回放。旧 `AgentDefinition.model` 仍只被展示、不被执行路径读取；per-role 路由走 `model_binding`，且只在配置了 binding 时生效。",
      evidence: ["llm-port", "llm-handle", "model-binding", "model-router", "prompt-cache"],
    },
    retry: {
      title: "重试属于请求，不属于 Task",
      description:
        "两个适配器共享一个运行器：最多 3 次重试，即最多 4 次尝试；指数退避 + jitter，Retry-After 最多等 60 秒，且所有尝试共享一个总 deadline。",
      retryTitle: "会重试",
      noRetryTitle: "不会重试",
      retryItems: [
        "连接建立阶段失败：请求尚未发出，重试不会产生第二次已处理请求。",
        "429 与 5xx 上游错误中可归为瞬时的分类（504 / 408 是 timeout，不走这条）。",
      ],
      noRetryItems: [
        "请求一旦收到 2xx：响应体或流读取失败不再重试；对端可能已处理并计费。",
        "鉴权失败、普通 4xx、timeout、3xx（不跟随重定向）以及大多数发出后的网络错误。",
        "没有 Task 级自动重试引擎；运行路径不会因一次模型失败自动重跑整个 Task。",
      ],
      note: "所以“有重试”不等于 at-least-once 或 exactly-once；它是一段明确的请求预算。共享重试层还累计 RateLimitMetrics（尝试 / 429 / retry-after / backoff / 终态失败），success 或带非零指标的失败 Usage 会持久化快照，`/metrics` 输出 live + persisted。",
      evidence: ["llm-retry", "llm-retryable", "llm-stream", "rate-limit-metrics"],
    },
    usage: {
      title: "用量与预算账本不是一个数",
      items: [
        {
          title: "Turn / Session usage",
          body: "汇总 Usage 事件：主调用、worker stage 与摘要。新事件可带 model / provider / cost_micros / currency 和 rate_limit_metrics；普通失败请求没有成功 reply，但非零指标会写一条 unreported Usage。",
        },
        {
          title: "Context usage",
          body: "只取最后一次 Main 调用的 reported prompt + completion，对应当前上下文占用，不是整个会话消耗。没有 usage 时标成 Unknown，不伪造 0。",
        },
        {
          title: "Budget ledger · cost",
          body: "AgentV2 在调用前先写 ReserveUsage 预留（一条 ControlRecord），返回后写 SettleUsage；未报告 usage 时按整笔预留计入 spent，超报会记 overspent 并终止 scope。`max_cost_micros_per_turn` 把 cost 变成 BudgetCap 的一等维度，按 ModelCard 单价预占 / 结算；未配价就是 unknown，不伪造 0。",
        },
        {
          title: "限流与排队指标",
          body: "`RateLimitMetrics` 记录请求 / 尝试 / 重试 / 429 / 终态失败与 retry-after / backoff 耗时；`ConcurrencyLimitedTransport` 追加排队请求、排队时长与 in-flight 峰值。ModelRouter 按 provider/model 去重聚合，`/metrics` 同时显示 live 与持久化快照。",
        },
        {
          title: "已知缺口",
          body: "摘要分块如果在后续 chunk 失败，前面成功 chunk 的 usage 可能不返回；model / provider / cost 字段是可选且依赖配置的 ModelCard，缺价时 cost unknown。usage 仍不含 request id 或货币汇总。",
        },
      ],
      evidence: ["usage-view", "usage-source", "budget-ledger", "rate-limit-metrics"],
    },
  },
  evidence: {
    header: {
      index: "08",
      kicker: "证据与边界 / PROOF, NOT PROMISES",
      title: "哪些被验证，哪些只是存在",
      lede: "这个仓库有不少真实的工程验证，也有不少“字段在那里”的预留。把两者分开，才能判断哪些结论值得相信。",
    },
    legend: {
      title: "读状态标签",
      body: "下面和页面其他地方使用同一套标记。",
      items: [
        {
          status: "implemented",
          label: "已实现",
          description: "当前代码能找到入口、类型与调用链。",
        },
        {
          status: "partial",
          label: "部分实现",
          description: "主路径存在，但仅限平台、模式或生命周期的一部分。",
        },
        {
          status: "reserved",
          label: "设计预留",
          description: "只有字段、枚举或 trait；没有生产读写路径。",
        },
      ],
    },
    snapshot: {
      title: "同一份扫描读数",
      note: "数字来自只读扫描脚本；页面构建不依赖兄弟仓库。它们是基线事实，不是质量结论。",
      labels: {
        crates: "生产 crate / testkit",
        rustFiles: "Rust 文件",
        rustLines: "Rust 行数",
        testAnnotations: "test 标注",
        tlaModels: "TLA 模型",
        ciJobs: "CI job",
        eventKinds: "EventKind",
        tools: "普通 / 控制面工具",
      },
    },
    tests: {
      title: "测试在哪些边界上",
      description: "测试存在不等于当前 HEAD 已通过；这份页面没有运行 Rust 测试。这里说明的是测试设计覆盖了什么问题。",
      items: [
        {
          label: "单元 / 状态机",
          title: "值、转换与协议",
          body: "各 crate 内联测试覆盖状态转换矩阵、claim、writer/cache、replay/normalize、context builder、SSE、approval、宿主模板参数校验与版本冻结，以及 control reducer / journal、AgentV2 collective reducer、budget ledger 与 policy 求交。",
        },
        {
          label: "集成 / 接口",
          title: "真实 CLI 与 loopback",
          body: "agent-cli 测试覆盖真实 agentcc、loopback mock LLM、trust、protocol/model、信号、PTY、onboarding、取消与审批，以及 AgentV2 默认 session 与 legacy 只读拒绝。",
        },
        {
          label: "属性 / 不变量",
          title: "proptest",
          body: "SSE 任意分块、预算准入、replay 顺序与归一化幂等、JSONL 追加/序号/去重、SQLite 投影乱序与去重，以及 control replay / budget 不变量、AgentV2 collective 随机序列 property / fuzz。",
        },
        {
          label: "真实系统边界",
          title: "子进程与 OS",
          body: "fault_runner 注入 open/append/projection/lease 故障与 AgentV2 collective 场景；PTY 交互；真实 shell 进程组、Landlock / Seatbelt 探针与 Linux cgroup v2 writer admission；以及冻结 baseline 评测脚本的离线测试。",
        },
        {
          label: "有限模型",
          title: "TLA+",
          body: "WriterLease、ToolSafety、DurableRecovery、ProjectionDedupe、Handoff、ForkMerge；有界抽象，不是 Rust 正确性证明。",
        },
        {
          label: "架构 gate",
          title: "Cargo metadata 与源码扫描",
          body: "workspace_dependencies 检查允许的 crate 边与生产无环；provider_isolation 做有限源码扫描。它们不能证明所有公共 API 边界。",
        },
      ],
      evidence: ["ci-workflow", "workspace-deps-test", "provider-isolation", "tla-model", "collective-record", "frozen-baseline", "template-catalog"],
    },
    formal: {
      title: "六个有限模型",
      description: "它们检查有界抽象下的性质，不能替代代码正确性证明或当前测试运行。",
      note: "CI 的 formal job 用固定的 Java 17 与 TLA+ 工具运行；结论只适用于各自模型配置。",
      evidence: ["tla-model", "ci-workflow"],
    },
    ci: {
      title: "CI 的六个 job",
      description: "fmt、clippy、test、architecture、formal、deny。没有聚合 job，也没有覆盖率或性能回归阈值。",
      note: "macOS / Windows 矩阵不是在当前 CI 配置里的完整测试覆盖；本地 `make ci` 与 CI 的执行器和 job 集合也不完全相同。",
      evidence: ["ci-workflow"],
    },
    limits: {
      "title": "已知限制，不要在演示里省略",
      "description": "这些是已确认的实现边界和残余问题，而不是站点为了谦虚写的免责声明。",
      "items": [
        {
          "title": "AgentV2 是默认，但价值口径有限",
          "body": "2026-12-30 固定门禁通过：18/18 成功、15/15 结构通过、中位 +0.57%、无 waiver；但 p90 为 8,570ms vs 4,813ms，baseline 多数运行因结构失败提前结束，冻结基线重算指出比较的是不同人群。固定 B0 与同提交直答臂的已认证运行器均未投递，价值 / 消融比较会 fail closed。"
        },
        {
          "title": "不是分布式多 Agent",
          "body": "AgentV2 仍是单进程 TeamDriver；跨进程 / 网络 Agent、MCP/A2A、常驻 daemon 只在 TODO。并发写同一工作区靠 team write lease 串行，不是跨主机协调。"
        },
        {
          "title": "成本 / 模型绑定依赖配置",
          "body": "`model_cards` 缺价时 cost 是 unknown；`model_bindings`、`agent.agents` 与 cost cap 都是 opt-in，未绑定角色仍用全局 transport。Provider 报告缺失时 usage / cost 不会完整。"
        },
        {
          "title": "沙箱是部分实现",
          "body": "writer-capable stage 的 Bash 依赖 cgroup v2 进程域，缺后端时 fail closed；OS 写沙箱只限制写且依平台，读 / 网络未隔离。"
        },
        {
          "title": "自动恢复不存在",
          "body": "打开只重放控制记录并重建状态；没有 Task 级 retry attempt、自动续跑或自动回滚。"
        },
        {
          "title": "测试合同不完整",
          "body": "没有跨实现的共享 trait conformance suite；event_format 是 enum/tag 指纹；大量测试存在，仍不等于所有恢复窗口、跨平台与真实 Provider 都被覆盖。"
        }
      ],
      "evidence": ["collective-record", "frozen-reanalysis", "frozen-baseline", "agent-v2-default", "profile-decision", "process-domain", "writer-projection"]
    },
    reserved: {
      "title": "设计预留，不等于已实现",
      "description": "这些字段 / 模块或未来设计今天没有进入核心调用链。读到它们的名字时，请把它们当作未来接口，而不是当前功能。",
      "items": [
        {
          "name": "AgentDefinition.model",
          "body": "旧字段仍在 `AgentDefinition` 上，但执行路径读的是 `model_binding` → `ModelRouter`；`model` 字段仍未消费。真正的 per-role 模型路由由 `agent.agents.<role>.model_binding` / `model.model_bindings` 配置。"
        },
        {
          "name": "distributed MAS / MCP / A2A",
          "body": "跨进程 / 网络 Agent、MCP/A2A、常驻自治 Agent 只在 docs/TODO.md 的后续目标里；当前 AgentV2 是单进程，不是分布式系统。"
        },
        {
          "name": "AttemptReason::Retry / CrashRecovery",
          "body": "类型存在，没有生产调用链；ExecutionAttempt 不持久化，attempt_no 只在内存里递增。"
        },
        {
          "name": "idempotency_key / Escalation",
          "body": "协议或 DTO 字段保留；当前生产构造多为 None，没有 exactly-once 外部副作用或动态提权流程。"
        },
        {
          "name": "agent-sandbox-v2",
          "body": "独立 crate 被排除在当前 workspace 之外，不属于当前生产组合；当前安全章节描述的是现有 Sandbox 路径。"
        }
      ]
    },
    sources: {
      "title": "仓库内的参考文件",
      "description": "源码仓库当前为私有，页面不提供外链。以下文件名供本地查阅时定位；判断仍以固定基线源码为准，不要把旧审计中的每个数字当作当前 HEAD 的事实。",
      "items": [
        {
          "label": "README",
          "body": "构建、配置、/setting、AgentV2 默认 profile、宿主模板、模型绑定与安全契约。"
        },
        {
          "label": "Current Architecture",
          "body": "逻辑与物理架构、依赖、流程序列和已知限制；部分旧审计段落保留历史日期。"
        },
        {
          "label": "Multi-Agent design v1.1",
          "body": "AgentInstance / WorkScope / TaskStage 与 ControlRecord 的目标设计；AgentV1 已删除，细节以 ADR 0009 与当前源码为准。"
        },
        {
          "label": "Agent Collective v2 operations",
          "body": "AgentV2 的默认 profile、model_binding / model_cards、Team 协议工具、观测命令与评测方式。"
        },
        {
          "label": "ADR 0008 · Agent Collective v2",
          "body": "Team / Message / Discussion / Blackboard / write lease / cost 治理与单进程并发边界。"
        },
        {
          "label": "Phase 6 record · 2026-12-30",
          "body": "真实 provider 固定门禁：18/18 成功、中位 +0.57% 通过；p90 与同质量口径仍有限。"
        },
        {
          "label": "ADR 0009 · Remove AgentV1",
          "body": "移除 AgentV1、删除功能 gate、旧 AgentV1 会话不兼容与回滚要求。"
        },
        {
          "label": "ADR 0010 · Controlled agent templates",
          "body": "宿主拥有的版本化角色模板、封闭参数、内置 reviewer 与冻结子实例策略。"
        },
        {
          "label": "Frozen baseline evaluation",
          "body": "outcome-only 任务、封存实验、配对报告与固定 B0；认证 B0 与同提交直答臂均尚未投递，价值 / 消融比较 fail closed。"
        },
        {
          "label": "Phase 8 cutover guide",
          "body": "历史记录；仍适用于 legacy 只读与迁移备份的说明，AgentV1 gate 部分已被 ADR 0009 取代。"
        },
        {
          "label": "Frozen-baseline reanalysis · 2026-12-30",
          "body": "只读重算：门禁中位数与通过 verifier 的中位数来自不同人群；重复身份缺失，配对不可比。"
        },
        {
          "label": "Review & Refactor · 2026-12-22",
          "body": "较早一轮审查、修复与残余问题。"
        },
        {
          "label": "Source at c30a49a",
          "body": "固定 commit 上的完整 Rust 代码与测试。"
        }
      ]
    },
  },
  run: {
    header: {
      index: "09",
      kicker: "运行 / READ IT, RUN IT",
      title: "自己跑一遍，再回头读",
      lede: "这套 runtime 的入口是一个本地 CLI，不是服务。安装后交互式完成 provider 配置与 workspace trust，然后从一次简短提交开始。新 Session 一律 agent_v2；legacy 只读，AgentV1 已删除。",
    },
    steps: [
      {
        number: "01",
        title: "构建并安装",
        body: "在装有 Rust 工具链的机器上，从仓库根目录运行 `make install`。它默认 `INSTALL_JOBS=1` 串行构建 release 并安装为 `agentcc`（低内存服务器更稳）；可用 `INSTALL_JOBS=2` 覆盖，或 `make install-fast` 复用工作区 release 产物直接安装。",
        code: [
          "git clone https://github.com/s1line1/agent-claude-code-rust.git",
          "cd agent-claude-code-rust",
          "make install",
          "agentcc --help",
        ],
      },
      {
        number: "02",
        title: "首次启动：模型与信任",
        body: "交互式启动会先检查 config；缺失时用向导填写 provider 名称、协议、Base URL、API key，再查询模型目录并选择模型。之后确认当前 workspace 是否信任。",
        note: "非交互运行不会打开向导；provider 独立命令可用，但需要已保存的 workspace trust，或显式 `--trust-workspace`。",
      },
      {
        number: "03",
        title: "先 Plan，再 Execute",
        body: "先用 `/plan` 武装下一条消息，提交任务后让模型给出带验收条件的候选计划；Review Ready 后再 `/execute`。执行期间用 `/trace`、`/failures`、`/recovery` 看诊断。",
        code: ["/plan 给当前仓库补一个...", "/execute", "/trace", "/recovery"],
        note: "裸 `/plan` 只在进程内武装下一条消息，不创建 Turn；`/plan off` 取消它。`/execute` 会绑定当前最新、Review Ready 的 plan version。",
      },
      {
        number: "04",
        title: "按需中断与修复",
        body: "`Esc` / `Ctrl+C` / `/cancel` 可以请求取消当前 Turn。重启后打开会话会先恢复状态；如果看到 `OutcomeUnknown`，先 `/reconcile`，再显式 resume。",
        note: "新 AgentV2 会话的默认 assistant 含 Write / Bash；Bash 每条有效调用人工审批，写工具还需 workspace write lease。legacy 的 Fork / Delegation 只剩只读日志。",
      },
      {
        number: "05",
        title: "用 /setting 调运行时参数，直接 /new 开始",
        body: "`/setting` 列出白名单键并支持 `/setting <key> <value>`；设置成功后校验、原子保存并自动 reload。例如 `/setting agent.max_tokens_per_turn 1000000` 或 `/setting agent.ask_all_approvals on`。`/new` 直接创建 AgentV2，`/new --agent-v2` 是同义入口；`/new --agent-v1` 已不存在。",
        note: "`/setting` 不包含旧 profile gate，也没有开关能把当前 build 切回 AgentV1；配置里残留的 gate 键会被忽略。writer-capable Bash 仍需要 Linux cgroup v2 进程域。",
      },
    ],
    commands: {
      title: "几条常用入口",
      description: "命令细节可能随版本变化；以固定基线 README 为准。",
      items: [
        { code: "agentcc", description: "打开当前 workspace 绑定的交互式 Session（没有则创建）。" },
        { code: "agentcc --session <id>", description: "打开一个显式 Session，不替换当前 workspace 的默认绑定。" },
        { code: "/model", description: "TUI 中打开跨 provider 的模型选择器，并可从最后一项新增 provider。" },
        { code: "/protocol", description: "查看或切换当前进程的 LLM 协议；`/protocol default` 清除临时覆盖。" },
        { code: "/trust", description: "查看信任状态；`/trust grant` / `/trust revoke` 修改记录。" },
        { code: "/setting", description: "列出白名单配置键或显示当前值；`/setting <key> <value>` 校验、原子保存并自动 reload。" },
        {
          "code": "/setting agent.max_tokens_per_turn 1000000",
          "description": "调整单 Turn 的 token 上限；没有 AgentV2 开关，保存后自动 reload。"
        },
        { code: "/team", description: "AgentV2 的 Team / Messages / Cost 面板（TUI）；plain 模式输出诊断。" },
        { code: "/metrics", description: "显示 429 / 重试 / 排队的 live 与 persisted 指标；TUI 中是可滚动面板。" },
        { code: "/new", description: "新建并绑定 Session：直接创建 agent_v2；`/new --agent-v2` 是同义入口。legacy Session 只读。" },
      ],
    },
    notes: [
      "源码仓库为私有，以下命令假设你已有访问权限。本页是源码解读，不是安装保证或安全审计；provider 凭据与信任决定由使用者自己负责。",
      "仓库有 AC-21 的 8 任务 × 3 重复对照结果（`bench/results/ac21-*`），但只覆盖特定任务与 deepseek-flash；它不是通用吞吐 benchmark，站点也不把延迟或 token 变化当质量结论。",
      "AgentV2 的 Phase 6 固定门禁在 2026-12-30 通过（18/18 成功、15/15 结构通过、中位 3,457.0ms vs 3,437.5ms / +0.57%、无 waiver）；但 p90 仍为 8,570ms vs 4,813ms，baseline 多数运行因结构失败提前结束，不能据此声称同质量或尾部延迟持平。",
    ],
    links: {
      title: "仓库内的参考文件",
      items: [
        { label: "仓库", body: "s1line1/agent-claude-code-rust（私有）" },
        {
          label: "README at baseline",
          body: "构建、provider、AgentV2 默认 profile、计划与持久化契约。",
        },
        {
          label: "Architecture doc",
          body: "更完整的审计笔记；注意它记录的是较早的审计日期。",
        },
        {
          label: "ADR 0009 · Remove AgentV1",
          body: "AgentV1 与功能 gate 已删除；旧 AgentV1 会话不兼容，回滚必须同时恢复旧二进制与数据。",
        },
        {
          label: "Agent Collective v2 operations",
          body: "AgentV2 的默认 profile、model binding / cost、Team 工具与 /team · /metrics。",
        },
        {
          label: "ADR 0008 · Phase 6 record",
          body: "群体控制面的设计边界，以及 2026-12-30 固定门禁通过（p90 与同质量口径有限）。",
        },
        {
          label: "MIT License",
          body: "上游项目许可证。",
        },
      ],
    },
  },
  ui: {
    skipToContent: "跳到正文",
    primaryNav: "主导航",
    openMenu: "打开章节菜单",
    closeMenu: "关闭菜单",
    menuTitle: "章节",
    themeLabel: "切换主题",
    themeLight: "浅色",
    themeDark: "深色",
    themeSystem: "跟随系统",
    languageLabel: "切换语言",
    languageCurrent: "语言",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败，请手动选择",
    expandDiagram: "全屏查看",
    closeDialog: "关闭",
    diagramLoading: "正在绘制图表…",
    diagramError: "图表未能渲染。",
    diagramRetry: "重试",
    textAlternative: "文字版",
    diagramView: "图",
    previous: "上一步",
    next: "下一步",
    stepOf: "第 {current} / {total} 步",
    stepNumber: "步",
    stateLabel: "状态",
    eventLabel: "事件",
    waitingLabel: "谁在等待",
    limitLabel: "它不负责",
    connectionsLabel: "连接",
    selectNode: "选择节点",
    details: "细节",
    sourceAtBaseline: "源码 @ {shortCommit}",
    opensOnGithub: "在 GitHub 打开",
    graphZoomHint: "拖动画布，点节点看细节；可用控件缩放。",
    mobileGraphHint: "左右滑动看全图；也可点下方节点，或全屏查看。",
    statusLabels: {
      implemented: "已实现",
      partial: "部分实现",
      reserved: "设计预留",
    },
    footerBaseline: "源码基线",
    footerIndependent: "独立技术解读，非官方文档。",
    footerLicense: "源码 MIT 许可",
    footerLinks: "继续读",
    homeLabel: "回到顶部",
    tocLabel: "章节目录",
    readingProgress: "阅读进度",
  },
  footer: {
    statement: "沿源代码读完一份 runtime；不是官方文档，也不代替你自己的审查。",
    builtLine: "静态基线 {shortCommit} · 扫描 {scannedAt}",
    sourceLine: "站点只读源代码，不调用 LLM、不保存用户数据。",
  },
};

export default zh;
