// Find (R-10) and keyboard shortcuts (R-11) dialogs.
import { Dialog, VisuallyHidden } from 'radix-ui';
import { useMemo, useState } from 'react';
import type { Route } from '../types.ts';
import { data, designEntries, subsystemGroups } from '../data.ts';
import { PATTERN_NAMES, diagramTitle, designRouteForModule, archRouteOf } from '../lib/route.ts';
import { Kbd } from './ui.tsx';

const container = () => document.getElementById('app-root') ?? undefined;

interface Item { label: string; sub: string; route: Route; keys: string }
function items(): Item[] {
  const out: Item[] = [];
  for (const d of designEntries) out.push({ label: diagramTitle(d.id), sub: `design diagram · ${d.module}`, route: { level: 'design', diagram: d.id }, keys: `${d.id} ${d.central} ${d.pattern} ${PATTERN_NAMES[d.pattern]} ${d.module}` });
  for (const m of data.manifest.modules) out.push({ label: m.label, sub: 'code module', route: designRouteForModule(m.id), keys: m.id });
  for (const g of subsystemGroups) out.push({ label: g.label, sub: g.process ? 'subsystem' : 'code module (no running process)', route: { level: 'design', by: 'subsystem', subsystem: g.id }, keys: `${g.id} ${g.modules.join(' ')}` });
  for (const p of data.manifest.patterns) out.push({ label: PATTERN_NAMES[p], sub: 'pattern', route: { level: 'design', by: 'pattern', pattern: p }, keys: `${p} ${PATTERN_NAMES[p]}` });
  for (const n of data.comm.nodes) out.push({ label: n.label, sub: n.kind === 'channel' ? 'Redis channel' : n.kind, route: { level: 'architecture', tab: 'communication', select: n.alias }, keys: `${n.alias} ${n.label}` });
  for (const d of data.manifest.diagrams) if (d.level === 'architecture') out.push({ label: d.title, sub: d.tab === 'scenario' ? 'scenario (Communication)' : 'architecture view', route: archRouteOf(d), keys: `${d.id} ${d.description}` });
  for (const k of data.skills) out.push({ label: k.name, sub: 'skill', route: { level: 'skills', skill: k.name }, keys: k.description });
  return out;
}

export function FindDialog({ open, onOpenChange, navigate }: { open: boolean; onOpenChange: (o: boolean) => void; navigate: (r: Route) => void }) {
  const all = useMemo(items, []);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const res = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return all.slice(0, 12);
    return all.filter((i) => (i.label + ' ' + i.keys).toLowerCase().includes(t)).slice(0, 30);
  }, [q, all]);
  const choose = (i: Item) => { onOpenChange(false); setQ(''); navigate(i.route); };
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setQ(''); }}>
      <Dialog.Portal container={container()}>
        <Dialog.Overlay className="fixed inset-0 bg-[rgb(15_20_25/.45)] z-40" />
        <Dialog.Content className="fixed left-1/2 top-24 -translate-x-1/2 w-[min(640px,calc(100%-32px))] bg-white rounded-[14px] shadow-[0_24px_64px_rgba(15,20,25,.28)] z-50 overflow-hidden">
          <Dialog.Title className="sr-only">Find a diagram, class, pattern, module or channel</Dialog.Title>
          <VisuallyHidden.Root><Dialog.Description>Type to filter, use the arrow keys to choose, Enter to open.</Dialog.Description></VisuallyHidden.Root>
          <input autoFocus value={q} placeholder="Find a class, pattern, module or channel…" aria-label="Find"
            role="combobox" aria-expanded="true" aria-controls="find-list" aria-activedescendant={res[active] ? `find-${active}` : undefined}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(res.length - 1, a + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === 'Enter' && res[active]) { e.preventDefault(); choose(res[active]); }
            }}
            className="w-full box-border px-5 py-4 text-lg border-0 border-b border-border outline-none font-sans" />
          <ul id="find-list" role="listbox" aria-label="Results" className="list-none m-0 p-2 max-h-[420px] overflow-auto">
            {res.map((r, i) => (
              <li key={i} id={`find-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => choose(r)}
                className={`flex justify-between gap-3 px-3 py-2.5 rounded-lg cursor-pointer ${i === active ? 'bg-[rgb(15_112_215/.10)]' : ''}`}>
                <span className="font-mono text-sm">{r.label}</span><span className="text-xs text-muted">{r.sub}</span>
              </li>
            ))}
            {!res.length && <li className="px-3 py-3 text-sm text-muted">No match.</li>}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const KEYS: [string[], string][] = [
  [['/'], 'Find a class, pattern, module or channel'],
  [['Backspace'], 'Go one level up (also Alt+↑)'],
  [['F'], 'Presentation mode (fullscreen)'],
  [['L'], 'Collapse the level ladder'],
  [['E'], 'Hide / show the side panel'],
  [['+', '−'], 'Zoom the diagram in / out'],
  [['0'], 'Fit the diagram'], [['1'], 'Diagram at 100 %'],
  [['↑', '↓', '←', '→'], 'Pan the diagram'],
  [['←', '→'], 'Previous / next step on the Code level'],
  [['Esc'], 'Clear the selection, close a dialog'],
  [['?'], 'This list'],
];
export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={container()}>
        <Dialog.Overlay className="fixed inset-0 bg-[rgb(15_20_25/.45)] z-40" />
        <Dialog.Content className="fixed left-1/2 top-24 -translate-x-1/2 w-[min(560px,calc(100%-32px))] bg-white rounded-[14px] shadow-[0_24px_64px_rgba(15,20,25,.28)] z-50 p-6">
          <Dialog.Title className="m-0 mb-1 text-xl font-semibold text-bbb-navy">Keyboard shortcuts</Dialog.Title>
          <Dialog.Description className="m-0 mb-4 text-sm text-muted">Shortcuts are ignored while typing in the find box.</Dialog.Description>
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 m-0">
            {KEYS.map(([k, t], i) => (
              <div key={i} className="contents">
                <dt className="flex gap-1">{k.map((x) => <Kbd key={x}>{x}</Kbd>)}</dt><dd className="m-0 text-[15px]">{t}</dd>
              </div>
            ))}
          </dl>
          <Dialog.Close className="mt-5 min-h-10 px-4 rounded-lg bg-bbb-blue text-white font-semibold cursor-pointer border-0">Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
