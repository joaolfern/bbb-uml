// Design level: index by module or by pattern (R-6, design §7.9) and the pattern
// diagram view with its evidence panel (R-7, design §7.8).
import { Accordion, Tabs } from 'radix-ui';
import { useEffect, useState } from 'react';
import type { Route, Citation, DesignDiagramEntry, Via } from '../types.ts';
import { data, designEntries, designEntry, moduleOf, subsystemGroups, groupById, isSharedModule, type SubsystemGroup } from '../data.ts';
import { PATTERN_NAMES, diagramTitle, formatRoute } from '../lib/route.ts';
import { DiagramCanvas, ZoomControls } from './DiagramCanvas.tsx';
import { SkillLink, Caption, Chip, Dashed, LangChip, RoleChip } from './ui.tsx';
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

function hasFindings(moduleId: string, p: string) {
  const c = data.counts[moduleId]?.[p];
  return designEntries.some((d) => d.module === moduleId && d.pattern === p) || (!!c && c.confirmed + c.probable + c.hypothesis > 0);
}

/** One code module inside a subsystem card: its patterns as an accordion (R-6). */
function ModuleSection({ moduleId, navigate, focused }: { moduleId: string; navigate: (r: Route) => void; focused: boolean }) {
  const m = moduleOf(moduleId)!;
  const counts = data.counts[moduleId] ?? {};
  const patterns = data.manifest.patterns.filter((p) => counts[p] || designEntries.some((d) => d.module === moduleId && d.pattern === p));
  const withFindings = patterns.filter((p) => hasFindings(moduleId, p));
  const onlyRejected = patterns.filter((p) => !withFindings.includes(p));
  return (
    <div id={`module-${moduleId}`} className={`scroll-mt-6 border-t border-border pt-3.5 pb-1 ${focused ? 'rounded-lg -mx-3 px-3 bg-[rgb(15_112_215/.05)] ring-2 ring-[rgb(15_112_215/.35)]' : ''}`}>
      <div className="flex flex-wrap justify-between items-center gap-2 pb-1">
        <div className="flex flex-wrap items-center gap-2">
          <Caption>Code module</Caption>
          <h3 className="m-0 text-lg font-semibold font-mono">{m.label}</h3>
          {isSharedModule(moduleId) && <Chip>shared library</Chip>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {m.languages.map((l) => <LangChip key={l} lang={l} small />)}
          {m.coreJvm && <Chip kind="confirmed">Core-JVM</Chip>}
        </div>
      </div>
      {withFindings.length === 0 && <p className="m-0 py-2 text-sm text-muted">No pattern findings.</p>}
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
                  <SkillLink pattern={p} navigate={navigate} label />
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
        <div className="py-2.5 border-t border-dashed border-border-2 text-sm text-muted">
          No findings: {onlyRejected.map((p) => `${PATTERN_NAMES[p]} (${counts[p]?.rejected ?? 0} rejected)`).join(' · ')}
        </div>
      )}
    </div>
  );
}

/** A running subsystem (as on the Architecture level) and the code modules it is built from. */
function SubsystemCard({ group, navigate, focusModule: requested }: { group: SubsystemGroup; navigate: (r: Route) => void; focusModule?: string }) {
  // pointing at one module only matters when the subsystem has several; the first is already in view
  const focusModule = group.modules.length > 1 ? requested : undefined;
  useEffect(() => {
    if (!focusModule || focusModule === group.modules[0]) return;
    // after the app's scroll-to-top for a new view (it runs after this child effect)
    const t = setTimeout(() => document.getElementById(`module-${focusModule}`)?.scrollIntoView({ block: 'nearest' }), 60);
    return () => clearTimeout(t);
  }, [focusModule, group.modules]);
  return (
    <section className="flex-[999_1_640px] min-w-0 border border-border rounded-[14px] bg-white shadow-card px-6 py-5.5 flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Caption>{group.process ? 'Subsystem · running process' : 'Code module · not part of a running process'}</Caption>
        <h2 className="m-0 text-[28px] font-semibold font-mono">{group.label}</h2>
        {group.process && (
          <p className="m-0 text-sm text-muted">
            Built from {group.modules.length} code module{group.modules.length === 1 ? '' : 's'}: <span className="font-mono text-text">{group.modules.join(', ')}</span>
          </p>
        )}
      </div>
      {group.modules.map((m) => <ModuleSection key={m} moduleId={m} navigate={navigate} focused={m === focusModule} />)}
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

function CompactCard({ group, navigate }: { group: SubsystemGroup; navigate: (r: Route) => void }) {
  const ds = designEntries.filter((d) => group.modules.includes(d.module));
  const langs = [...new Set(group.modules.flatMap((m) => moduleOf(m)?.languages ?? []))].slice(0, 3);
  const pats = data.manifest.patterns.filter((p) => group.modules.some((m) => hasFindings(m, p)) || ds.some((d) => d.pattern === p));
  const go = () => navigate({ level: 'design', by: 'subsystem', subsystem: group.id });
  return (
    // a div, not a link: the pattern rows hold their own Skill shortcuts (links cannot nest)
    <div role="link" tabIndex={0} aria-label={`Design patterns of ${group.label}`}
      onClick={go} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }}
      className="flex flex-col gap-2.5 p-4 border border-border rounded-[14px] bg-panel-2 text-text cursor-pointer hover:border-bbb-blue outline-none focus-visible:border-bbb-blue">
      <div className="flex flex-wrap justify-between gap-2 items-center">
        <span className="font-mono text-sm font-semibold">{group.label}</span>
        <span className="flex flex-wrap gap-1.5">{langs.map((l) => <LangChip key={l} lang={l} small />)}</span>
      </div>
      {pats.length === 0
        ? <span className="text-sm text-ext">No pattern findings</span>
        : (
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-sm">
            {pats.map((p) => {
              let n = 0;
              for (const m of group.modules) { const c = data.counts[m]?.[p]; n += (c?.confirmed ?? 0) + (c?.probable ?? 0) + (c?.hypothesis ?? 0); }
              const pres = ds.find((d) => d.pattern === p && d.role === 'presented');
              const label = n > 0 ? `${n} ${n === 1 ? 'finding' : 'findings'}` : pres ? '1 finding' : 'rejected';
              return <li key={p} className="flex justify-between items-center gap-2"><span className="flex items-center gap-1">{PATTERN_NAMES[p]}<SkillLink pattern={p} navigate={navigate} /></span><span className="font-mono text-xs text-muted whitespace-nowrap">{label}</span></li>;
            })}
          </ul>
        )}
    </div>
  );
}

export function DesignIndex({ route, navigate }: { route: IndexRoute; navigate: (r: Route) => void }) {
  const tabTrigger = 'inline-flex items-center min-h-10 px-4 rounded-lg text-[15px] text-muted cursor-pointer data-[state=active]:bg-white data-[state=active]:text-bbb-navy data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_2px_rgba(15,20,25,.08)]';
  const sel = groupById(route.subsystem);
  return (
    <Tabs.Root value={route.by} onValueChange={(v) => navigate({ level: 'design', by: v as 'subsystem' | 'pattern' | 'coverage', subsystem: v === 'subsystem' ? route.subsystem : undefined, pattern: v === 'pattern' ? route.pattern : undefined })}
      className="flex-[999_1_720px] min-w-0 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs.List aria-label="Group design patterns" className="inline-flex gap-1 p-1 rounded-[10px] bg-panel-2 border border-border">
          <Tabs.Trigger value="coverage" className={tabTrigger}>Coverage</Tabs.Trigger>
          <Tabs.Trigger value="subsystem" className={tabTrigger}>By subsystem</Tabs.Trigger>
          <Tabs.Trigger value="pattern" className={tabTrigger}>By pattern</Tabs.Trigger>
        </Tabs.List>
        {sel && (
          <span className="text-sm text-muted">Filtered to <strong className="font-mono text-bbb-navy">{sel.label}</strong> ·{' '}
            <a href="#/design" onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'subsystem' }); }}>Show all subsystems</a></span>
        )}
        {route.pattern && (
          <span className="text-sm text-muted">Filtered to <strong className="text-bbb-navy">{PATTERN_NAMES[route.pattern]}</strong> ·{' '}
            <a href="#/design?by=pattern" onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'pattern' }); }}>Show all patterns</a></span>
        )}
      </div>
      <ConfidenceLegend />
      <Tabs.Content value="subsystem" className="outline-none">
        {sel ? (
          <div className="flex flex-wrap gap-6 items-start">
            <SubsystemCard group={sel} navigate={navigate} focusModule={route.module} />
            <aside aria-label="Other subsystems" className="flex-[1_1_300px] max-w-[400px] min-w-0 flex flex-col gap-3">
              <Caption>Other subsystems · {subsystemGroups.length - 1}</Caption>
              {subsystemGroups.filter((g) => g.id !== sel.id).map((g) => <CompactCard key={g.id} group={g} navigate={navigate} />)}
            </aside>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {subsystemGroups.map((g) => <SubsystemCard key={g.id} group={g} navigate={navigate} />)}
            {data.unassigned.length > 0 && (
              <div className="p-4 border border-dashed border-border-2 rounded-[14px] text-sm text-muted">Unassigned: {data.unassigned.length} rows whose module could not be determined.</div>
            )}
          </div>
        )}
      </Tabs.Content>
      <Tabs.Content value="pattern" className="outline-none flex flex-col gap-4">
        {data.manifest.patterns.filter((p) => !route.pattern || p === route.pattern).map((p) => {
          const ds = designEntries.filter((d) => d.pattern === p).sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
          const t = patternTotals(p);
          if (!ds.length && !t.nodiag.length) return null;
          return (
            <section key={p} className="border border-border rounded-[14px] bg-white shadow-card px-6 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h2 className="m-0 text-lg font-semibold text-bbb-navy">
                  {route.pattern ? PATTERN_NAMES[p] : (
                    <a href={formatRoute({ level: 'design', by: 'pattern', pattern: p })} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'pattern', pattern: p }); }}
                      className="no-underline text-bbb-navy hover:underline">{PATTERN_NAMES[p]}</a>
                  )}
                </h2>
                <span className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-muted">{t.accepted} accepted · {t.rejected} rejected</span>
                  <SkillLink pattern={p} navigate={navigate} label />
                </span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-0.5">
                {ds.map((d) => <DiagramLink key={d.id} d={d} navigate={navigate} showModule via="pattern" />)}
                {t.nodiag.map((r, i) => <NoDiagramItem key={i} central={r.central} module={r.module} confidence={r.confidence} />)}
              </ul>
            </section>
          );
        })}
      </Tabs.Content>
      <Tabs.Content value="coverage" className="outline-none">
        <CoverageTable navigate={navigate} />
      </Tabs.Content>
    </Tabs.Root>
  );
}

/** What each confidence level means (common ground of the detect-* skills' Confidence sections). */
function ConfidenceLegend() {
  const items: [string, string][] = [
    ['confirmed', 'every participant of the pattern and its key relationships verified in the code'],
    ['probable', 'structure verified, but one element is missing or cannot be cited (e.g. no client found, no detach)'],
    ['hypothesis', 'the structure suggests the pattern, but a key part is not verified'],
    ['rejected', 'looked like the pattern, failed verification'],
  ];
  return (
    <dl aria-label="Confidence levels" className="m-0 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 px-4 py-2.5 rounded-[10px] bg-panel-2 border border-border text-sm text-muted">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className={`font-mono text-xs font-semibold ${k === 'rejected' ? 'text-[#b4233c]' : 'text-bbb-navy'}`}>{k}</dt>
          <dd className="m-0">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const CONF_ORDER: Record<string, number> = { confirmed: 0, probable: 1, hypothesis: 2 };

/** Findings rows (accepted) and Rejected Candidates rows of one pattern over all modules, as on the Coverage tab. */
function patternTotals(p: string) {
  let accepted = 0, rejected = 0;
  const nodiag: { central: string; confidence: string; module: string }[] = [];
  for (const [module, m] of Object.entries(data.counts)) {
    const c = m[p];
    if (!c) continue;
    accepted += c.confirmed + c.probable + c.hypothesis;
    rejected += c.rejected;
    for (const r of c.rowsWithoutDiagram) nodiag.push({ ...r, module });
  }
  nodiag.sort((a, b) => (CONF_ORDER[a.confidence] ?? 9) - (CONF_ORDER[b.confidence] ?? 9));
  return { accepted, rejected, nodiag };
}

/** A Findings row without a diagram: listed so the count matches Coverage, but not a link. */
function NoDiagramItem({ central, module, confidence }: { central: string; module: string; confidence: string }) {
  return (
    <li aria-disabled="true" title="No diagram: only confirmed rows are drawn"
      className="flex flex-wrap items-center gap-3 min-h-11 px-2.5 py-1 rounded-lg text-muted opacity-70 cursor-default">
      <span aria-hidden="true">›</span>
      <span className="font-mono text-sm flex-1 min-w-0 break-all">{central}</span>
      <span className="font-mono text-xs">{module}</span>
      <Chip>no diagram</Chip>
      <span className="font-mono text-xs">{confidence}</span>
    </li>
  );
}

/** Per pattern: presented example, and Findings / Rejected Candidates row counts summed from findings/<pattern>.md. */
function CoverageTable({ navigate }: { navigate: (r: Route) => void }) {
  const th = 'py-3 px-3 font-mono text-[11px] uppercase tracking-[.12em] text-bbb-navy font-semibold';
  const link = (d: DesignDiagramEntry) => (
    <a href={formatRoute({ level: 'design', diagram: d.id, via: 'pattern' })} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', diagram: d.id, via: 'pattern' }); }}
      className="font-mono text-sm">{d.central}</a>
  );
  const rows = data.manifest.patterns.map((p) => {
    const { accepted, rejected } = patternTotals(p);
    const ds = designEntries.filter((d) => d.pattern === p);
    return { p, accepted, rejected, presented: ds.find((d) => d.role === 'presented'), rejectedEx: ds.find((d) => d.role === 'rejected') };
  });
  const tot = rows.reduce((a, r) => ({ accepted: a.accepted + r.accepted, rejected: a.rejected + r.rejected }), { accepted: 0, rejected: 0 });
  return (
    <section className="border border-border rounded-[14px] bg-white shadow-card px-6 py-5 overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-text">
            <th className={th}>Pattern</th><th className={th}>Presented example</th>
            <th className={`${th} text-right`}>Verified</th><th className={`${th} text-right`}>Accepted</th><th className={`${th} text-right`}>Rejected</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.p} className="border-b border-border">
              <td className="py-3 px-3 font-semibold">
                <a href={formatRoute({ level: 'design', by: 'pattern', pattern: r.p })} onClick={(e) => { e.preventDefault(); navigate({ level: 'design', by: 'pattern', pattern: r.p }); }}
                  className="no-underline text-text hover:underline">{PATTERN_NAMES[r.p]}</a>
              </td>
              <td className="py-3 px-3">
                <div className="flex flex-col gap-0.5">
                  {r.presented ? link(r.presented) : <span className="text-muted">—</span>}
                  {r.rejectedEx && <span className="text-xs text-muted">{r.presented ? 'rejected' : r.accepted === 0 ? 'closest, rejected' : 'rejected'}: {link(r.rejectedEx)}</span>}
                </div>
              </td>
              <td className="py-3 px-3 text-right font-mono">{r.accepted + r.rejected}</td>
              <td className="py-3 px-3 text-right font-mono">{r.accepted}</td>
              <td className="py-3 px-3 text-right font-mono">{r.rejected}</td>
            </tr>
          ))}
          <tr className="font-semibold">
            <td className="py-3 px-3">Total</td><td />
            <td className="py-3 px-3 text-right font-mono">{tot.accepted + tot.rejected}</td>
            <td className="py-3 px-3 text-right font-mono">{tot.accepted}</td>
            <td className="py-3 px-3 text-right font-mono">{tot.rejected}</td>
          </tr>
        </tbody>
      </table>
      <p className="m-0 pt-3 text-sm text-muted">Accepted: Findings rows (confirmed, probable, hypothesis). Rejected: Rejected Candidates rows. All patterns: full search of the whole system (broad screening, then verification). Counted from <span className="font-mono">findings/&lt;pattern&gt;.md</span> at build time.</p>
    </section>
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
                <SkillLink pattern={d.pattern} navigate={navigate} />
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
            <span className="self-start"><SkillLink pattern={d.pattern} navigate={navigate} label /></span>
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
  const step = 'w-full min-w-0 flex items-center gap-1.5 min-h-10 px-3 border border-border-2 rounded-lg bg-white text-[13px] text-text no-underline hover:border-bbb-blue';
  return (
    <nav aria-label="Related diagrams" className="flex flex-col gap-2.5">
      <Dashed />
      <Caption>{via === 'pattern' ? PATTERN_NAMES[d.pattern] : d.module} · {i + 1} of {sibs.length}</Caption>
      {sibs.length > 1 && (
        <div className="flex flex-col gap-2">
          {prev && link(prev, via, step, <><span aria-hidden="true">‹</span><span className="font-mono truncate">{prev.central}</span></>, `Previous: ${name(prev)}`)}
          {next && link(next, via, `${step} justify-end`, <><span className="font-mono truncate">{next.central}</span><span aria-hidden="true">›</span></>, `Next: ${name(next)}`)}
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
