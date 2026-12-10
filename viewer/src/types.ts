// Shared types of the manifest (diagrams/viewer.json) and the generated data
// (src/generated/data.json). Normative for design §5.1.

export type LevelId = 'architecture' | 'design' | 'code';
export type ArchTab = 'deployment' | 'subsystems' | 'communication' | 'code-layers';
export const ARCH_TABS: ArchTab[] = ['subsystems', 'deployment', 'communication', 'code-layers'];
export type Role = 'presented' | 'finding' | 'rejected';
export type LangId = 'java' | 'scala' | 'groovy' | 'ts' | 'js' | 'ruby' | 'go' | 'hasura' | 'xml' | 'yaml' | 'json' | 'sql' | 'text';

export interface Level { id: LevelId; name: string; purpose: string }
export interface Module { id: string; label: string; languages: LangId[]; coreJvm: boolean }

export interface Subsystem { alias: string; modules: string[]; focus: string[]; /** one or two sentences: what the process does */ description?: string }
export interface ConnectionKind { id: string; label: string; arrowLabels: string[] }
export interface Hotspot { alias: string; label?: string; to: { level: 'design'; module: string } }

export interface ArchDiagramEntry {
  /** `scenario`: a traced runtime flow, shown inside the Communication tab (no tab of its own) */
  id: string; level: 'architecture'; tab: ArchTab | 'scenario'; puml: string; title: string; description: string;
  subsystems?: Subsystem[]; connectionKinds?: ConnectionKind[]; hotspots?: Hotspot[];
  /** findings file whose "Verdict" section the side panel shows */
  findings?: string;
  /** findings/snippets/<id>.md, verbatim code behind the view */
  snippet?: string;
  /** the skill (.claude/skills/<name>/SKILL.md) that produced the view */
  skill?: string;
}
export interface DesignDiagramEntry {
  id: string; level: 'design'; puml: string; pattern: string; central: string; module: string;
  role: Role; findings: string; snippet?: string; description: string;
}
export type DiagramEntry = ArchDiagramEntry | DesignDiagramEntry;

export interface Manifest {
  version: 1;
  source: { repo: string; commit: string };
  levels: Level[];
  patterns: string[];
  modules: Module[];
  diagrams: DiagramEntry[];
}

// ---- generated data ----

/** A citation of BigBlueButton code: repo-relative path and inclusive line ranges. */
export interface Citation { path: string; ranges: [number, number][]; text: string }

export interface FindingRow {
  kind: 'finding' | 'rejected';
  file: string;            // findings/<pattern>.md
  central: string;         // first backtick span of Central class / Candidate
  module: string;          // module id or 'Unassigned'
  cells: Record<string, string>; // header -> raw markdown cell, verbatim
  confidence?: string;     // confirmed | probable | hypothesis (findings only)
  presented?: boolean;
  diagram?: string;        // diagram id if the row links one
}

export interface Step {
  n: number;
  heading: string;         // raw heading text after "N. ", verbatim markdown
  title: string;           // description before its first colon
  description: string;     // the rest, verbatim
  citations: Citation[];
  lang: LangId;
  fallbackCode: string;    // the part's fenced code block, verbatim
  entity?: string;         // .puml alias whose evidence cites the step's first path
}

export interface CommNode { alias: string; label: string; kind: 'subsystem' | 'channel' | 'external' }
export interface CommEdge { id: string; /** link id in the unlabeled rendering */ plainId?: string; from: string; to: string; label: string; kind: string }

export interface DiagramData {
  id: string;
  svg: string;                              // PlantUML SVG minus XML prolog / PIs
  viewBox: [number, number, number, number];
  labels: Record<string, string>;           // alias -> display label
  evidence: Record<string, string[]>;       // 0-based declaration line -> evidence comment lines (abbreviations expanded)
  evidenceCitations: Record<string, Citation[]>; // same keys, parsed
  entityLines: Record<string, number>;      // alias -> 0-based declaration line
}

export interface DesignData {
  id: string;
  row?: FindingRow;
  presentedExample?: string;  // raw markdown of "## Presented Example" (presented diagrams only)
  snippet?: string;           // path of the snippet file (its parts are in `steps`)
  steps: Step[];
  otherEvidence: Citation[];
  warnings: string[];
}

export interface ModuleCounts {
  [pattern: string]: { confirmed: number; probable: number; hypothesis: number; rejected: number; rowsWithoutDiagram: { central: string; confidence: string }[] };
}

export interface ExcerptChunk { from: number; lines: string[] }
export interface ExcerptFile { lang: LangId; chunks: ExcerptChunk[] }

export interface IconData { title: string; hex: string; path: string }

export type SkillGroup = 'architecture' | 'patterns' | 'verification' | 'viewer';
export interface SkillData { name: string; description: string; body: string; group: SkillGroup }
/** Architecture view extras read from its findings file and snippet. */
export interface ArchExtra { verdict?: string; snippet?: string }

export type PromptFileKind = 'session' | 'input' | 'dispatch' | 'report' | 'notification' | 'other';
/** `name` is relative to the session folder (agents/… for subagent traffic) */
export interface PromptFile { name: string; kind: PromptFileKind; n?: number; size: number }
/** One session folder of prompts/ (or external/, or the folder's own notes); contents are fetched from prompts/<id>.json. */
export interface PromptSession { id: string; title: string; started?: string; group: 'session' | 'external' | 'notes'; files: PromptFile[] }

export interface ViewerData {
  manifest: Manifest;
  diagrams: Record<string, DiagramData>;
  design: Record<string, DesignData>;
  counts: Record<string, ModuleCounts>;  // module -> pattern -> counts
  unassigned: FindingRow[];
  comm: { nodes: CommNode[]; edges: CommEdge[] };
  code: Record<string, ExcerptFile>;
  codeCommit: string | null;
  icons: Record<string, IconData>;
  skills: SkillData[];
  arch: Record<string, ArchExtra>;
  /** sizes only: the index is prompts/index.json and each session prompts/<id>.json, fetched at runtime */
  prompts: { sessions: number; files: number };
  build: { commit: string; date: string; dirty: boolean } | 'unknown';
}

// ---- routing ----

export type Route =
  | { level: 'architecture'; tab: ArchTab; select?: string; kind?: string; labels?: boolean; scenario?: string }
  | { level: 'design'; diagram?: undefined; by: 'subsystem' | 'pattern' | 'coverage'; subsystem?: string; module?: string; pattern?: string; via?: undefined }
  | { level: 'design'; diagram: string; by?: undefined; subsystem?: undefined; module?: undefined; pattern?: undefined; via?: Via }
  | { level: 'code'; diagram: string; step?: number; cite?: string; via?: Via }
  | { level: 'skills'; skill?: string }
  | { level: 'prompts'; session?: string }
  | { level: 'about' };
/** The path the reader took to a diagram: through its module (default) or through its pattern. */
export type Via = 'pattern';
