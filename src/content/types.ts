export type Locale = "zh" | "en";
export type Localized = Record<Locale, string>;
export type Tone = "neutral" | "model" | "human" | "commit" | "warn";
export type Status = "implemented" | "partial" | "reserved";
export type EdgeKind = "call" | "port" | "state" | "data" | "return" | "merge" | "dep";
export type DiagramDirection = "LR" | "TB";

export interface EvidenceRecord {
  id: string;
  path: string;
  line?: number;
  symbol?: string;
  label: Localized;
}

export interface SectionHeader {
  index: string;
  kicker: string;
  title: string;
  lede: string;
}

export interface HeroTraceRow {
  seq: string;
  tag: string;
  title: string;
  detail: string;
  tone: Tone;
  state?: string;
}

export interface HeroMeta {
  value: string;
  label: string;
  hint: string;
}

export interface HeroCopy {
  stamp: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  primaryCta: string;
  traceLabel: string;
  traceTitle: string;
  traceNote: string;
  traceRows: HeroTraceRow[];
  legend: { tone: Tone; label: string }[];
  meta: HeroMeta[];
  scrollHint: string;
}

export interface FindingCopy {
  number: string;
  title: string;
  body: string;
  evidence: string[];
}

export interface ObjectLevelCopy {
  id: string;
  label: string;
  role: string;
  durable: string;
  note: string;
  tone: Tone;
}

export interface OverviewCopy {
  header: SectionHeader;
  findings: FindingCopy[];
  objects: {
    title: string;
    body: string;
    levels: ObjectLevelCopy[];
    attemptLabel: string;
    attemptNote: string;
  };
  not: {
    title: string;
    items: string[];
    note: string;
  };
  snapshot: {
    title: string;
    note: string;
    labels: {
      crates: string;
      rustFiles: string;
      rustLines: string;
      testAnnotations: string;
      tlaModels: string;
      ciJobs: string;
      eventKinds: string;
      tools: string;
    };
  };
}

export interface ArchitectureNodeCopy {
  tag: string;
  body: string;
  owns: string[];
  boundary: string;
  evidence: string[];
}

export interface CrateNodeCopy {
  tag: string;
  body: string;
  evidence: string[];
}

export interface GraphEdgeCopy {
  from: string;
  to: string;
  label: string;
  kind: EdgeKind;
}

export interface ArchitectureCopy {
  header: SectionHeader;
  graph: {
    title: string;
    description: string;
    runtimeTab: string;
    cratesTab: string;
    runtimeHint: string;
    cratesHint: string;
    legend: Record<"call" | "port" | "state" | "data" | "dep", string>;
    runtimeNodes: Record<string, ArchitectureNodeCopy>;
    runtimeEdges: GraphEdgeCopy[];
    crateNodes: Record<string, CrateNodeCopy>;
    crateEdges: GraphEdgeCopy[];
    nodeListLabel: string;
    detailEmpty: string;
    ownsLabel: string;
    boundaryLabel: string;
    graphNote: string;
  };
  principles: {
    title: string;
    items: { title: string; body: string; evidence: string[] }[];
  };
}

export interface ParticipantCopy {
  id: string;
  label: string;
  note?: string;
}

export interface ScenarioStepCopy {
  id: string;
  from: string;
  to: string;
  kind: "call" | "return" | "commit" | "pause";
  arrowLabel: string;
  title: string;
  detail: string;
  state: string;
  event?: string;
  waiting: string;
}

export interface ScenarioCopy {
  id: string;
  tab: string;
  tabMeta: string;
  title: string;
  intro: string;
  participants: ParticipantCopy[];
  steps: ScenarioStepCopy[];
  afterword: string;
  boundary: string;
  evidence: string[];
}

export interface ExecutionCopy {
  header: SectionHeader;
  lab: {
    title: string;
    description: string;
    stepLabel: string;
    scenarioLabel: string;
    autoplay: string;
    autoplayStop: string;
    diagramAlt: string;
    scenarios: ScenarioCopy[];
  };
  plan: {
    title: string;
    description: string;
    stages: {
      id: string;
      flowLabel: string;
      title: string;
      body: string;
    }[];
    guardrails: {
      title: string;
      items: string[];
      evidence: string[];
    };
    gate: {
      title: string;
      body: string;
      items: string[];
      evidence: string[];
    };
    evidence: string[];
  };
}

export interface FlowNodeCopy {
  id: string;
  label: string;
  tone?: Tone;
}

export interface FlowEdgeCopy {
  from: string;
  to: string;
  label?: string;
  kind?: EdgeKind;
}

export interface FlowGraphCopy {
  direction: DiagramDirection;
  nodes: FlowNodeCopy[];
  edges: FlowEdgeCopy[];
}

export interface TopologyModeCopy {
  id: string;
  label: string;
  badge: string;
  badgeTone: "commit" | "warn" | "neutral";
  summary: string;
  direction: DiagramDirection;
  nodes: FlowNodeCopy[];
  edges: FlowEdgeCopy[];
  bullets: string[];
  caveat: string;
  evidence: string[];
}

export interface CollaborationCopy {
  header: SectionHeader;
  explorer: {
    title: string;
    description: string;
    modeLabel: string;
    resultLabel: string;
    caveatLabel: string;
    diagramAlt: string;
    modes: TopologyModeCopy[];
  };
  formula: {
    title: string;
    expression: string;
    cases: { kind: string; rule: string }[];
    caveat: string;
    evidence: string[];
  };
  limits: {
    title: string;
    stats: { value: string; label: string; note: string }[];
    note: string;
    evidence: string[];
  };
  stateMachine: {
    title: string;
    body: string;
    note: string;
    evidence: string[];
  };
}

export interface PersistencePanelCopy {
  id: string;
  label: string;
  title: string;
  body: string;
  flow: FlowGraphCopy;
  bullets: string[];
  evidence: string[];
}

export interface StateCopy {
  header: SectionHeader;
  persistence: {
    title: string;
    description: string;
    tabLabel: string;
    panels: PersistencePanelCopy[];
    note: string;
  };
  dual: {
    title: string;
    description: string;
    columns: {
      jsonl: { title: string; tag: string; body: string };
      sqlite: { title: string; tag: string; body: string };
    };
    rows: { label: string; jsonl: string; sqlite: string }[];
    note: string;
    evidence: string[];
  };
  event: {
    title: string;
    body: string;
    fields: { name: string; description: string }[];
    note: string;
    evidence: string[];
  };
  vocabulary: {
    title: string;
    body: string;
    note: string;
    evidence: string[];
  };
  limits: {
    title: string;
    items: { title: string; body: string }[];
    evidence: string[];
  };
}

export interface BoundariesCopy {
  header: SectionHeader;
  gates: {
    title: string;
    description: string;
    items: {
      number: string;
      title: string;
      body: string;
      limit: string;
      evidence: string[];
    }[];
  };
  tools: {
    title: string;
    description: string;
    constraintsLabel: string;
    items: {
      name: string;
      tag: string;
      body: string;
      constraints: string[];
      evidence: string[];
    }[];
  };
  control: {
    title: string;
    body: string;
    groups: { label: string; names: string[] }[];
    note: string;
    evidence: string[];
  };
  approval: {
    title: string;
    description: string;
    notes: string[];
    boundary: string;
    evidence: string[];
  };
  nonGuarantees: {
    title: string;
    body: string;
    items: string[];
  };
  policy: {
    title: string;
    body: string;
    evidence: string[];
  };
}

export interface ModelsCopy {
  header: SectionHeader;
  context: {
    title: string;
    description: string;
    flow: FlowGraphCopy;
    bullets: string[];
    evidence: string[];
  };
  budget: {
    title: string;
    items: { value: string; label: string; note: string }[];
    evidence: string[];
  };
  providers: {
    title: string;
    description: string;
    cards: { name: string; tag: string; body: string }[];
    port: string;
    unsupported: string;
    evidence: string[];
  };
  retry: {
    title: string;
    description: string;
    retryTitle: string;
    noRetryTitle: string;
    retryItems: string[];
    noRetryItems: string[];
    note: string;
    evidence: string[];
  };
  usage: {
    title: string;
    items: { title: string; body: string }[];
    evidence: string[];
  };
}

export interface EvidenceCopy {
  header: SectionHeader;
  legend: {
    title: string;
    body: string;
    items: { status: Status; label: string; description: string }[];
  };
  snapshot: {
    title: string;
    note: string;
    labels: {
      crates: string;
      rustFiles: string;
      rustLines: string;
      testAnnotations: string;
      tlaModels: string;
      ciJobs: string;
      eventKinds: string;
      tools: string;
    };
  };
  tests: {
    title: string;
    description: string;
    items: { label: string; title: string; body: string }[];
    evidence: string[];
  };
  formal: {
    title: string;
    description: string;
    note: string;
    evidence: string[];
  };
  ci: {
    title: string;
    description: string;
    note: string;
    evidence: string[];
  };
  limits: {
    title: string;
    description: string;
    items: { title: string; body: string }[];
    evidence: string[];
  };
  reserved: {
    title: string;
    description: string;
    items: { name: string; body: string }[];
  };
  sources: {
    title: string;
    description: string;
    items: { label: string; body: string }[];
  };
}

export interface RunCopy {
  header: SectionHeader;
  steps: {
    number: string;
    title: string;
    body: string;
    code?: string[];
    note?: string;
  }[];
  commands: {
    title: string;
    description: string;
    items: { code: string; description: string }[];
  };
  notes: string[];
  links: {
    title: string;
    items: { label: string; body: string }[];
  };
}

export interface UiCopy {
  skipToContent: string;
  primaryNav: string;
  openMenu: string;
  closeMenu: string;
  menuTitle: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  languageLabel: string;
  languageCurrent: string;
  copy: string;
  copied: string;
  copyFailed: string;
  expandDiagram: string;
  closeDialog: string;
  diagramLoading: string;
  diagramError: string;
  diagramRetry: string;
  textAlternative: string;
  diagramView: string;
  previous: string;
  next: string;
  stepOf: string;
  stepNumber: string;
  stateLabel: string;
  eventLabel: string;
  waitingLabel: string;
  limitLabel: string;
  connectionsLabel: string;
  selectNode: string;
  details: string;
  sourceAtBaseline: string;
  opensOnGithub: string;
  graphZoomHint: string;
  mobileGraphHint: string;
  statusLabels: Record<Status, string>;
  footerBaseline: string;
  footerIndependent: string;
  footerLicense: string;
  footerLinks: string;
  homeLabel: string;
  tocLabel: string;
  readingProgress: string;
}

export interface SiteCopy {
  localeName: string;
  nav: {
    overview: string;
    architecture: string;
    execution: string;
    collaboration: string;
    state: string;
    boundaries: string;
    models: string;
    evidence: string;
    run: string;
  };
  topNav: string[];
  hero: HeroCopy;
  overview: OverviewCopy;
  architecture: ArchitectureCopy;
  execution: ExecutionCopy;
  collaboration: CollaborationCopy;
  state: StateCopy;
  boundaries: BoundariesCopy;
  models: ModelsCopy;
  evidence: EvidenceCopy;
  run: RunCopy;
  ui: UiCopy;
  footer: {
    statement: string;
    builtLine: string;
    sourceLine: string;
  };
}
