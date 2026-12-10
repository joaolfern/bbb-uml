// Design level: index by module or by pattern (R-6, design §7.9) and the pattern
// diagram view with its evidence panel (R-7, design §7.8).
import { Accordion, Tabs } from 'radix-ui';
import { useState } from 'react';
import type { Route, Citation, DesignDiagramEntry, Via } from '../types.ts';
import { data, designEntries, designEntry, moduleOf } from '../data.ts';
import { PATTERN_NAMES, diagramTitle, formatRoute } from '../lib/route.ts';
import { DiagramCanvas, ZoomControls } from './DiagramCanvas.tsx';
import { Caption, Chip, Dashed, LangChip, RoleChip } from './ui.tsx';
import { Markdown } from './CodePage.tsx';

type IndexRoute = Extract<Route, { level: 'design'; diagram?: undefined }>;
const ROLE_ORDER = { presented: 0, finding: 1, rejected: 2 } as const;

function confidenceOf(d: DesignDiagramEntry) {
  return data.design[d.id]?.row?.confidence;
}

function DiagramLink({ d, navigate, showModule = false, via }: { d: DesignDiagramEntry; navigate: (r: Route) => void; showModule?: boolean; via?: Via }) {
  const conf = confidenceOf(d);
  const to: Route = { level: 'design', diagram: d.id, via };
  return (
    <li>
      <a href={formatRoute(to)} onClick={(e) => { e.preventDefault(); navigate(to); }}
        className="flex flex-wrap items-center gap-3 min-h-11 px-2.5 py-1 rounded-lg no-underline text-text hover:bg-panel-2">
        <span aria-hidden="true" className="text-link">›</span>
        <span className="font-mono text-sm flex-1 min-w-0 break-all">{d.central}</span>
        {showModule && <span className="font-mono text-xs text-muted">{d.module}</span>}
        <RoleChip role={d.role} />
        {conf && conf !== 'unknown' && <span className="font-mono text-xs text-bbb-navy">{conf}</span>}
      </a>
    </li>
  );
}

function ModuleGroup({ moduleId, navigate }: { moduleId: string; navigate: (r: Route) => void }) {
  const m = moduleOf(moduleId)!;
  const counts = data.counts[moduleId] ?? {};
  const patterns = data.manifest.patterns.filter((p) => counts[p] || designEntries.some((d) => d.module === moduleId && d.pattern === p));
  const withFindings = patterns.filter((p) => designEntries.some((d) => d.module === moduleId && d.pattern === p) || (counts[p] && counts[p].confirmed + counts[p].probable + counts[p].hypothesis > 0));
  const onlyRejected = patterns.filter((p) => !withFindings.includes(p));
  return (
    <section className="flex-[999_1_640px] min-w-0 border border-border rounded-[14px] bg-white shadow-card px-6 py-5.5">
      <div className="flex flex-wrap justify-between items-baseline gap-3 pb-2">
        <div className="flex flex-col gap-1.5">
          <Caption>Code module · top-level directory of the BBB repository</Caption>
          <h2 className="m-0 text-[28px] font-semibold font-mono">{m.label}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {m.languages.map((l) => <LangChip key={l} lang={l} />)}
          {m.coreJvm && <Chip kind="confirmed">Core-JVM</Chip>}
        </div>
      </div>
      {withFindings.length === 0 && <p className="m-0 py-3 text-muted border-t border-dashed border-border-2">No pattern findings.</p>}
      <Accordion.Root type="multiple" defaultValue={withFindings}>
        {withFindings.map((p) => {
          const ds = designEntries.filter((d) => d.module === moduleId && d.pattern === p).sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
          const c = counts[p];
          const nodiag = c?.rowsWithoutDiagram ?? [];
          return (
            <Accordion.Item key={p} value={p} className="border-t border-dashed border-border-2 py-3">
              <div className="grid grid-cols-[minmax(150px,auto)_minmax(0,1fr)] gap-3 items-start max-[720px]:grid-cols-1">
                <Accordion.Header className="m-0">
                  <Accordion.Trigger className="group flex flex-col items-start gap-1 text-left cursor-pointer pt-2.5 bg-transparent border-0 p-0">
                    <span className="font-semibold text-base"><span aria-hidden="true" className="inline-block transition-transform group-data-[state=closed]:-rotate-90">▾</span> {PATTERN_NAMES[p]}</span>
                    {c && (
                      <span className="font-mono text-[11px] text-muted">
                        {c.confirmed > 0 && `${c.confirmed} confirmed `}{c.probable > 0 && `${c.probable} probable `}{c.hypothesis > 0 && `${c.hypothesis} hypothesis `}· rejected {c.rejected}
                      </span>
                    )}
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content>
                  <ul className="list-none m-0 p-0 flex flex-col gap-0.5">
                    {ds.map((d) => <DiagramLink key={d.id} d={d} navigate={navigate} />)}
                  </ul>
                  {nodiag.length > 0 && <NoDiagramRows rows={nodiag} />}
                </Accordion.Content>
              </div>
            </Accordion.Item>
          );
        })}
      </Accordion.Root>
      {onlyRejected.length > 0 && (
        <div className="pt-3.5 border-t border-dashed border-border-2 text-sm text-muted">
          No findings: {onlyRejected.map((p) => `${PATTERN_NAMES[p]} (${counts[p]?.rejected ?? 0} rejected)`).join(' · ')}
        </div>
      )}
    </section>
  );
}

function NoDiagramRows({ rows }: { rows: { central: string; confidence: string }[] }) {
  const [open, setOpen] = useState(false);
  const by = rows.reduce<Record<string, number>>((a, r) => ({ ...a, [r.confidence]: (a[r.confidence] ?? 0) + 1 }), {});
  return (
    <div className="pl-8 pt-1">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="bg-transparent border-0 p-0 text-sm text-muted cursor-pointer min-h-8 text-left">
        {open ? '▾' : '▸'} {rows.length} {rows.length === 1 ? 'row' : 'rows'} without diagram ({Object.entries(by).map(([k, v]) => `${v} ${k}`).join(', ')})
      </button>
      {open && (
        <ul className="list-none m-0 p-0 pt-1 flex flex-col gap-1">
          {rows.map((r, i) => <li key={i} className="flex gap-3 text-sm"><span className="font-mono">{r.central}</span><span className="font-mono text-xs text-muted">{r.confidence}</span></li>)}
        </ul>
      )}
    </div>
  );
}

function CompactCard({ moduleId, navigate }: { moduleId: string; navigate: (r: Route) => void }) {
  const m = moduleOf(moduleId)!;
  const ds = designEntries.filter((d) => d.module === moduleId);
  const counts = data.counts[moduleId] ?? {};
  const found = (p: string) => { const c = counts[p]; return !!c && c.confirmed + c.probable + c.hypothesis > 0; };
  const pats = data.manifest.patterns.filter((p) => ds.some((d) => d.pattern === p) || found(p));
  return (
    <a href={`#/design?module=${moduleId}`} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'module', module: moduleId }); }}
      className="flex flex-col gap-2.5 p-4 border border-border rounded-[14px] bg-panel-2 no-underline text-text hover:border-bbb-blue">
      <div className="flex flex-wrap justify-between gap-2 items-center">
        <span className="font-mono text-sm font-semibold">{m.label}</span>
        <span className="flex flex-wrap gap-1.5">{m.languages.map((l) => <LangChip key={l} lang={l} small />)}</span>
      </div>
      {pats.length === 0
        ? <span className="text-sm text-ext">No pattern findings</span>
        : (
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-sm">
            {pats.map((p) => {
              const pd = ds.filter((d) => d.pattern === p);
              const pres = pd.find((d) => d.role === 'presented');
              const c = counts[p];
              const n = (c?.confirmed ?? 0) + (c?.probable ?? 0) + (c?.hypothesis ?? 0);
              const label = n > 0 ? `${n} ${n === 1 ? 'finding' : 'findings'}` : pres ? '1 finding' : 'rejected';
              return <li key={p} className="flex justify-between gap-2"><span>{PATTERN_NAMES[p]}</span><span className="font-mono text-xs text-muted">{label}</span></li>;
            })}
          </ul>
        )}
    </a>
  );
}

export function DesignIndex({ route, navigate }: { route: IndexRoute; navigate: (r: Route) => void }) {
  const modules = data.manifest.modules.map((m) => m.id);
  const tabTrigger = 'inline-flex items-center min-h-10 px-4 rounded-lg text-[15px] text-muted cursor-pointer data-[state=active]:bg-white data-[state=active]:text-bbb-navy data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_2px_rgba(15,20,25,.08)]';
  return (
    <Tabs.Root value={route.by} onValueChange={(v) => navigate({ level: 'design', by: v as 'module' | 'pattern', module: v === 'module' ? route.module : undefined, pattern: v === 'pattern' ? route.pattern : undefined })}
      className="flex-[999_1_720px] min-w-0 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs.List aria-label="Group design patterns" className="inline-flex gap-1 p-1 rounded-[10px] bg-panel-2 border border-border">
          <Tabs.Trigger value="module" className={tabTrigger}>By module</Tabs.Trigger>
          <Tabs.Trigger value="pattern" className={tabTrigger}>By pattern</Tabs.Trigger>
        </Tabs.List>
        {route.module && (
          <span className="text-sm text-muted">Filtered to <strong className="font-mono text-bbb-navy">{route.module}</strong> ·{' '}
            <a href="#/design" onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'module' }); }}>Show all modules</a></span>
        )}
        {route.pattern && (
          <span className="text-sm text-muted">Filtered to <strong className="text-bbb-navy">{PATTERN_NAMES[route.pattern]}</strong> ·{' '}
            <a href="#/design?by=pattern" onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'pattern' }); }}>Show all patterns</a></span>
        )}
      </div>
      <Tabs.Content value="module" className="outline-none">
        {route.module ? (
          <div className="flex flex-wrap gap-6 items-start">
            <ModuleGroup moduleId={route.module} navigate={navigate} />
            <aside aria-label="Other modules" className="flex-[1_1_300px] max-w-[400px] min-w-0 flex flex-col gap-3">
              <Caption>Other modules · {modules.length - 1}</Caption>
              {modules.filter((m) => m !== route.module).map((m) => <CompactCard key={m} moduleId={m} navigate={navigate} />)}
            </aside>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {modules.map((m) => <ModuleGroup key={m} moduleId={m} navigate={navigate} />)}
            {data.unassigned.length > 0 && (
              <div className="p-4 border border-dashed border-border-2 rounded-[14px] text-sm text-muted">Unassigned: {data.unassigned.length} rows whose module could not be determined.</div>
            )}
          </div>
        )}
      </Tabs.Content>
      <Tabs.Content value="pattern" className="outline-none flex flex-col gap-4">
        {data.manifest.patterns.filter((p) => !route.pattern || p === route.pattern).map((p) => {
          const ds = designEntries.filter((d) => d.pattern === p).sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
          if (!ds.length) return null;
          return (
            <section key={p} className="border border-border rounded-[14px] bg-white shadow-card px-6 py-4">
              <h2 className="m-0 mb-2 text-lg font-semibold text-bbb-navy">
                {route.pattern ? PATTERN_NAMES[p] : (
                  <a href={formatRoute({ level: 'design', by: 'pattern', pattern: p })} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'pattern', pattern: p }); }}
                    className="no-underline text-bbb-navy hover:underline">{PATTERN_NAMES[p]}</a>
                )}
              </h2>
              <ul className="list-none m-0 p-0 flex flex-col gap-0.5">{ds.map((d) => <DiagramLink key={d.id} d={d} navigate={navigate} showModule via="pattern" />)}</ul>
            </section>
          );
        })}
      </Tabs.Content>
    </Tabs.Root>
  );
}

export function CitationLink({ c, diagram, via, navigate }: { c: Citation; diagram: string; via?: Via; navigate: (r: Route) => void }) {
  const cite = `${c.path}:${c.ranges[0][0]}`;
  const text = `${c.path}:${c.ranges.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', :')}`;
  return (
    <a href={formatRoute({ level: 'code', diagram, cite, via })} onClick={(e) => { e.preventDefault(); navigate({ level: 'code', diagram, cite, via }); }}
      className="font-mono text-[12.5px] break-all underline decoration-dotted underline-offset-3">{text}</a>
  );
}

export function DesignView({ id, via, navigate }: { id: string; via?: Via; navigate: (r: Route) => void }) {
  const d = designEntry(id)!;
  const dd = data.diagrams[id];
  const des = data.design[id];
  const [line, setLine] = useState<number | null>(null);
  const aliasOfLine = (l: number) => Object.entries(dd.entityLines).find(([, v]) => v === l)?.[0];
  const selAlias = line !== null ? aliasOfLine(line) : undefined;
  const ev = line !== null ? dd.evidence[String(line)] : undefined;
  const cites = line !== null ? dd.evidenceCitations[String(line)] ?? [] : [];
  const onBaseClick = (e: React.MouseEvent) => {
    const el = (e.target as Element).closest('[data-source-line]');
    if (!el) { setLine(null); return; }
    setLine(Number(el.getAttribute('data-source-line')));
  };
  const conf = des.row?.confidence;
  return (
    <>
      <section className="sticky-col fill-col flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card overflow-hidden">
        <DiagramCanvas
          id={id}
          onBaseClick={onBaseClick}
          toolbar={(z) => (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4.5 py-3 border-b border-border">
              <div className="flex flex-wrap items-center gap-2.5">
                <Caption>Design — {diagramTitle(id)}</Caption>
                <Chip>{PATTERN_NAMES[d.pattern]}</Chip><RoleChip role={d.role} />
                {conf && conf !== 'unknown' && <Chip kind={conf}>{conf}</Chip>}
              </div>
              <ZoomControls {...z} />
            </div>
          )}
          overlay={(g) => {
            if (!selAlias) return null;
            const b = g.box(selAlias);
            if (!b) return null;
            return <rect x={b.x - 4} y={b.y - 4} width={b.w + 8} height={b.h + 8} rx={4} fill="rgba(15,112,215,.08)" stroke="#0F70D7" strokeWidth={2.5} />;
          }}
        />
        <div className="canvas-caption px-6 py-4 text-[15px] text-muted border-t border-border"><Markdown text={d.description} /></div>
      </section>
      <aside aria-label="Diagram details" className="side-panel sticky-col flex-[1_1_320px] max-w-[400px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-5 flex flex-col gap-3.5 self-start">
        {selAlias ? (
          <>
            <div className="flex justify-between items-center gap-2">
              <Caption>Selected element</Caption>
              <button type="button" onClick={() => setLine(null)} className="min-h-8 px-2.5 border border-border rounded-lg bg-white text-[13px] text-muted cursor-pointer">Clear</button>
            </div>
            <h2 className="m-0 text-xl font-semibold font-mono text-bbb-navy break-all">{dd.labels[selAlias] ?? selAlias}</h2>
            <Dashed />
            <Caption>Evidence comments · {ev?.length ?? 0} lines, {cites.length} citations</Caption>
            {ev?.length ? (
              <ul className="list-none m-0 p-0 flex flex-col">
                {ev.map((t, i) => <li key={i} className="py-2 border-b border-panel-2 text-sm text-muted leading-normal break-words">{t}</li>)}
              </ul>
            ) : <p className="m-0 text-sm text-muted">No evidence comment above this element.</p>}
            {cites.length > 0 && (
              <>
                <Caption>Open in Code</Caption>
                <ul className="list-none m-0 p-0 flex flex-col gap-1.5">{cites.map((c, i) => <li key={i}><CitationLink c={c} diagram={id} via={via} navigate={navigate} /></li>)}</ul>
              </>
            )}
          </>
        ) : (
          <>
            <Caption>{PATTERN_NAMES[d.pattern]} · {d.module}</Caption>
            <h2 className="m-0 text-[22px] font-semibold font-mono text-bbb-navy break-all">{d.central}</h2>
            <div className="flex flex-wrap gap-2"><RoleChip role={d.role} />{conf && conf !== 'unknown' && <Chip kind={conf}>{conf}</Chip>}</div>
            <Dashed />
            <p className="m-0 text-sm text-muted">Click an element of the diagram to see the evidence comments behind it.</p>
            <p className="m-0 text-sm text-muted">Source: <span className="font-mono">{d.findings}</span>{d.snippet && <> · <span className="font-mono">{d.snippet}</span></>}</p>
          </>
        )}
        <Dashed />
        <a href={formatRoute({ level: 'code', diagram: id, via })} onClick={(e) => { e.preventDefault(); navigate({ level: 'code', diagram: id, via }); }}
          className="self-start inline-flex items-center gap-2 min-h-11 px-4 rounded-lg bg-bbb-blue text-white no-underline font-semibold hover:text-white">
          Code <span aria-hidden="true">›</span>
        </a>
        <RelatedNav d={d} via={via} navigate={navigate} />
      </aside>
    </>
  );
}

/** The diagrams next to this one on the path the reader came by (its pattern, or its module),
 *  in the order of the Design index, plus the other patterns found on the same class. */
function siblingsOf(d: DesignDiagramEntry, via?: Via): DesignDiagramEntry[] {
  const order = data.manifest.patterns;
  const byRole = (a: DesignDiagramEntry, b: DesignDiagramEntry) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role];
  return via === 'pattern'
    ? designEntries.filter((x) => x.pattern === d.pattern).sort(byRole)
    : designEntries.filter((x) => x.module === d.module).sort((a, b) => order.indexOf(a.pattern) - order.indexOf(b.pattern) || byRole(a, b));
}

function RelatedNav({ d, via, navigate }: { d: DesignDiagramEntry; via?: Via; navigate: (r: Route) => void }) {
  const sibs = siblingsOf(d, via);
  const i = sibs.findIndex((x) => x.id === d.id);
  const prev = i > 0 ? sibs[i - 1] : undefined;
  const next = i >= 0 && i < sibs.length - 1 ? sibs[i + 1] : undefined;
  const also = designEntries.filter((x) => x.central === d.central && x.module === d.module && x.id !== d.id);
  const name = (x: DesignDiagramEntry) => (via === 'pattern' ? x.central : diagramTitle(x.id));
  const link = (x: DesignDiagramEntry, v: Via | undefined, cls: string, body: React.ReactNode, label?: string) => {
    const to: Route = { level: 'design', diagram: x.id, via: v };
    return <a href={formatRoute(to)} aria-label={label} onClick={(e) => { e.preventDefault(); navigate(to); }} className={cls}>{body}</a>;
  };
  const step = 'flex-1 min-w-0 inline-flex items-center gap-1.5 min-h-10 px-3 border border-border-2 rounded-lg bg-white text-[13px] text-text no-underline hover:border-bbb-blue';
  return (
    <nav aria-label="Related diagrams" className="flex flex-col gap-2.5">
      <Dashed />
      <Caption>{via === 'pattern' ? PATTERN_NAMES[d.pattern] : d.module} · {i + 1} of {sibs.length}</Caption>
      {sibs.length > 1 && (
        <div className="flex gap-2">
          {prev ? link(prev, via, step, <><span aria-hidden="true">‹</span><span className="font-mono truncate">{prev.central}</span></>, `Previous: ${name(prev)}`) : <span className="flex-1" />}
          {next ? link(next, via, `${step} justify-end`, <><span className="font-mono truncate">{next.central}</span><span aria-hidden="true">›</span></>, `Next: ${name(next)}`) : <span className="flex-1" />}
        </div>
      )}
      <ul className="list-none m-0 p-0 flex flex-col">
        {sibs.map((x) => (
          <li key={x.id}>
            {x.id === d.id
              ? <span aria-current="page" className="flex items-center gap-2 min-h-9 px-2 rounded-lg bg-[rgb(15_112_215/.08)] font-mono text-[13px] font-semibold text-bbb-navy break-all">{name(x)}</span>
              : link(x, via, 'flex items-center gap-2 min-h-9 px-2 rounded-lg font-mono text-[13px] text-link no-underline break-all hover:bg-panel-2',
                <><span className="flex-1 min-w-0">{name(x)}</span>{x.role === 'rejected' && <RoleChip role={x.role} />}</>)}
          </li>
        ))}
      </ul>
      {also.length > 0 && (
        <>
          <Caption>Same class, other patterns</Caption>
          <ul className="list-none m-0 p-0 flex flex-wrap gap-1.5">
            {also.map((x) => <li key={x.id}>{link(x, via, 'inline-flex items-center min-h-8 px-2.5 border border-border-2 rounded-full bg-white text-[13px] text-link no-underline hover:border-bbb-blue',
              <>{PATTERN_NAMES[x.pattern]}{x.role === 'rejected' ? ' (rejected)' : ''}</>)}</li>)}
          </ul>
        </>
      )}
    </nav>
  );
}
