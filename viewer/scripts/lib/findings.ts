// Findings tables (design §8.3) and snippet parts (R-8.1). Pure functions.
import type { FindingRow, Step, Citation } from '../../src/types.ts';
import { parseCitations, langOf } from './citations.ts';

/** Split a GitHub pipe-table row on unescaped `|`, ignoring pipes inside backtick spans. */
export function splitRow(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let tick = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '\\' && line[i + 1] === '|') { cur += '\\|'; i++; continue; }
    if (ch === '`') tick = !tick;
    if (ch === '|' && !tick) { cells.push(cur); cur = ''; continue; }
    cur += ch;
  }
  cells.push(cur);
  // drop the empty cells outside the leading and trailing pipe
  if (cells.length && cells[0].trim() === '') cells.shift();
  if (cells.length && cells[cells.length - 1].trim() === '') cells.pop();
  return cells.map((c) => c.trim());
}

export function section(md: string, heading: string): string | null {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) return null;
  const level = heading.match(/^#+/)![0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = /^(#+)\s/.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start + 1, end).join('\n').trim();
}

export interface Table { header: string[]; rows: string[][]; problems: string[] }

export function firstTable(text: string): Table | null {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.trim().startsWith('|'));
  if (i < 0) return null;
  const header = splitRow(lines[i]);
  const problems: string[] = [];
  if (!/^\|?\s*:?-{3,}/.test(lines[i + 1]?.trim() ?? '')) problems.push('no separator row under the header');
  const rows: string[][] = [];
  for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) {
    const r = splitRow(lines[j]);
    if (r.length !== header.length) problems.push(`row ${j + 1}: ${r.length} cells, header has ${header.length}`);
    rows.push(r);
  }
  return { header, rows, problems };
}

export const firstTick = (s: string): string | null => /`([^`]+)`/.exec(s)?.[1] ?? null;

/** Module of a row: parenthesised text after the central class, else first path segment of the first citation. */
export function moduleOf(central: string, evidence: string, moduleIds: Set<string>): string {
  const par = /`[^`]+`\s*\(([^),]+)/.exec(central)?.[1]?.trim();
  if (par && moduleIds.has(par)) return par;
  for (const c of parseCitations(evidence)) {
    const top = c.path.split('/')[0];
    if (moduleIds.has(top)) return top;
  }
  const anyPath = /`?((?:bbb-|bigbluebutton-|akka-|record-and-playback)[\w-]*)\//.exec(central + ' ' + evidence)?.[1];
  if (anyPath && moduleIds.has(anyPath)) return anyPath;
  return 'Unassigned';
}

export interface ParsedFindings { rows: FindingRow[]; presentedExample: string | null; warnings: string[] }

export function parseFindings(md: string, file: string, moduleIds: Set<string>): ParsedFindings {
  const warnings: string[] = [];
  const rows: FindingRow[] = [];
  const diagramOf = (cell: string) => /([\w-]+)\.puml/.exec(cell)?.[1];
  const f = section(md, '## Findings');
  if (f !== null) {
    const t = firstTable(f);
    if (t) {
      t.problems.forEach((p) => warnings.push(`${file} Findings: ${p}`));
      const ix = (h: string) => t.header.findIndex((x) => x.toLowerCase() === h.toLowerCase());
      const [iC, iE, iConf, iP, iD] = ['Central class', 'Evidence', 'Confidence', 'Presented', 'Diagram'].map(ix);
      if (iC < 0) warnings.push(`${file} Findings: no "Central class" column`);
      for (const r of t.rows) {
        const cells = Object.fromEntries(t.header.map((h, k) => [h, r[k] ?? '']));
        const central = firstTick(r[iC] ?? '') ?? (r[iC] ?? '').replace(/\(.*$/, '').trim();
        const confRaw = (r[iConf] ?? '').toLowerCase();
        const confidence = ['confirmed', 'probable', 'hypothesis'].find((c) => confRaw.includes(c));
        if (!confidence) warnings.push(`${file}: row ${central}: no confidence in "${(r[iConf] ?? '').slice(0, 40)}"`);
        rows.push({
          kind: 'finding', file, central, module: moduleOf(r[iC] ?? '', r[iE] ?? '', moduleIds), cells,
          confidence: confidence ?? 'unknown', presented: /^\s*yes\b/i.test(r[iP] ?? ''), diagram: iD >= 0 ? diagramOf(r[iD] ?? '') : undefined,
        });
      }
    }
  } else warnings.push(`${file}: no "## Findings" section`);
  const rj = section(md, '## Rejected Candidates');
  if (rj !== null) {
    const t = firstTable(rj);
    if (t) {
      t.problems.forEach((p) => warnings.push(`${file} Rejected: ${p}`));
      const iC = t.header.findIndex((x) => x.toLowerCase() === 'candidate');
      const iE = t.header.findIndex((x) => x.toLowerCase() === 'evidence');
      for (const r of t.rows) {
        const cells = Object.fromEntries(t.header.map((h, k) => [h, r[k] ?? '']));
        const cand = r[iC] ?? '';
        rows.push({ kind: 'rejected', file, central: firstTick(cand) ?? cand.trim(), module: moduleOf(cand, r[iE] ?? '', moduleIds), cells,
          diagram: diagramOf(r.join(' ')) });
      }
    }
  }
  return { rows, presentedExample: section(md, '## Presented Example'), warnings };
}

/** Snippet parts → walkthrough steps (R-8.1). */
export function parseSnippet(md: string): { steps: Step[]; base?: string } {
  const base = /paths are relative to `([^`]+)`/i.exec(md)?.[1];
  const steps: Step[] = [];
  const parts = md.split(/\n(?=### \d+\. )/).slice(1);
  for (const p of parts) {
    const m = /^### (\d+)\. (.+)\n/.exec(p);
    if (!m) continue;
    const n = Number(m[1]);
    const heading = m[2].trim();
    const rest = p.slice(m[0].length);
    const fence = /```(\w*)\n([\s\S]*?)\n```/.exec(rest);
    const desc = rest.slice(0, fence ? fence.index : undefined).trim();
    const firstPara = desc.split(/\n\s*\n/)[0].replace(/\n/g, ' ');
    const colon = firstPara.indexOf(':');
    const title = colon > 0 ? firstPara.slice(0, colon).trim() : '';
    const description = colon > 0 ? firstPara.slice(colon + 1).trim() : firstPara;
    const citations: Citation[] = parseCitations(heading.replace(/`/g, ' '), { base });
    const lang = citations[0] ? langOf(citations[0].path) : 'text';
    steps.push({ n, heading, title, description, citations, lang, fallbackCode: fence ? fence[2] : '' });
  }
  return { steps, base };
}
