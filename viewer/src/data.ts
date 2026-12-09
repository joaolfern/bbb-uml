// The generated data, imported statically so the page works from file:// (C-3).
import raw from './generated/data.json';
import type { ViewerData, DesignDiagramEntry, ArchDiagramEntry } from './types.ts';

export const data = raw as unknown as ViewerData;

export const designEntries = data.manifest.diagrams.filter((d): d is DesignDiagramEntry => d.level === 'design');
export const archEntry = (tab: 'communication' | 'code-layers') =>
  data.manifest.diagrams.find((d): d is ArchDiagramEntry => d.level === 'architecture' && d.tab === tab)!;
export const designEntry = (id: string) => designEntries.find((d) => d.id === id);
export const moduleOf = (id: string) => data.manifest.modules.find((m) => m.id === id);
export const GITHUB = (path: string, line?: number) =>
  `${data.manifest.source.repo}/blob/${data.manifest.source.commit}/${path}${line ? `#L${line}` : ''}`;
