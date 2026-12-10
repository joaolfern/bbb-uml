// Prompt history (prompts/, CLAUDE.md "Logging System and Prompt History"): every recorded
// file, verbatim, grouped by session. The .md files stay the only source; the build writes a
// small index into data.json and one JSON file per session that the viewer fetches on demand.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PromptSession, PromptFile, PromptFileKind } from '../../src/types.ts';

export interface PromptBundle { index: PromptSession[]; contents: Record<string, Record<string, string>> }

function kindOf(rel: string): PromptFileKind {
  const name = rel.split('/').pop()!;
  if (name === 'session.md') return 'session';
  if (rel.startsWith('agents/')) {
    if (/_dispatch-/.test(name)) return 'dispatch';
    if (/_report-/.test(name)) return 'report';
    if (/_notification-/.test(name)) return 'notification';
    return 'other';
  }
  return /^\d{2}_/.test(name) ? 'input' : 'other';
}

function filesIn(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...filesIn(p, `${prefix}${f}/`));
    else if (f.endsWith('.md')) out.push(prefix + f);
  }
  return out;
}

const KIND_ORDER: Record<PromptFileKind, number> = { session: 0, input: 1, dispatch: 2, notification: 3, report: 4, other: 5 };

export function readPrompts(root: string): PromptBundle {
  const dir = join(root, 'prompts');
  const index: PromptSession[] = [];
  const contents: Record<string, Record<string, string>> = {};
  if (!existsSync(dir)) return { index, contents };
  const add = (id: string, title: string, started: string | undefined, group: PromptSession['group'], base: string, rels: string[]) => {
    const files: PromptFile[] = rels.map((rel) => {
      const text = readFileSync(join(dir, base, rel), 'utf8');
      const n = /^(?:agents\/)?(\d{2})_/.exec(rel)?.[1];
      return { name: rel, kind: kindOf(rel), n: n ? Number(n) : undefined, size: Buffer.byteLength(text) };
    });
    // in conversation order: session header, then per input number its input, dispatches, notifications, reports
    files.sort((a, b) => (a.kind === 'session' ? -1 : b.kind === 'session' ? 1 : 0) || (a.n ?? 999) - (b.n ?? 999) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.name.localeCompare(b.name));
    contents[id] = Object.fromEntries(rels.map((rel) => [rel, readFileSync(join(dir, base, rel), 'utf8')]));
    index.push({ id, title, started, group, files });
  };
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (!statSync(p).isDirectory()) continue;
    const rels = filesIn(p);
    if (!rels.length) continue;
    if (f === 'external') { add('external', 'Prompts from outside Claude Code', undefined, 'external', 'external/', rels); continue; }
    const sess = rels.includes('session.md') ? readFileSync(join(p, 'session.md'), 'utf8') : '';
    const title = /^#\s+(.+)$/m.exec(sess)?.[1].trim() ?? f.replace(/^[\d_-]+/, '').replace(/[-_]/g, ' ');
    const started = /^- started:\s*(\S+)/m.exec(sess)?.[1] ?? /^(\d{4}-\d{2}-\d{2}(?:_\d{2}-\d{2})?)/.exec(f)?.[1];
    add(f, title, started, 'session', `${f}/`, rels);
  }
  const top = readdirSync(dir).filter((f) => f.endsWith('.md') && !statSync(join(dir, f)).isDirectory()).sort();
  if (top.length) add('prompts-folder', 'Notes on the prompt log', undefined, 'notes', '', top);
  // newest session first
  index.sort((a, b) => (a.group === b.group ? (b.started ?? b.id).localeCompare(a.started ?? a.id) : a.group === 'session' ? -1 : b.group === 'session' ? 1 : 0));
  return { index, contents };
}
