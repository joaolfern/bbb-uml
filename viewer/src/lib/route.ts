// Hash routing (design §6, §7.5): one canonical hash per view.
import { useEffect, useState, useCallback } from 'react';
import { ARCH_TABS, type Route, type ArchTab, type Via } from '../types.ts';
import { data, groupById, groupOfModule } from '../data.ts';

/** The tab shown for #/architecture: the first tab, Subsystems (one card per running process). */
export const DEFAULT_TAB: ArchTab = 'subsystems';
export const ARCH_TAB_NAMES: Record<ArchTab, string> = {
  deployment: 'Deployment', subsystems: 'Subsystems', communication: 'Communication', 'code-layers': 'Code layers',
};

export function parseHash(hash: string): Route | null {
  const h = hash.replace(/^#\/?/, '');
  const [pathPart, query = ''] = h.split('?');
  const q = new URLSearchParams(query);
  const seg = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  if (seg.length === 0 || seg[0] === 'architecture') {
    if (seg[1] && !ARCH_TABS.includes(seg[1] as ArchTab)) return null;
    const tab: ArchTab = (seg[1] as ArchTab | undefined) ?? DEFAULT_TAB;
    const scenario = q.get('scenario') ?? undefined;
    if (scenario && !data.manifest.diagrams.some((d) => d.id === scenario && d.level === 'architecture' && d.tab === 'scenario')) return null;
    return { level: 'architecture', tab, select: q.get('select') ?? undefined, kind: q.get('kind') ?? undefined, labels: q.get('labels') === '1' || undefined, scenario };
  }
  if (seg[0] === 'design') {
    if (seg[1]) {
      if (!data.design[seg[1]]) return null;
      return { level: 'design', diagram: seg[1], via: viaOf(q) };
    }
    const module = q.get('module') ?? undefined;
    if (module && !data.manifest.modules.some((m) => m.id === module)) return null;
    let subsystem = q.get('subsystem') ?? undefined;
    if (subsystem && !groupById(subsystem)) return null;
    // a module alone (older links, code-layer hotspots) opens the subsystem it runs in
    if (module && !subsystem) subsystem = groupOfModule(module)?.id;
    const pattern = q.get('pattern') ?? undefined;
    if (pattern && !data.manifest.patterns.includes(pattern)) return null;
    if (pattern) return { level: 'design', by: 'pattern', pattern };
    return { level: 'design', by: q.get('by') === 'pattern' ? 'pattern' : q.get('by') === 'coverage' ? 'coverage' : 'subsystem', subsystem, module };
  }
  if (seg[0] === 'about') return { level: 'about' };
  if (seg[0] === 'prompts') {
    return { level: 'prompts', session: seg[1] };
  }
  if (seg[0] === 'skills') {
    if (seg[1] && !data.skills.some((k) => k.name === seg[1])) return null;
    return { level: 'skills', skill: seg[1] };
  }
  if (seg[0] === 'code' && seg[1]) {
    if (!data.design[seg[1]]) return null;
    const step = q.get('step');
    return { level: 'code', diagram: seg[1], step: step && Number.isFinite(Number(step)) ? Math.trunc(Number(step)) : undefined, cite: q.get('cite') ?? undefined, via: viaOf(q) };
  }
  return null;
}

const viaOf = (q: URLSearchParams): Via | undefined => (q.get('via') === 'pattern' ? 'pattern' : undefined);

export function formatRoute(r: Route): string {
  const q = new URLSearchParams();
  if (r.level === 'architecture') {
    if (r.select) q.set('select', r.select);
    if (r.kind) q.set('kind', r.kind);
    if (r.labels) q.set('labels', '1');
    if (r.scenario) q.set('scenario', r.scenario);
    const qs = q.toString();
    return `#/architecture${r.tab === DEFAULT_TAB ? '' : '/' + r.tab}${qs ? '?' + qs : ''}`;
  }
  if (r.level === 'about') return '#/about';
  if (r.level === 'prompts') return `#/prompts${r.session ? '/' + encodeURIComponent(r.session) : ''}`;
  if (r.level === 'skills') return `#/skills${r.skill ? '/' + encodeURIComponent(r.skill) : ''}`;
  if (r.level === 'design') {
    if (r.diagram) return `#/design/${encodeURIComponent(r.diagram)}${r.via ? '?via=' + r.via : ''}`;
    if (r.by === 'pattern' || r.by === 'coverage') q.set('by', r.by);
    if (r.subsystem) q.set('subsystem', r.subsystem);
    if (r.module) q.set('module', r.module);
    if (r.pattern) q.set('pattern', r.pattern);
    const qs = q.toString();
    return `#/design${qs ? '?' + qs : ''}`;
  }
  if (r.via) q.set('via', r.via);
  if (r.step) q.set('step', String(r.step));
  if (r.cite) q.set('cite', r.cite);
  const qs = q.toString();
  return `#/code/${encodeURIComponent(r.diagram)}${qs ? '?' + qs : ''}`;
}

export function useHashRoute(): { route: Route; navigate: (r: Route, replace?: boolean) => void; unknown: boolean } {
  const read = () => {
    const r = parseHash(window.location.hash);
    return { route: r ?? ({ level: 'architecture', tab: DEFAULT_TAB } as Route), unknown: r === null && window.location.hash.length > 2 };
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
export const lastArch: { current: Route } = { current: { level: 'architecture', tab: DEFAULT_TAB } };

export interface Crumb { label: string; route: Route; level: Route['level'] }
export function canonicalPath(r: Route): Crumb[] {
  const arch: Crumb = { label: 'Architecture', route: lastArch.current, level: 'architecture' };
  if (r.level === 'architecture') {
    return [{ ...arch, route: r }, ...(r.tab !== DEFAULT_TAB ? [{ label: ARCH_TAB_NAMES[r.tab], route: r, level: 'architecture' as const }] : [])];
  }
  if (r.level === 'about') return [{ label: 'About', route: r, level: 'about' }];
  if (r.level === 'prompts') {
    const m: Crumb = { label: 'Prompts', route: { level: 'prompts' }, level: 'prompts' };
    return r.session ? [m, { label: r.session, route: r, level: 'prompts' }] : [m];
  }
  if (r.level === 'skills') {
    const m: Crumb = { label: 'Skills', route: { level: 'skills' }, level: 'skills' };
    return r.skill ? [m, { label: r.skill, route: r, level: 'skills' }] : [m];
  }
  if (r.level === 'design' && !r.diagram) {
    const filtered = r.subsystem ?? r.pattern;
    const c: Crumb[] = [arch, { label: 'Design', route: filtered ? { level: 'design', by: r.by! } : r, level: 'design' }];
    if (r.subsystem) c.push({ label: groupById(r.subsystem)?.label ?? r.subsystem, route: r, level: 'design' });
    if (r.pattern) c.push({ label: PATTERN_NAMES[r.pattern] ?? r.pattern, route: r, level: 'design' });
    return c;
  }
  // a diagram is reached through its module (default) or through its pattern (via=pattern)
  const id = r.diagram!;
  const d = data.manifest.diagrams.find((x) => x.id === id);
  const dd = d && d.level === 'design' ? d : undefined;
  const byPattern = r.via === 'pattern' && !!dd;
  const c: Crumb[] = byPattern
    ? [arch, { label: 'Design', route: { level: 'design', by: 'pattern' }, level: 'design' },
      { label: PATTERN_NAMES[dd.pattern] ?? dd.pattern, route: { level: 'design', by: 'pattern', pattern: dd.pattern }, level: 'design' },
      { label: `${dd.central}${dd.role === 'rejected' ? ' (rejected)' : ''}`, route: { level: 'design', diagram: id, via: r.via }, level: 'design' }]
    : [arch, { label: 'Design', route: { level: 'design', by: 'subsystem' }, level: 'design' },
      { label: groupOfModule(dd?.module ?? '')?.label ?? dd?.module ?? '', route: designRouteForModule(dd?.module ?? ''), level: 'design' },
      { label: diagramTitle(id), route: { level: 'design', diagram: id }, level: 'design' }];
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

/** Where an architecture diagram is shown: its tab, or the Communication tab for a traced scenario. */
export function archRouteOf(d: { id: string; tab: ArchTab | 'scenario' }): Route {
  return d.tab === 'scenario' ? { level: 'architecture', tab: 'communication', scenario: d.id } : { level: 'architecture', tab: d.tab };
}

/** The Design index opened on the subsystem that runs a code module, with that module highlighted. */
export function designRouteForModule(module: string): Route {
  return { level: 'design', by: 'subsystem', subsystem: groupOfModule(module)?.id, module };
}
