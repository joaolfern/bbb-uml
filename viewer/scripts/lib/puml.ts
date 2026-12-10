// Read what the viewer needs from a .puml file: header abbreviations, element
// declarations (alias, label, line), evidence comment blocks and arrow labels.
import { parseCitations } from './citations.ts';
import type { Citation } from '../../src/types.ts';

export interface PumlEntity { alias: string; label: string; line0: number; parent?: string }
export interface PumlArrow { line0: number; from: string; to: string; label: string }
export interface PumlInfo {
  abbr: Record<string, string>;
  entities: PumlEntity[];
  evidence: Record<string, string[]>;          // line0 of declaration -> comment lines (expanded)
  evidenceCitations: Record<string, Citation[]>;
  arrows: PumlArrow[];
  body: string;                                 // text between @startuml and @enduml
}

const DECL = /^\s*(?:abstract\s+class|abstract|class|interface|enum|component|queue|package|node|database|rectangle|frame|actor|cloud|object|artifact|folder|storage|collections|entity|annotation|circle)\s+(?:"([^"]+)"|([A-Za-z_][\w.$:]*))(?:\s*<<[^>]*>>)*(?:\s+as\s+([A-Za-z_][\w.]*))?(?:\s*<<[^>]*>>)*\s*(\{)?/;
export const ARROW = /^\s*([A-Za-z_][\w.]*)\s+(<?[-.]+(?:\[[^\]]*\])?[-.]*>?|<\|[-.]+|[-.]+\|>|[-.]+\*|\*[-.]+|[-.]+o|o[-.]+)\s+([A-Za-z_][\w.]*)\s*(?::\s*(.+))?$/;

export function bodyOf(src: string): string {
  const text = src.replace(/\r\n/g, '\n');
  const start = text.indexOf('\n', text.indexOf('@startuml'));
  const end = text.lastIndexOf('@enduml');
  return text.slice(start + 1, end);
}

export function parsePuml(src: string): PumlInfo {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const abbr: Record<string, string> = {};
  for (const l of lines) {
    const m = /^'\s{2,}([A-Z][A-Z0-9_]*)\s*=\s*(\S+)\s*$/.exec(l);
    if (m) abbr[m[1]] = m[2].replace(/\/$/, '');
  }
  const entities: PumlEntity[] = [];
  const evidence: Record<string, string[]> = {};
  const evidenceCitations: Record<string, Citation[]> = {};
  const arrows: PumlArrow[] = [];
  const stack: (string | null)[] = [];
  const expand = (s: string) =>
    s.replace(/(^|[\s(;,])([A-Z][A-Z0-9_]*)(?=[:/])/g, (all, pre, key) => (abbr[key] !== undefined ? pre + abbr[key] : all));

  lines.forEach((raw, i) => {
    const l = raw;
    if (/^\s*'/.test(raw)) return;
    if (/^\s*\}/.test(l)) { stack.pop(); return; }
    const d = DECL.exec(l);
    if (d && !/^\s*(skinparam|hide|show|title|left|top|!)/.test(l)) {
      const label = d[1] ?? d[2];
      const alias = d[3] ?? d[2] ?? d[1];
      const parent = [...stack].reverse().find((x) => x) ?? undefined;
      entities.push({ alias, label, line0: i, parent: parent ?? undefined });
      // evidence block directly above
      const block: string[] = [];
      let j = i - 1;
      // contiguous comment lines directly above; keep those that are evidence (prefix or a citation)
      while (j >= 0 && /^\s*'/.test(lines[j]) && !/^\s*'\s{2,}[A-Z][A-Z0-9_]*\s*=/.test(lines[j])) {
        const c = lines[j].trim().replace(/^'\s*/, '');
        if (/^evidence:/.test(c) || (/^(?!omitted:|note-justification:)/.test(c) && parseCitations(c, { abbr }).length)) block.unshift(c.replace(/^evidence:\s*/, ''));
        j--;
      }
      if (block.length) {
        evidence[String(i)] = block.map(expand);
        evidenceCitations[String(i)] = block.flatMap((b) => parseCitations(b, { abbr }));
      }
      if (d[4]) stack.push(alias);
      return;
    }
    if (/\{\s*$/.test(l)) stack.push(null);
    const a = ARROW.exec(l);
    if (a) {
      const op = a[2];
      const reversed = op.startsWith('<') && !op.endsWith('>');
      arrows.push({ line0: i, from: reversed ? a[3] : a[1], to: reversed ? a[1] : a[3], label: (a[4] ?? '').trim() });
    }
  });
  return { abbr, entities, evidence, evidenceCitations, arrows, body: bodyOf(src) };
}
