// Parse `path:line` citations as written in evidence comments, findings rows and
// snippet headings (design §8.6 step 2). Pure functions, unit-tested.
import type { Citation, LangId } from '../../src/types.ts';

export interface CiteContext {
  /** Header abbreviations of a .puml: KEY -> repo-relative file or directory. */
  abbr?: Record<string, string>;
  /** Prefix for relative paths ("Paths are relative to `X`" in a snippet). */
  base?: string;
}

const EXT = /\.(java|scala|groovy|gsp|ts|tsx|js|jsx|mjs|rb|go|xml|yml|yaml|json|sql|py|sh|properties|conf|md|html|css|scss|gradle|sbt|nginx|service|env)$/i;

// token: optional path (segments with / or an abbreviation), then :N or :N-M
const TOKEN = /(?<path>(?:[A-Za-z0-9_.@-]+\/)*[A-Za-z0-9_.@-]+)?:(?<a>\d+)(?:-(?<b>\d+))?/g;

export function langOf(path: string): LangId {
  const m = /\.([a-z0-9]+)$/i.exec(path);
  const e = (m?.[1] ?? '').toLowerCase();
  switch (e) {
    case 'java': return 'java';
    case 'scala': case 'sbt': return 'scala';
    case 'groovy': case 'gradle': case 'gsp': return 'groovy';
    case 'ts': case 'tsx': return 'ts';
    case 'js': case 'jsx': case 'mjs': return 'js';
    case 'rb': return 'ruby';
    case 'go': return 'go';
    case 'xml': case 'html': return 'xml';
    case 'yml': case 'yaml': return 'yaml';
    case 'json': return 'json';
    case 'sql': return 'sql';
    default: return 'text';
  }
}

/** Resolve a written path (maybe abbreviated, relative or a bare file name) to a repo path. */
export function resolvePath(written: string, ctx: CiteContext, lastPath: string | null): string | null {
  const abbr = ctx.abbr ?? {};
  const first = written.split('/')[0];
  if (abbr[first] !== undefined) {
    const rest = written.slice(first.length);
    return abbr[first] + rest;
  }
  if (!written.includes('/')) {
    // bare file name: same directory as the previous path, else directly in the declared base directory
    if (!EXT.test(written)) return null;
    if (lastPath) return lastPath.slice(0, lastPath.lastIndexOf('/') + 1) + written;
    if (ctx.base) return ctx.base.replace(/\/?$/, '/') + written;
    return null;
  }
  if (!EXT.test(written)) return null;
  if (ctx.base && !written.startsWith(ctx.base)) {
    const top = written.split('/')[0];
    // a path that already starts at a top-level directory of the repository stays as it is
    if (!/^(bbb-|bigbluebutton-|akka-|record-and-playback)/.test(top)) return ctx.base.replace(/\/?$/, '/') + written;
  }
  return written;
}

/** All citations in a text, in order; `:N` continuations attach to the previous path. */
export function parseCitations(text: string, ctx: CiteContext = {}): Citation[] {
  const out: Citation[] = [];
  let last: string | null = null;
  for (const m of text.matchAll(TOKEN)) {
    const g = m.groups!;
    const a = Number(g.a);
    const b = g.b ? Number(g.b) : a;
    if (!(a > 0) || b < a) continue;
    let path: string | null;
    if (g.path) {
      // times like 12:30 or plain numbers are not citations
      if (/^\d+$/.test(g.path)) continue;
      path = resolvePath(g.path, ctx, last);
      if (!path) continue;
    } else {
      // continuation ":N" — only right after a citation (preceded by space, comma, ;, ( or start)
      const before = text.slice(Math.max(0, m.index! - 2), m.index!);
      if (!last || !/(^|[\s,;(`]|, )$/.test(before)) continue;
      path = last;
    }
    last = path;
    const prev = out[out.length - 1];
    if (prev && prev.path === path && !g.path) {
      prev.ranges.push([a, b]);
      prev.text += m[0];
    } else {
      out.push({ path, ranges: [[a, b]], text: m[0] });
    }
  }
  return out;
}

/** Merge citations of the same file (ranges sorted, overlapping merged). */
export function mergeByFile(cites: Citation[]): Map<string, [number, number][]> {
  const map = new Map<string, [number, number][]>();
  for (const c of cites) {
    const list = map.get(c.path) ?? [];
    list.push(...c.ranges.map((r) => [r[0], r[1]] as [number, number]));
    map.set(c.path, list);
  }
  for (const [k, list] of map) {
    list.sort((x, y) => x[0] - y[0]);
    const merged: [number, number][] = [];
    for (const r of list) {
      const p = merged[merged.length - 1];
      if (p && r[0] <= p[1] + 1) p[1] = Math.max(p[1], r[1]);
      else merged.push([r[0], r[1]]);
    }
    map.set(k, merged);
  }
  return map;
}
