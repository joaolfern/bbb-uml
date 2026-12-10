// Architecture level: Communication and Code layers tabs (R-20, R-21, design §7.11).
import { Tabs, ToggleGroup } from 'radix-ui';
import { useMemo, type ReactNode } from 'react';
import type { Route, CommEdge, ArchTab } from '../types.ts';
import { data, archEntry, moduleOf } from '../data.ts';
import { DiagramCanvas, ZoomControls, type Geometry, type Box } from './DiagramCanvas.tsx';
import { Caption, Dashed, LangChip } from './ui.tsx';

type ArchRoute = Extract<Route, { level: 'architecture' }>;
const BLUE = '#0F70D7';

function nodeLabel(alias: string) {
  return data.comm.nodes.find((n) => n.alias === alias)?.label ?? alias;
}
const subsystemOf = (alias: string) => archEntry('communication').subsystems?.find((s) => s.alias === alias);

/** Highlight set for the Communication tab (design §7.11 step 4). */
function selection(select: string | undefined, kinds: string[]) {
  let edges: CommEdge[] = [];
  if (select) edges = data.comm.edges.filter((e) => e.from === select || e.to === select);
  if (kinds.length) edges = (select ? edges : data.comm.edges).filter((e) => kinds.includes(e.kind));
  const nodes = new Set<string>();
  if (select) nodes.add(select);
  edges.forEach((e) => { nodes.add(e.from); nodes.add(e.to); });
  return { edges, nodes, any: !!select || kinds.length > 0 };
}

function pad(b: Box, p: number): Box { return { x: b.x - p, y: b.y - p, w: b.w + 2 * p, h: b.h + 2 * p }; }

function CommOverlay({ g, route, onSelect }: { g: Geometry; route: ArchRoute; onSelect: (a: string | undefined) => void }) {
  const kinds = route.kind ? route.kind.split(',') : [];
  const sel = selection(route.select, kinds);
  const [, , W, H] = data.diagrams[archEntry('communication').id].viewBox;
  const boxes = data.comm.nodes.map((n) => ({ n, b: g.box(n.alias, n.label) })).filter((x) => x.b) as { n: typeof data.comm.nodes[number]; b: Box }[];
  const holes = boxes.filter((x) => sel.nodes.has(x.n.alias)).map((x) => pad(x.b, 10));
  // fade: whole diagram minus the highlighted nodes (evenodd holes), drawn below the arrow copies
  const fade = `M0,0 H${W} V${H} H0 Z ` + holes.map((b) => `M${b.x},${b.y} h${b.w} v${b.h} h-${b.w} Z`).join(' ');
  return (
    <g>
      {sel.any && <path d={fade} fill="#ffffff" fillOpacity={0.62} fillRule="evenodd" />}
      {sel.edges.map((e) => {
        const l = g.link(e.id);
        if (!l) return null;
        return (
          <g key={e.id}>
            {l.paths.map((d, i) => <path key={i} d={d} fill="none" stroke={BLUE} strokeWidth={5} />)}
            {l.polygons.map((p, i) => <polygon key={i} points={p} fill={BLUE} stroke={BLUE} strokeWidth={2} />)}
          </g>
        );
      })}
      {holes.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill="rgba(15,112,215,.08)" stroke={BLUE} strokeWidth={5} />)}
      {boxes.map(({ n, b }) => {
        const pressed = route.select === n.alias;
        const p = pad(b, 6);
        return (
          <rect
            key={n.alias} x={p.x} y={p.y} width={p.w} height={p.h} rx={6}
            role="button" tabIndex={0} aria-pressed={pressed}
            aria-label={`${n.label} (${n.kind}) — ${pressed ? 'clear selection' : 'show its connections'}`}
            className="hot cursor-pointer outline-none [&:hover]:fill-[rgba(15,112,215,.10)] [&:focus-visible]:stroke-[#0F70D7]"
            style={{ pointerEvents: 'all' }} fill="transparent" stroke="transparent" strokeWidth={6}
            onClick={(ev) => { ev.stopPropagation(); onSelect(pressed ? undefined : n.alias); }}
            onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSelect(pressed ? undefined : n.alias); } }}
          />
        );
      })}
    </g>
  );
}

function LayersOverlay({ g, route, navigate, scale }: { g: Geometry; route: ArchRoute; navigate: (r: Route) => void; scale: number }) {
  const entry = archEntry('code-layers');
  const sub = route.select ? subsystemOf(route.select) : undefined;
  const focus = sub?.focus ?? [];
  return (
    <g>
      {focus.map((a) => {
        const b = g.box(a, data.diagrams[entry.id].labels[a]);
        if (!b) return null;
        const p = pad(b, 4);
        return <rect key={`f-${a}`} x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill="rgba(40,50,116,.14)" stroke="rgba(40,50,116,.65)" strokeWidth={3} />;
      })}
      {(entry.hotspots ?? []).map((h) => {
        const b = g.box(h.alias, h.label ?? data.diagrams[entry.id].labels[h.alias]);
        if (!b) return null;
        const label = h.label ?? data.diagrams[entry.id].labels[h.alias];
        const go = () => navigate({ level: 'design', by: 'module', module: h.to.module });
        return (
          <g key={h.alias}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={4} role="link" tabIndex={0}
              aria-label={`${label} — open the design patterns of ${h.to.module}`}
              className="cursor-pointer outline-none [&:hover]:fill-[rgba(15,112,215,.12)] [&:focus-visible]:stroke-[#0F70D7] [&:hover]:stroke-[#0F70D7]"
              style={{ pointerEvents: 'all' }} fill="transparent" stroke="transparent" strokeWidth={3}
              onClick={(e) => { e.stopPropagation(); go(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}>
              <title>{`${label} → design patterns of ${h.to.module}`}</title>
            </rect>
            <g transform={`translate(${b.x + b.w - 2} ${b.y - 4}) scale(${Math.max(1, 0.6 / scale)})`} aria-hidden="true" style={{ pointerEvents: 'none' }}>
              <circle r={11} fill={BLUE} />
              <path d="M0 -5 V4 M-4 0 L0 4 L4 0" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

function KindFilter({ route, navigate }: { route: ArchRoute; navigate: (r: Route) => void }) {
  const kinds = archEntry('communication').connectionKinds ?? [];
  const value = route.kind ? route.kind.split(',') : [];
  return (
    <div className="flex flex-wrap items-center gap-3 px-4.5 py-3 border-b border-border">
      <Caption>Connection kinds</Caption>
      <ToggleGroup.Root type="multiple" aria-label="Connection kinds" value={value} className="flex flex-wrap gap-2"
        onValueChange={(v) => navigate({ ...route, select: undefined, kind: v.length ? v.join(',') : undefined })}>
        {kinds.map((k) => {
          const n = data.comm.edges.filter((e) => e.kind === k.id).length;
          return (
            <ToggleGroup.Item key={k.id} value={k.id}
              className="inline-flex items-center gap-2 min-h-9 px-3 border rounded-full text-sm cursor-pointer bg-white text-text border-border-2 data-[state=on]:bg-bbb-blue data-[state=on]:text-white data-[state=on]:border-bbb-blue">
              {k.label}<span className="font-mono text-[11px] opacity-80">{n}</span>
            </ToggleGroup.Item>
          );
        })}
      </ToggleGroup.Root>
    </div>
  );
}

function EndButton({ alias, onSelect }: { alias: string; onSelect: (a: string) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onSelect(alias)}
        className="w-full flex justify-between items-center gap-2 min-h-10 px-2 rounded-lg font-mono text-sm text-link text-left cursor-pointer hover:bg-panel-2">
        {nodeLabel(alias)}
      </button>
    </li>
  );
}

function grouped(edges: CommEdge[], self: string) {
  const out = new Map<string, { label: string; dir: 'out' | 'in'; ends: string[] }>();
  for (const e of edges) {
    const dir = e.from === self ? 'out' : 'in';
    const key = `${dir}:${e.label}`;
    const g = out.get(key) ?? { label: e.label, dir, ends: [] };
    g.ends.push(dir === 'out' ? e.to : e.from);
    out.set(key, g);
  }
  return [...out.values()];
}

function ModuleLinks({ modules, navigate }: { modules: string[]; navigate: (r: Route) => void }) {
  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-1">
      {modules.map((m) => (
        <li key={m} className="flex flex-wrap items-center justify-between gap-2">
          <a href={`#/design?module=${m}`} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'module', module: m }); }}
            className="inline-flex items-center min-h-9 font-mono text-sm no-underline">{m} →</a>
          <span className="flex gap-1">{moduleOf(m)?.languages.slice(0, 2).map((l) => <LangChip key={l} lang={l} small />)}</span>
        </li>
      ))}
    </ul>
  );
}

function SidePanel({ route, navigate, tab }: { route: ArchRoute; navigate: (r: Route) => void; tab: ArchTab }) {
  const select = route.select;
  const onSelect = (a: string) => navigate({ ...route, select: a, kind: undefined });
  const node = data.comm.nodes.find((n) => n.alias === select);
  const sub = select ? subsystemOf(select) : undefined;
  let body: ReactNode;
  const kinds = route.kind ? route.kind.split(',') : [];
  if (!node && kinds.length && tab === 'communication') {
    const defs = (archEntry('communication').connectionKinds ?? []).filter((k) => kinds.includes(k.id));
    const edges = data.comm.edges.filter((e) => kinds.includes(e.kind));
    body = (
      <>
        <div className="flex justify-between items-center gap-2">
          <Caption>Connection kind</Caption>
          <button type="button" onClick={() => navigate({ ...route, kind: undefined })}
            className="min-h-8 px-2.5 border border-border rounded-lg bg-white text-[13px] text-muted cursor-pointer">Clear <span className="font-mono text-[11px]">Esc</span></button>
        </div>
        <h2 className="m-0 text-xl font-semibold text-bbb-navy">{defs.map((k) => k.label).join(' · ')}</h2>
        <Dashed />
        <Caption>Arrows · {edges.length}</Caption>
        <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
          {edges.map((e) => (
            <li key={e.id} className="text-sm leading-snug">
              <button type="button" className="font-mono text-link cursor-pointer bg-transparent border-0 p-0" onClick={() => onSelect(e.from)}>{nodeLabel(e.from)}</button>
              <span className="text-muted"> {e.label} → </span>
              <button type="button" className="font-mono text-link cursor-pointer bg-transparent border-0 p-0" onClick={() => onSelect(e.to)}>{nodeLabel(e.to)}</button>
            </li>
          ))}
        </ul>
      </>
    );
  } else if (!node) {
    const entry = archEntry(tab);
    body = (
      <>
        <Caption>{tab === 'communication' ? 'Communication' : 'Code layers'}</Caption>
        <h2 className="m-0 text-[22px] font-semibold text-bbb-navy">{tab === 'communication' ? 'Running subsystems and their channels' : 'Core-JVM source roots in layers'}</h2>
        <p className="m-0 text-[15px] leading-normal text-muted">{entry.description}</p>
        <Dashed />
        <p className="m-0 text-sm text-muted">
          {tab === 'communication'
            ? 'Select a subsystem or a Redis channel to see what it talks to, or switch on a connection kind.'
            : 'Select a subsystem on the Communication tab to highlight its source roots here. Click a source root to see the design patterns of its module.'}
        </p>
      </>
    );
  } else {
    const edges = data.comm.edges.filter((e) => e.from === node.alias || e.to === node.alias);
    body = (
      <>
        <div className="flex justify-between items-center gap-2">
          <Caption>{node.kind === 'channel' ? 'Channel · Redis' : node.kind === 'external' ? 'External software' : 'Subsystem'}</Caption>
          <button type="button" onClick={() => navigate({ ...route, select: undefined })}
            className="min-h-8 px-2.5 border border-border rounded-lg bg-white text-[13px] text-muted cursor-pointer">Clear <span className="font-mono text-[11px]">Esc</span></button>
        </div>
        <h2 className={`m-0 text-xl font-semibold text-bbb-navy ${node.kind === 'channel' ? 'font-mono break-words' : ''}`}>{node.label}</h2>
        {tab === 'code-layers' && (
          sub && sub.focus.length
            ? <p className="m-0 text-sm text-muted">{sub.focus.length} Core-JVM source roots highlighted.</p>
            : <p className="m-0 text-sm text-muted bg-panel-2 rounded-lg px-3 py-2">Code layers cover Core-JVM only.</p>
        )}
        {tab === 'communication' && (
          <>
            <Dashed />
            {grouped(edges, node.alias).map((g) => (
              <div key={g.dir + g.label} className="flex flex-col gap-1">
                <Caption>{g.dir === 'out' ? `${g.label} →` : `← ${g.label}`} · {g.ends.length}</Caption>
                <ul className="list-none m-0 p-0 flex flex-col">{g.ends.map((a) => <EndButton key={a} alias={a} onSelect={onSelect} />)}</ul>
              </div>
            ))}
            {!edges.length && <p className="m-0 text-sm text-muted">No arrows in the diagram.</p>}
          </>
        )}
        {sub && sub.modules.length > 0 && (
          <>
            <Dashed />
            <Caption>Code modules · {sub.modules.length} — design patterns</Caption>
            <ModuleLinks modules={sub.modules} navigate={navigate} />
            {tab === 'communication' && sub.focus.length > 0 && (
              <button type="button" onClick={() => navigate({ ...route, tab: 'code-layers' })}
                className="self-start min-h-10 px-3.5 rounded-lg bg-bbb-blue text-white font-semibold text-sm cursor-pointer">Show code layers</button>
            )}
          </>
        )}
      </>
    );
  }
  return (
    <aside aria-label="Selection" className="side-panel sticky-col flex-[1_1_320px] max-w-[400px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-5 flex flex-col gap-3.5 self-start">
      {body}
    </aside>
  );
}

export function ArchitectureView({ route, navigate }: { route: ArchRoute; navigate: (r: Route) => void }) {
  const comm = archEntry('communication');
  const layers = archEntry('code-layers');
  const onSelect = (a: string | undefined) => navigate({ ...route, select: a, kind: undefined });
  const tabTrigger = 'inline-flex items-center min-h-10 px-4 rounded-lg text-[15px] text-muted cursor-pointer data-[state=active]:bg-white data-[state=active]:text-bbb-navy data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_2px_rgba(15,20,25,.08)]';
  const kindsKey = useMemo(() => route.kind ?? '', [route.kind]);
  return (
    <Tabs.Root value={route.tab} onValueChange={(v) => navigate({ ...route, tab: v as ArchTab })} className="contents">
      <section className="sticky-col fill-col flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card overflow-hidden">
        {(['communication', 'code-layers'] as const).map((tab) => (
          <Tabs.Content key={tab} value={tab} className="canvas-frame flex flex-col outline-none">
            <DiagramCanvas
              id={tab === 'communication' ? comm.id : layers.id}
              toolbar={(z) => (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3 border-b border-border">
                    <Tabs.List aria-label="Architecture views" className="inline-flex gap-1 p-1 rounded-[10px] bg-panel-2 border border-border">
                      <Tabs.Trigger value="communication" className={tabTrigger}>Communication</Tabs.Trigger>
                      <Tabs.Trigger value="code-layers" className={tabTrigger}>Code layers</Tabs.Trigger>
                    </Tabs.List>
                    <ZoomControls {...z} />
                  </div>
                  {tab === 'communication' && <KindFilter route={route} navigate={navigate} />}
                  {tab === 'code-layers' && route.select && (
                    <div className="px-4.5 py-2.5 border-b border-border bg-[#f7f8fb] text-sm text-muted">
                      Selected subsystem <strong className="text-bbb-navy">{nodeLabel(route.select)}</strong>
                      {subsystemOf(route.select)?.focus.length ? ': its Core-JVM source roots are highlighted.' : ': code layers cover Core-JVM only.'}
                    </div>
                  )}
                </>
              )}
              overlay={(g, scale) => tab === 'communication'
                ? <CommOverlay key={kindsKey + (route.select ?? '')} g={g} route={route} onSelect={onSelect} />
                : <LayersOverlay g={g} route={route} navigate={navigate} scale={scale} />}
              onBaseClick={tab === 'communication' ? () => route.select && onSelect(undefined) : undefined}
            />
          </Tabs.Content>
        ))}
      </section>
      <SidePanel route={route} navigate={navigate} tab={route.tab} />
    </Tabs.Root>
  );
}
