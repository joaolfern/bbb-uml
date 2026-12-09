// Hash routing (design §6, §7.5): one canonical hash per view.
import { useEffect, useState, useCallback } from 'react';
import type { Route, ArchTab } from '../types.ts';
import { data } from '../data.ts';

export function parseHash(hash: string): Route | null {
  const h = hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = h.split('?');
  const q = new URLSearchParams(query);
  const seg = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  if (seg.length === 0 || seg[0] === 'architecture') {
    const tab: ArchTab = seg[1] === 'code-layers' ? 'code-layers' : 'communication';
    if (seg[1] && seg[1] !== 'code-layers' && seg[1] !== 'communication') return null;
    return { level: 'architecture', tab, select: q.get('select') ?? undefined, kind: q.get('kind') ?? undefined };
  }
  if (seg[0] === 'design') {
    if (seg[1]) {
      if (!data.design[seg[1]]) return null;
      return { level: 'design', diagram: seg[1] };
    }
    const module = q.get('module') ?? undefined;
    if (module && !data.manifest.modules.some((m) => m.id === module)) return null;
    return { level: 'design', by: q.get('by') === 'pattern' ? 'pattern' : 'module', module };
  }
  if (seg[0] === 'code' && seg[1]) {
    if (!data.design[seg[1]]) return null;
    const step = q.get('step');
    return { level: 'code', diagram: seg[1], step: step && Number.isFinite(Number(step)) ? Math.trunc(Number(step)) : undefined, cite: q.get('cite') ?? undefined };
  }
  return null;
}

export function formatRoute(r: Route): string {
  const q = new URLSearchParams();
  if (r.level === 'architecture') {
    if (r.select) q.set('select', r.select);
    if (r.kind) q.set('kind', r.kind);
    const qs = q.toString();
    return `#/architecture${r.tab === 'code-layers' ? '/code-layers' : ''}${qs ? '?' + qs : ''}`;
  }
  if (r.level === 'design') {
    if (r.diagram) return `#/design/${encodeURIComponent(r.diagram)}`;
    if (r.by === 'pattern') q.set('by', 'pattern');
    if (r.module) q.set('module', r.module);
    const qs = q.toString();
    return `#/design${qs ? '?' + qs : ''}`;
  }
  if (r.step) q.set('step', String(r.step));
  if (r.cite) q.set('cite', r.cite);
  const qs = q.toString();
  return `#/code/${encodeURIComponent(r.diagram)}${qs ? '?' + qs : ''}`;
}

export function useHashRoute(): { route: Route; navigate: (r: Route, replace?: boolean) => void; unknown: boolean } {
  const read = () => {
    const r = parseHash(window.location.hash);
    return { route: r ?? ({ level: 'architecture', tab: 'communication' } as Route), unknown: r === null && window.location.hash.length > 2 };
  };
  const [state, setState] = useState(read);
  useEffect(() => {
    const on = () => setState(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const navigate = useCallback((r: Route, replace = false) => {
    const h = formatRoute(r);
    if (replace) { history.replaceState(null, '', h); setState({ route: r, unknown: false }); }
    else if (window.location.hash !== h) window.location.hash = h;
  }, []);
  return { route: state.route, navigate, unknown: state.unknown };
}

/** Breadcrumb path (R-4.1, §4.1): built from the route alone, so links and clicks agree. */
/** The Architecture view the reader left (tab + selection), so going up restores it (F11). */
export const lastArch: { current: Route } = { current: { level: 'architecture', tab: 'communication' } };

export interface Crumb { label: string; route: Route; level: Route['level'] }
export function canonicalPath(r: Route): Crumb[] {
  const arch: Crumb = { label: 'Architecture', route: lastArch.current, level: 'architecture' };
  if (r.level === 'architecture') {
    return [{ ...arch, route: r }, ...(r.tab === 'code-layers' ? [{ label: 'Code layers', route: r, level: 'architecture' as const }] : [])];
  }
  const designIdx: Crumb = { label: 'Design', route: { level: 'design', by: 'module' }, level: 'design' };
  if (r.level === 'design' && !r.diagram) {
    const c = [arch, { ...designIdx, route: r.module ? { level: 'design', by: r.by } as Route : r }];
    if (r.module) c.push({ label: r.module, route: r, level: 'design' });
    return c;
  }
  const id = r.diagram!;
  const d = data.manifest.diagrams.find((x) => x.id === id);
  const mod = d && d.level === 'design' ? d.module : '';
  const name = diagramTitle(id);
  const c: Crumb[] = [arch, designIdx, { label: mod, route: { level: 'design', by: 'module', module: mod }, level: 'design' },
    { label: name, route: { level: 'design', diagram: id }, level: 'design' }];
  if (r.level === 'code') c.push({ label: 'Code', route: r, level: 'code' });
  return c;
}

export const PATTERN_NAMES: Record<string, string> = {
  facade: 'Facade', 'factory-method': 'Factory Method', singleton: 'Singleton', strategy: 'Strategy', observer: 'Observer',
  adapter: 'Adapter', state: 'State', 'chain-of-responsibility': 'Chain of Responsibility', composite: 'Composite',
};

export function diagramTitle(id: string): string {
  const d = data.manifest.diagrams.find((x) => x.id === id);
  if (!d || d.level !== 'design') return id;
  return `${PATTERN_NAMES[d.pattern] ?? d.pattern}${d.role === 'rejected' ? ' (rejected)' : ''}: ${d.central}`;
}
