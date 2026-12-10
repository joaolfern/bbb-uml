// Architecture level: Subsystems, Deployment, Communication (with traced scenarios) and Code layers tabs
// (R-20, R-21, design §7.11; Deployment, Subsystems and Flow added 2026-12-10).
import { Collapsible, Tabs, ToggleGroup } from 'radix-ui';
import { useMemo, type ReactNode } from 'react';
import { ARCH_TABS, type Route, type CommEdge, type ArchTab, type LangId } from '../types.ts';
import { data, archEntry, archEntryOf, moduleOf, skillOf, scenarios } from '../data.ts';
import { ARCH_TAB_NAMES, PATTERN_NAMES, designRouteForModule, formatRoute } from '../lib/route.ts';
import { DiagramCanvas, ZoomControls, type Geometry, type Box } from './DiagramCanvas.tsx';
import { Markdown } from './CodePage.tsx';
import { Caption, Dashed, LangChip } from './ui.tsx';

type ArchRoute = Extract<Route, { level: 'architecture' }>;
const BLUE = '#0F70D7';

function nodeLabel(alias: string) {
  return data.comm.nodes.find((n) => n.alias === alias)?.label ?? alias;
}
/** The communication diagram shown: the unlabeled rendering by default, the source diagram with labels on request. */
const PLAIN = (id: string) => `${id}--plain`;
const commShown = (route: ArchRoute) => {
  const id = archEntry('communication').id;
  return route.labels || !data.diagrams[PLAIN(id)] ? id : PLAIN(id);
};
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
  const shown = commShown(route);
  const plain = shown !== archEntry('communication').id;
  const [, , W, H] = data.diagrams[shown].viewBox;
  const boxes = data.comm.nodes.map((n) => ({ n, b: g.box(n.alias, n.label) })).filter((x) => x.b) as { n: typeof data.comm.nodes[number]; b: Box }[];
  const holes = boxes.filter((x) => sel.nodes.has(x.n.alias)).map((x) => pad(x.b, 10));
  // fade: whole diagram minus the highlighted nodes (evenodd holes), drawn below the arrow copies
  const fade = `M0,0 H${W} V${H} H0 Z ` + holes.map((b) => `M${b.x},${b.y} h${b.w} v${b.h} h-${b.w} Z`).join(' ');
  return (
    <g>
      {sel.any && <path d={fade} fill="#ffffff" fillOpacity={0.62} fillRule="evenodd" />}
      {sel.edges.map((e) => {
        const l = g.link(plain ? e.plainId ?? e.id : e.id);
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
        const go = () => navigate(designRouteForModule(h.to.module));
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

function KindFilter({ route, navigate }: { route: ArchRoute; navigate: (r: Route, replace?: boolean) => void }) {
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
      <label className="ml-auto inline-flex items-center gap-2 min-h-9 text-[13px] text-muted cursor-pointer select-none">
        <input type="checkbox" checked={!!route.labels} className="accent-bbb-blue w-4 h-4 cursor-pointer"
          onChange={(e) => navigate({ ...route, labels: e.target.checked || undefined }, true)} />
        Show labels
      </label>
    </div>
  );
}

/** One connection of the selected element: the element at the other end, and how they are connected. */
function EndButton({ alias, how, onSelect }: { alias: string; how: string; onSelect: (a: string) => void }) {
  return (
    <li>
      <button type="button" onClick={() => onSelect(alias)}
        className="w-full flex flex-col items-start gap-0.5 min-h-10 px-2 py-1.5 rounded-lg text-left cursor-pointer hover:bg-panel-2">
        <span className="font-mono text-sm text-link break-all">{nodeLabel(alias)}</span>
        <span className="text-xs text-muted">{how}</span>
      </button>
    </li>
  );
}

/** The selected element's dependencies (UML): what it uses, and what uses it. */
function connections(edges: CommEdge[], self: string) {
  const uses = edges.filter((e) => e.from === self).map((e) => ({ alias: e.to, how: e.label }));
  const usedBy = edges.filter((e) => e.to === self).map((e) => ({ alias: e.from, how: e.label }));
  return { uses, usedBy };
}

function ModuleLinks({ modules, navigate }: { modules: string[]; navigate: (r: Route) => void }) {
  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-1">
      {modules.map((m) => (
        <li key={m} className="flex flex-wrap items-center justify-between gap-2">
          <a href={formatRoute(designRouteForModule(m))} onClick={(e) => { e.preventDefault(); navigate(designRouteForModule(m)); }}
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
    body = <ViewIntro route={route} tab={tab} navigate={navigate} />;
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
        {sub?.description && <p className="m-0 text-sm leading-normal text-muted">{sub.description}</p>}
        {tab === 'code-layers' && (
          sub && sub.focus.length
            ? <p className="m-0 text-sm text-muted">{sub.focus.length} Core-JVM source roots highlighted.</p>
            : <p className="m-0 text-sm text-muted bg-panel-2 rounded-lg px-3 py-2">Code layers cover Core-JVM only.</p>
        )}
        {(tab === 'communication' || tab === 'subsystems') && (
          <>
            <Dashed />
            {(() => {
              const { uses, usedBy } = connections(edges, node.alias);
              return [['Uses', uses], ['Used by', usedBy]].filter(([, l]) => (l as unknown[]).length).map(([title, list]) => {
                const l = list as { alias: string; how: string }[];
                return (
                  <div key={title as string} className="flex flex-col gap-1">
                    <Caption>{title as string} ({l.length})</Caption>
                    <ul className="list-none m-0 p-0 flex flex-col">{l.map((x, i) => <EndButton key={x.alias + i} alias={x.alias} how={x.how} onSelect={onSelect} />)}</ul>
                  </div>
                );
              });
            })()}
            {!edges.length && <p className="m-0 text-sm text-muted">No arrows in the diagram.</p>}
          </>
        )}
        {sub && sub.modules.length > 0 && (
          <>
            <Dashed />
            <Caption>Its code modules ({sub.modules.length}): design patterns</Caption>
            <ModuleLinks modules={sub.modules} navigate={navigate} />
            {tab === 'subsystems' && (
              <button type="button" onClick={() => navigate({ ...route, tab: 'communication' })}
                className="inline-flex items-center gap-1.5 self-start min-h-9 px-3 border border-border-2 rounded-lg bg-white text-sm font-medium text-link whitespace-nowrap cursor-pointer hover:border-bbb-blue">Open in Communication →</button>
            )}
            {tab === 'communication' && sub.focus.length > 0 && (
              <button type="button" onClick={() => navigate({ ...route, tab: 'code-layers' })}
                className="inline-flex items-center gap-1.5 self-start min-h-9 px-3 border border-border-2 rounded-lg bg-white text-sm font-medium text-link whitespace-nowrap cursor-pointer hover:border-bbb-blue">Open in Code layers →</button>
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

const INTRO: Record<ArchTab, { title: string; hint: string }> = {
  deployment: {
    title: 'What runs where',
    hint: 'The macro view of one server: each box is a running process inside its runtime, and each line is the protocol between two of them. The Communication tab opens the channels inside Redis.',
  },
  subsystems: {
    title: 'The running subsystems',
    hint: 'One card per process: its languages, how it is connected, and the design patterns found in its code. Select a card to see its connections here, then open it in the Communication tab.',
  },
  communication: {
    title: 'Running subsystems and their channels',
    hint: 'Select a subsystem or a Redis channel to see what it talks to, or switch on a connection kind.',
  },
  'code-layers': {
    title: 'Core-JVM source roots in layers',
    hint: 'Select a subsystem on the Communication tab to highlight its source roots here. Click a source root to see the design patterns of its module.',
  },
};

const SCENARIO_HINT = 'One user action traced end to end over the channels of this tab. The numbers match the Hops table of the findings. Filled arrowheads are calls that wait for a reply; open arrowheads are asynchronous messages; dashed lines are replies.';

function ViewIntro({ route, tab, navigate }: { route: ArchRoute; tab: ArchTab; navigate: (r: Route) => void }) {
  const scen = tab === 'communication' ? scenarios.find((d) => d.id === route.scenario) : undefined;
  const entry = scen ?? archEntryOf(tab) ?? (tab === 'subsystems' ? archEntry('communication') : undefined);
  const extra = entry ? data.arch[entry.id] : undefined;
  const skill = skillOf(entry?.skill);
  const title = scen ? scen.title : INTRO[tab].title;
  const hint = scen ? SCENARIO_HINT : INTRO[tab].hint;
  const chevron = <span aria-hidden="true" className="text-muted inline-block transition-transform group-data-[state=open]:rotate-90">▸</span>;
  const fold = 'group w-full flex justify-between items-center min-h-10 px-3 border border-border rounded-lg bg-white text-sm font-semibold text-bbb-navy cursor-pointer hover:border-bbb-blue data-[state=open]:rounded-b-none';
  return (
    <>
      <Caption>{scen ? 'Communication · sequence diagram use case' : ARCH_TAB_NAMES[tab]}</Caption>
      <h2 className="m-0 text-[22px] font-semibold text-bbb-navy">{title}</h2>
      {entry && tab !== 'subsystems' && <p className="m-0 text-[15px] leading-normal text-muted">{entry.description}</p>}
      <Dashed />
      <p className="m-0 text-sm text-muted">{hint}</p>
      {tab === 'communication' && !scen && scenarios.length > 0 && (
        <nav aria-label="Sequence diagram use cases" className="flex flex-col gap-1.5">
          <Caption>Sequence diagram use cases · {scenarios.length}</Caption>
          <ul className="list-none m-0 p-0 flex flex-col border border-border rounded-lg divide-y divide-border overflow-hidden">
            {scenarios.map((d) => (
              <li key={d.id}>
                <a href={formatRoute({ ...route, scenario: d.id, select: undefined, kind: undefined })}
                  onClick={(e) => { e.preventDefault(); navigate({ ...route, scenario: d.id, select: undefined, kind: undefined }); }}
                  className="flex items-center min-h-10 px-3 text-sm no-underline bg-white hover:bg-panel-2">{d.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {extra?.verdict && tab !== 'subsystems' && (
        <Collapsible.Root>
          <Collapsible.Trigger className={fold}>Verdict {chevron}</Collapsible.Trigger>
          <Collapsible.Content className="border border-t-0 border-border rounded-b-lg px-3 pt-2.5 pb-1 text-sm"><Markdown text={extra.verdict} /></Collapsible.Content>
        </Collapsible.Root>
      )}
      {extra?.snippet && (
        <Collapsible.Root>
          <Collapsible.Trigger className={fold}>Code behind this view {chevron}</Collapsible.Trigger>
          <Collapsible.Content className="border border-t-0 border-border rounded-b-lg px-3 pt-2.5 pb-1 text-sm"><Markdown text={extra.snippet.replace(/^# .*\n/, '')} /></Collapsible.Content>
        </Collapsible.Root>
      )}
      {skill && (
        <a href={`#/skills/${skill.name}`} onClick={(e) => { e.preventDefault(); navigate({ level: 'skills', skill: skill.name }); }}
          className="self-start inline-flex items-center gap-2 min-h-9 text-sm no-underline">
          <span className="text-muted">Skill:</span> <span className="font-mono">{skill.name}</span> →
        </a>
      )}
    </>
  );
}

/** Findings per pattern over a subsystem's code modules (rejections not counted). */
function patternCounts(modules: string[]) {
  const out = new Map<string, number>();
  for (const m of modules) for (const [p, c] of Object.entries(data.counts[m] ?? {})) {
    const n = c.confirmed + c.probable + c.hypothesis;
    if (n) out.set(p, (out.get(p) ?? 0) + n);
  }
  return [...out.entries()].sort((a, b) => b[1] - a[1]);
}

function SubsystemCard({ alias, modules, description, selected, onSelect }: { alias: string; modules: string[]; description?: string; selected: boolean; onSelect: () => void }) {
  const edges = data.comm.edges.filter((e) => e.from === alias || e.to === alias);
  const kinds = (archEntry('communication').connectionKinds ?? [])
    .map((k) => ({ k, n: edges.filter((e) => e.kind === k.id).length })).filter((x) => x.n > 0);
  const peers = [...new Set(edges.map((e) => (e.from === alias ? e.to : e.from)))]
    .filter((a) => data.comm.nodes.find((n) => n.alias === a)?.kind !== 'channel').map(nodeLabel);
  const langs = [...new Set(modules.flatMap((m) => moduleOf(m)?.languages ?? []))].slice(0, 3) as LangId[];
  const pats = patternCounts(modules);
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected}
      className={`text-left flex flex-col gap-2.5 p-4 border rounded-[14px] bg-white cursor-pointer hover:border-bbb-blue ${selected ? 'border-bbb-blue shadow-[0_0_0_4px_rgb(15_112_215/.14)]' : 'border-border'}`}>
      <span className="font-mono font-bold text-[15px] text-text">{nodeLabel(alias)}</span>
      {description && <span className="text-[13px] leading-snug text-muted">{description}</span>}
      {langs.length > 0 && <span className="flex flex-wrap gap-1.5">{langs.map((l) => <LangChip key={l} lang={l} small />)}</span>}
      <span className="flex flex-wrap gap-1.5">
        {kinds.map(({ k, n }) => (
          <span key={k.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-panel-2 text-[12px] text-text">{k.label}<span className="font-mono text-[11px] text-muted">{n}</span></span>
        ))}
      </span>
      {peers.length > 0 && <span className="text-[13px] text-muted leading-snug">Communicates with: <span className="font-mono text-text">{peers.join(', ')}</span></span>}
      <span className="flex flex-col gap-0.5 pt-1 border-t border-dashed border-border-2">
        {pats.length ? pats.map(([p, n]) => (
          <span key={p} className="flex justify-between gap-2 text-sm"><span>{PATTERN_NAMES[p] ?? p}</span><span className="font-mono text-xs text-muted whitespace-nowrap">{n} finding{n === 1 ? "" : "s"}</span></span>
        )) : <span className="text-sm text-muted">No pattern findings</span>}
      </span>
    </button>
  );
}

function SubsystemsGrid({ route, navigate }: { route: ArchRoute; navigate: (r: Route) => void }) {
  const subs = archEntry('communication').subsystems ?? [];
  return (
    <div className="canvas-pane overflow-y-auto bg-panel-2 p-4.5 grid gap-4 content-start grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
      {subs.map((s) => (
        <SubsystemCard key={s.alias} alias={s.alias} modules={s.modules} description={s.description} selected={route.select === s.alias}
          onSelect={() => navigate({ ...route, select: route.select === s.alias ? undefined : s.alias, kind: undefined })} />
      ))}
    </div>
  );
}

export function ArchitectureView({ route, navigate }: { route: ArchRoute; navigate: (r: Route, replace?: boolean) => void }) {
  const layers = archEntry('code-layers');
  const onSelect = (a: string | undefined) => navigate({ ...route, select: a, kind: undefined });
  const tabTrigger = 'inline-flex items-center min-h-10 px-3.5 rounded-lg text-[15px] text-muted cursor-pointer data-[state=active]:bg-white data-[state=active]:text-bbb-navy data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_2px_rgba(15,20,25,.08)]';
  const kindsKey = useMemo(() => route.kind ?? '', [route.kind]);
  const tabs = ARCH_TABS.filter((t) => t === 'subsystems' || archEntryOf(t));
  const tabList = (
    <Tabs.List aria-label="Architecture views" className="inline-flex flex-wrap gap-1 p-1 rounded-[10px] bg-panel-2 border border-border">
      {tabs.map((t) => <Tabs.Trigger key={t} value={t} className={tabTrigger}>{ARCH_TAB_NAMES[t]}</Tabs.Trigger>)}
    </Tabs.List>
  );
  const scen = scenarios.find((d) => d.id === route.scenario);
  const diagramOf = (tab: ArchTab) => (tab === 'communication' ? scen?.id ?? commShown(route) : tab === 'code-layers' ? layers.id : archEntryOf(tab)!.id);
  return (
    <Tabs.Root value={route.tab} onValueChange={(v) => navigate({ ...route, tab: v as ArchTab, scenario: undefined })} className="contents">
      <section className="sticky-col fill-col flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card overflow-hidden">
        {tabs.map((tab) => (
          <Tabs.Content key={tab} value={tab} className="canvas-frame flex flex-col outline-none">
            {tab === 'subsystems' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3 border-b border-border">{tabList}</div>
                <SubsystemsGrid route={route} navigate={navigate} />
              </>
            ) : (
              <DiagramCanvas
                id={diagramOf(tab)}
                toolbar={(z) => (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3 border-b border-border">
                      {tabList}
                      <ZoomControls {...z} />
                    </div>
                    {tab === 'communication' && !scen && <KindFilter route={route} navigate={navigate} />}
                    {tab === 'communication' && scen && (
                      <div className="flex flex-wrap items-center gap-3 px-4.5 py-2.5 border-b border-border bg-[#f7f8fb] text-sm text-muted">
                        <span>Use case: <strong className="text-bbb-navy">{scen.title}</strong></span>
                        <button type="button" onClick={() => navigate({ ...route, scenario: undefined })}
                          className="ml-auto min-h-8 px-2.5 border border-border rounded-lg bg-white text-[13px] text-text cursor-pointer hover:border-bbb-blue">← Back to the channels</button>
                      </div>
                    )}
                    {tab === 'code-layers' && route.select && (
                      <div className="px-4.5 py-2.5 border-b border-border bg-[#f7f8fb] text-sm text-muted">
                        Selected subsystem <strong className="text-bbb-navy">{nodeLabel(route.select)}</strong>
                        {subsystemOf(route.select)?.focus.length ? ': its Core-JVM source roots are highlighted.' : ': code layers cover Core-JVM only.'}
                      </div>
                    )}
                  </>
                )}
                overlay={tab === 'communication' && !scen
                  ? (g) => <CommOverlay key={kindsKey + (route.select ?? '') + commShown(route)} g={g} route={route} onSelect={onSelect} />
                  : tab === 'code-layers' ? (g, scale) => <LayersOverlay g={g} route={route} navigate={navigate} scale={scale} /> : undefined}
                onBaseClick={tab === 'communication' && !scen ? () => route.select && onSelect(undefined) : undefined}
              />
            )}
          </Tabs.Content>
        ))}
      </section>
      <SidePanel route={route} navigate={navigate} tab={route.tab} />
    </Tabs.Root>
  );
}
