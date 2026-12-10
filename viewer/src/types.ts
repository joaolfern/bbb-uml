// Shared types of the manifest (diagrams/viewer.json) and the generated data
// (src/generated/data.json). Normative for design §5.1.

export type LevelId = 'architecture' | 'design' | 'code';
export type ArchTab = 'communication' | 'code-layers';
export type Role = 'presented' | 'finding' | 'rejected';
export type LangId = 'java' | 'scala' | 'groovy' | 'ts' | 'js' | 'ruby' | 'go' | 'hasura' | 'xml' | 'yaml' | 'json' | 'sql' | 'text';

export interface Level { id: LevelId; name: string; purpose: string }
export interface Module { id: string; label: string; languages: LangId[]; coreJvm: boolean }

export interface Subsystem { alias: string; modules: string[]; focus: string[] }
export interface ConnectionKind { id: string; label: string; arrowLabels: string[] }
export interface Hotspot { alias: string; label?: string; to: { level: 'design'; module: string } }

export interface ArchDiagramEntry {
  id: string; level: 'architecture'; tab: ArchTab; puml: string; title: string; description: string;
  subsystems?: Subsystem[]; connectionKinds?: ConnectionKind[]; hotspots?: Hotspot[];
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
export interface CommEdge { id: string; from: string; to: string; label: string; kind: string }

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
  snippet?: string;           // raw snippet markdown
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
  build: { commit: string; date: string; dirty: boolean } | 'unknown';
}

// ---- routing ----

export type Route =
  | { level: 'architecture'; tab: ArchTab; select?: string; kind?: string }
  | { level: 'design'; diagram?: undefined; by: 'module' | 'pattern'; module?: string; pattern?: string; via?: undefined }
  | { level: 'design'; diagram: string; by?: undefined; module?: undefined; pattern?: undefined; via?: Via }
  | { level: 'code'; diagram: string; step?: number; cite?: string; via?: Via };
/** The path the reader took to a diagram: through its module (default) or through its pattern. */
export type Via = 'pattern';
