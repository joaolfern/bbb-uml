// The generated data, imported statically so the page works from file:// (C-3).
import raw from './generated/data.json';
import type { ViewerData, DesignDiagramEntry, ArchDiagramEntry, ArchTab } from './types.ts';

export const data = raw as unknown as ViewerData;

export const designEntries = data.manifest.diagrams.filter((d): d is DesignDiagramEntry => d.level === 'design');
export const archEntry = (tab: 'communication' | 'code-layers') =>
  data.manifest.diagrams.find((d): d is ArchDiagramEntry => d.level === 'architecture' && d.tab === tab)!;
/** The diagram of a tab, if the tab has one (Subsystems has none; Deployment and Flow are optional). */
export const archEntryOf = (tab: ArchTab) =>
  data.manifest.diagrams.find((d): d is ArchDiagramEntry => d.level === 'architecture' && d.tab === tab);
/** Traced runtime flows (sequence diagrams), shown inside the Communication tab. */
export const scenarios = data.manifest.diagrams.filter((d): d is ArchDiagramEntry => d.level === 'architecture' && d.tab === 'scenario');
export const skillOf = (name: string | undefined) => (name ? data.skills.find((k) => k.name === name) : undefined);
export const designEntry = (id: string) => designEntries.find((d) => d.id === id);
export const moduleOf = (id: string) => data.manifest.modules.find((m) => m.id === id);
export const GITHUB = (path: string, line?: number) =>
  `${data.manifest.source.repo}/blob/${data.manifest.source.commit}/${path}${line ? `#L${line}` : ''}`;

/** Design-index groups: the running subsystems of the Communication view (same order), then every
 *  code module that belongs to no running process (e.g. a command-line tool) as its own group. */
export interface SubsystemGroup { id: string; label: string; modules: string[]; process: boolean }
export const subsystemGroups: SubsystemGroup[] = (() => {
  const gs: SubsystemGroup[] = (archEntry('communication').subsystems ?? []).map((s) => ({
    id: s.alias, label: data.comm.nodes.find((n) => n.alias === s.alias)?.label ?? s.alias, modules: s.modules, process: true,
  }));
  const used = new Set(gs.flatMap((g) => g.modules));
  for (const m of data.manifest.modules) if (!used.has(m.id)) gs.push({ id: m.id, label: m.label, modules: [m.id], process: false });
  return gs;
})();
export const groupById = (id: string | undefined) => subsystemGroups.find((g) => g.id === id);
/** The first subsystem whose process contains the module (a shared library is listed under several). */
export const groupOfModule = (m: string) => subsystemGroups.find((g) => g.modules.includes(m));
export const isSharedModule = (m: string) => subsystemGroups.filter((g) => g.modules.includes(m)).length > 1;
