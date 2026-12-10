// Code level: code browser with walkthrough steps (R-8, R-22, design §7.10, §7.12).
import { Collapsible } from 'radix-ui';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Route, Citation, Step, LangId, Via } from '../types.ts';
import { data, designEntry, GITHUB } from '../data.ts';
import { PATTERN_NAMES, diagramTitle, formatRoute } from '../lib/route.ts';
import { highlightLines } from '../lib/prism.ts';
import { langOf } from '../lib/lang.ts';
import { parseCitations } from '../../scripts/lib/citations.ts';
import { Caption, Chip, GitHubLink, Kbd, LangChip, RoleChip } from './ui.tsx';
import { makeGeometry } from './DiagramCanvas.tsx';

type CodeRoute = Extract<Route, { level: 'code' }>;

export function Markdown({ text }: { text: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        // relative repository links would not resolve from file:// or the published site: show them as text
        a: ({ href, children }) => /^https?:/.test(href ?? '')
          ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
          : <span className="text-text">{children}</span>,
      }}>{text}</ReactMarkdown>
    </div>
  );
}

const inRange = (c: Citation, path: string, line: number) => c.path === path && c.ranges.some(([a, b]) => line >= a && line <= b);
const citeText = (c: Citation) => `${c.path.split('/').pop()}:${c.ranges.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', :')}`;

interface Win { from: number; to: number; lines: string[] }

/** Visible windows of one file for the cited ranges, ctx lines around each, clipped to the cached chunks. */
function windowsFor(c: Citation, ctx: number): { wins: Win[]; cached: boolean } {
  const f = data.code[c.path];
  if (!f) return { wins: [], cached: false };
  const raw: { ci: number; from: number; to: number }[] = [];
  for (const [a, b] of c.ranges) {
    const ci = f.chunks.findIndex((ch) => ch.from <= a && ch.from + ch.lines.length - 1 >= b);
    if (ci < 0) return { wins: [], cached: false };
    const ch = f.chunks[ci];
    raw.push({ ci, from: Math.max(ch.from, a - ctx), to: Math.min(ch.from + ch.lines.length - 1, b + ctx) });
  }
  raw.sort((x, y) => x.from - y.from);
  const merged: typeof raw = [];
  for (const w of raw) {
    const last = merged[merged.length - 1];
    if (last && last.ci === w.ci && w.from <= last.to + 1) last.to = Math.max(last.to, w.to);
    else merged.push({ ...w });
  }
  const wins = merged.map((w) => {
    const ch = f.chunks[w.ci];
    return { from: w.from, to: w.to, lines: ch.lines.slice(w.from - ch.from, w.to - ch.from + 1) };
  });
  return { wins, cached: true };
}

function CodeLines({ win, c, lang }: { win: Win; c: Citation; lang: LangId }) {
  const pieces = useMemo(() => highlightLines(win.lines, lang, c.path), [win.lines, lang, c.path]);
  return (
    <>
      {win.lines.map((_, i) => {
        const n = win.from + i;
        const hl = c.ranges.some(([a, b]) => n >= a && n <= b);
        return (
          <div key={n} data-line={n} className={`flex ${hl ? 'bg-hl shadow-[inset_3px_0_0_#0F70D7]' : ''}`}>
            <span aria-hidden="true" className={`flex-none w-14 pr-3 text-right select-none ${hl ? 'text-[#1f2328] font-semibold' : 'text-[#6e7781]'}`}>{n}</span>
            <code className="whitespace-pre text-[#1f2328]">{pieces[i]?.length ? pieces[i].map((p, k) => <span key={k} className={p.cls}>{p.text}</span>) : ' '}</code>
          </div>
        );
      })}
    </>
  );
}

function FileView({ c, fallback, lang }: { c: Citation; fallback?: string; lang?: LangId }) {
  const [ctx, setCtx] = useState(6);
  useEffect(() => setCtx(6), [c.path, c.text]);
  const { wins, cached } = windowsFor(c, ctx);
  const l = lang ?? langOf(c.path);
  const scrollRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const firstLine = Math.min(...c.ranges.map((r) => r[0]));
    const first = scrollRef.current?.querySelector<HTMLElement>(`[data-line="${firstLine}"]`);
    if (first && scrollRef.current) scrollRef.current.scrollTop = Math.max(0, first.offsetTop - scrollRef.current.clientHeight / 3);
  }, [c.path, c.text]);
  const dir = c.path.slice(0, c.path.lastIndexOf('/') + 1);
  const file = c.path.slice(dir.length);
  const lines = c.ranges.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', :');
  const bar = 'block w-full text-left px-4.5 py-0.5 bg-[#ddf4ff] text-[#0969da] font-mono text-xs cursor-pointer border-0';
  return (
    <div className="border-t border-border first:border-t-0">
      <div className="flex flex-wrap items-center gap-2.5 px-4 py-2.5 border-b border-border bg-gh-bg">
        <LangChip lang={l} />
        <span className="flex-[1_1_260px] min-w-0 font-mono text-[13px] font-semibold text-[#1f2328] [overflow-wrap:anywhere]"><wbr />
          <span className="text-muted font-normal">{dir}</span><wbr /><span className="whitespace-nowrap">{file}</span><span className="text-bbb-blue whitespace-nowrap">:{lines}</span>
        </span>
        <GitHubLink href={GITHUB(c.path, c.ranges[0][0])} />
      </div>
      {cached ? (
        <div ref={scrollRef} className="relative max-h-[560px] overflow-auto py-2 font-mono text-[14.5px] leading-[1.6] bg-white">
          {ctx < 12 && <button type="button" className={bar} aria-label="Show more lines above" onClick={() => setCtx(12)}>⇡ more context</button>}
          {wins.map((w, i) => (
            <div key={w.from}>
              {i > 0 && (
                <button type="button" className={bar} onClick={() => setCtx(12)}>⋯ lines {wins[i - 1].to + 1}–{w.from - 1} hidden{ctx < 12 ? ' · expand' : ''}</button>
              )}
              <CodeLines win={w} c={c} lang={l} />
            </div>
          ))}
          {ctx < 12 && <button type="button" className={bar} aria-label="Show more lines below" onClick={() => setCtx(12)}>⇣ more context</button>}
        </div>
      ) : fallback ? (
        <div>
          <div className="px-4.5 py-1.5 text-xs text-muted bg-panel-2 border-b border-border">Snippet excerpt (the file excerpt is not cached)</div>
          <pre className="m-0 max-h-[560px] overflow-auto px-4.5 py-3 font-mono text-[14.5px] leading-[1.6] bg-white">
            {(() => { const ls = fallback.split('\n'); const p = highlightLines(ls, l, c.path); return ls.map((_, i) => <div key={i}>{p[i]?.length ? p[i].map((x, k) => <span key={k} className={x.cls}>{x.text}</span>) : ' '}</div>); })()}
          </pre>
        </div>
      ) : (
        <p className="m-0 px-4.5 py-4 text-sm text-muted">Excerpt not cached — <a href={GITHUB(c.path, c.ranges[0][0])} target="_blank" rel="noopener noreferrer">open on GitHub ↗</a></p>
      )}
    </div>
  );
}

function DiagramPreview({ id, entity, href, onOpen }: { id: string; entity?: string; href: string; onOpen: () => void }) {
  const d = data.diagrams[id];
  const [, , w, h] = d.viewBox;
  const W = 260, s = W / w;
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector('svg');
    setBox(svg && entity ? makeGeometry(svg, d.labels).box(entity) : null);
  }, [id, entity, d.labels]);
  return (
    <a href={href} onClick={(e) => { e.preventDefault(); onOpen(); }}
      aria-label={`Open the ${diagramTitle(id)} class diagram (Design)`}
      className="flex-none flex flex-col gap-1.5 w-[278px] p-2 border border-border rounded-[10px] bg-white no-underline shadow-[0_1px_2px_rgba(15,20,25,.06)] hover:border-bbb-blue">
      <span className="relative block overflow-hidden" style={{ width: W, height: h * s }} aria-hidden="true">
        <span ref={ref} className="uml-base absolute left-0 top-0 origin-top-left pointer-events-none" style={{ width: w, height: h, transform: `scale(${s})` }}
          dangerouslySetInnerHTML={{ __html: d.svg }} />
        {box && <span className="absolute rounded-[3px] outline-2 outline-bbb-blue bg-[rgb(15_112_215/.12)]"
          style={{ left: (box.x - 3) * s, top: (box.y - 3) * s, width: (box.w + 6) * s, height: (box.h + 6) * s }} />}
      </span>
      <span className="flex justify-between items-center font-mono text-[11px] text-muted gap-2">
        <span className="truncate">{entity ? d.labels[entity] ?? entity : diagramTitle(id)}</span><span className="text-link flex-none">Diagram ↗</span>
      </span>
    </a>
  );
}

function FindingRowList({ id, via, navigate }: { id: string; via?: Via; navigate: (r: Route) => void }) {
  const row = data.design[id].row;
  if (!row) return <p className="m-0 text-sm text-muted">Row not found in {designEntry(id)!.findings}.</p>;
  return (
    <dl className="grid grid-cols-[140px_minmax(0,1fr)] gap-x-5 gap-y-3 m-0 max-[720px]:grid-cols-1">
      {Object.entries(row.cells).map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-mono text-[11px] uppercase tracking-[.16em] text-muted pt-1">{k}</dt>
          <dd className={`m-0 ${k === 'Evidence' ? 'text-[13.5px] text-muted' : 'text-[15px]'}`}>
            <Markdown text={v} />
            {k === 'Evidence' && (
              <ul aria-label="Open the cited code" className="list-none m-0 mt-2 p-0 flex flex-wrap gap-1.5">
                {parseCitations(v.replace(/`/g, ' ')).map((c, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => navigate({ level: 'code', diagram: id, cite: `${c.path}:${c.ranges[0][0]}`, via })}
                      className="font-mono text-xs px-2.5 py-1 rounded-full border border-border-2 bg-white text-link cursor-pointer hover:border-bbb-blue">{citeText(c)}</button>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Drawer({ title, source, children }: { title: string; source: string; children: React.ReactNode }) {
  return (
    <Collapsible.Root className="border border-border rounded-[10px] bg-white">
      <Collapsible.Trigger className="group w-full flex flex-wrap items-center gap-2.5 min-h-12 px-4 text-left bg-transparent border-0 cursor-pointer font-semibold text-base">
        <span aria-hidden="true" className="inline-block transition-transform group-data-[state=open]:rotate-90">▸</span>{title}
        <span className="font-mono text-xs text-muted font-normal">{source}</span>
      </Collapsible.Trigger>
      <Collapsible.Content className="px-5 pb-5">{children}</Collapsible.Content>
    </Collapsible.Root>
  );
}

export function CodePage({ route, navigate }: { route: CodeRoute; navigate: (r: Route) => void }) {
  const id = route.diagram;
  const d = designEntry(id)!;
  const des = data.design[id];
  const steps = des.steps;
  const hasOther = des.otherEvidence.length > 0 || steps.length === 0;
  const total = steps.length + (hasOther ? 1 : 0);
  // resolve ?cite= to its step, else Other evidence (R-22.1)
  let current = route.step ?? 1;
  let otherCite: Citation | undefined;
  if (route.cite) {
    const i = route.cite.lastIndexOf(':');
    const path = route.cite.slice(0, i), line = Number(route.cite.slice(i + 1));
    const s = steps.find((st) => st.citations.some((c) => inRange(c, path, line)));
    if (s) current = s.n;
    else {
      current = steps.length + 1;
      otherCite = des.otherEvidence.find((c) => inRange(c, path, line)) ?? { path, ranges: [[line, line]], text: route.cite };
    }
  }
  current = Math.min(Math.max(1, current), Math.max(1, total));
  const isOther = current > steps.length;
  const step: Step | undefined = isOther ? undefined : steps[current - 1];
  if (isOther && !otherCite) otherCite = des.otherEvidence[0];
  const go = (n: number) => navigate({ level: 'code', diagram: id, step: n, via: route.via });
  const stepHref = (n: number) => formatRoute({ level: 'code', diagram: id, step: n, via: route.via });

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [role="dialog"]') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight' && current < total) { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft' && current > 1) { e.preventDefault(); go(current - 1); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  const conf = des.row?.confidence;
  const stepLabel = (n: number) => (n > steps.length ? 'Other evidence' : steps[n - 1].title);
  const btn = 'inline-flex items-center min-h-11 px-4 rounded-lg no-underline font-semibold text-[15px]';
  return (
    <div className="flex-[999_1_900px] min-w-0 flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2.5">
          <Caption>Code — {diagramTitle(id)}</Caption>
          <h2 className="m-0 text-[28px] font-semibold">{PATTERN_NAMES[d.pattern]}: <span className="font-mono">{d.central}</span></h2>
          <div className="flex flex-wrap gap-2"><Chip>{PATTERN_NAMES[d.pattern]}</Chip><RoleChip role={d.role} />{conf && conf !== 'unknown' && <Chip kind={conf}>{conf}</Chip>}</div>
        </div>
        <DiagramPreview id={id} entity={step?.entity} href={formatRoute({ level: 'design', diagram: id, via: route.via })} onOpen={() => navigate({ level: 'design', diagram: id, via: route.via })} />
      </div>

      {!des.snippet && <p className="m-0 px-4 py-3 rounded-lg bg-panel-2 text-sm text-muted">No snippet (only presented examples and presented rejections have one).</p>}

      <div className="flex flex-wrap gap-5 items-start">
        <nav aria-label="Request flow" className="sticky-col bleed flex-[0_0_260px] flex flex-col gap-2.5 max-[900px]:flex-[1_1_100%]">
          <Caption>{steps.length ? `Request flow · ${steps.length} steps` : 'Evidence'}</Caption>
          <ol className="list-none m-0 p-0 flex flex-col gap-2">
            {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
              const on = n === current;
              const s = n <= steps.length ? steps[n - 1] : undefined;
              const sub = s ? citeText(s.citations[0] ?? { path: '', ranges: [[0, 0]], text: '' }) : `${des.otherEvidence.length} citations`;
              return (
                <li key={n}>
                  <a href={stepHref(n)} aria-current={on ? 'step' : undefined} onClick={(e) => { e.preventDefault(); go(n); }}
                    className={`flex items-center gap-3 min-h-14 px-3 py-2 border rounded-[10px] no-underline ${on ? 'bg-bbb-blue text-white border-bbb-blue hover:text-white' : 'bg-white text-text border-border hover:border-bbb-blue'}`}>
                    <span className={`flex-none w-7 h-7 rounded-[7px] flex items-center justify-center font-mono text-[13px] font-semibold ${on ? 'bg-white text-bbb-blue' : 'bg-panel-2 text-muted'}`}>{s ? n : '+'}</span>
                    <span className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[15px] font-semibold leading-tight">{s ? s.title : 'Other evidence'}</span>
                      <span className={`font-mono text-[11.5px] truncate ${on ? 'text-[#dbe9fb]' : 'text-muted'}`}>{sub}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <section className="flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card overflow-hidden">
          <div className="px-4.5 py-3.5 border-b border-border flex flex-col gap-1">
            <span className="font-mono text-xs text-muted">{isOther ? `Other evidence · ${des.otherEvidence.length} citations` : `Step ${current} of ${steps.length}`}</span>
            <span className="text-[22px] font-semibold text-bbb-navy">{isOther ? 'Other evidence' : step!.title}</span>
            {step && <span className="text-[15px] text-muted"><Markdown text={step.description} /></span>}
          </div>
          {step && step.citations.map((c) => <FileView key={c.path + c.text} c={c} fallback={step.fallbackCode} lang={step.citations.length === 1 ? step.lang : undefined} />)}
          {step && !step.citations.length && step.fallbackCode && <pre className="m-0 px-4.5 py-3 font-mono text-sm">{step.fallbackCode}</pre>}
          {isOther && (
            <>
              <ul className="list-none m-0 px-4.5 py-3 flex flex-wrap gap-2 border-b border-border max-h-40 overflow-auto">
                {des.otherEvidence.map((c, i) => {
                  const on = otherCite && c.path === otherCite.path && c.text === otherCite.text;
                  return (
                    <li key={i}>
                      <button type="button" aria-pressed={!!on}
                        onClick={() => navigate({ level: 'code', diagram: id, cite: `${c.path}:${c.ranges[0][0]}`, via: route.via })}
                        className={`font-mono text-xs px-2.5 py-1 rounded-full border cursor-pointer ${on ? 'bg-bbb-blue text-white border-bbb-blue' : 'bg-white text-link border-border-2'}`}>
                        {citeText(c)}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {otherCite && <FileView key={otherCite.path + otherCite.text} c={otherCite} />}
            </>
          )}
          <div className="flex justify-between items-center gap-3 px-4.5 py-3 border-t border-border bg-gh-bg">
            {current > 1
              ? <a href={stepHref(current - 1)} onClick={(e) => { e.preventDefault(); go(current - 1); }} className={`${btn} border border-border-2 bg-white text-text`}>‹ {current - 1 <= steps.length ? current - 1 : ''} {stepLabel(current - 1)}</a>
              : <span />}
            {total > 1 ? <span className="text-sm text-muted hidden sm:inline"><Kbd>←</Kbd> <Kbd>→</Kbd> steps</span> : <span />}
            {current < total
              ? <a href={stepHref(current + 1)} onClick={(e) => { e.preventDefault(); go(current + 1); }} className={`${btn} bg-bbb-blue text-white hover:text-white`}>{current + 1 <= steps.length ? current + 1 : ''} {stepLabel(current + 1)} ›</a>
              : <span />}
          </div>
        </section>
      </div>

      <div className="flex flex-col gap-2.5">
        <Drawer title="Finding row" source={`${d.findings} · ${des.row?.kind === 'rejected' ? 'Rejected Candidates' : 'Findings'}`}><FindingRowList id={id} via={route.via} navigate={navigate} /></Drawer>
        {des.presentedExample && <Drawer title="Presented Example — SonarGraph checklist and outcome" source={d.findings}><Markdown text={des.presentedExample} /></Drawer>}
        {des.snippet && <p className="m-0 text-xs text-muted font-mono">Steps from {d.snippet}</p>}
      </div>
    </div>
  );
}
