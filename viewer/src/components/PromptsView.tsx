// Prompts: the prompt history of the analysis (prompts/, written by the hooks), one session at a
// time and verbatim. The index is in data.json; a session's file contents are fetched from
// prompts/<session>.json, which the build generates from the .md files (the only source).
import { Collapsible, ToggleGroup } from 'radix-ui';
import { useEffect, useState } from 'react';
import type { Route, PromptSession, PromptFile, PromptFileKind } from '../types.ts';
import { data } from '../data.ts';
import { Markdown } from './CodePage.tsx';
import { Caption, Dashed } from './ui.tsx';

type PromptsRoute = Extract<Route, { level: 'prompts' }>;

const KIND: Record<PromptFileKind, { label: string; chip: string }> = {
  session: { label: 'session', chip: 'bg-panel-2 text-muted' },
  input: { label: 'user input', chip: 'bg-[rgb(15_112_215/.12)] text-link' },
  dispatch: { label: 'to subagent', chip: 'bg-[rgb(40_50_116/.10)] text-bbb-navy' },
  report: { label: 'subagent report', chip: 'bg-[rgb(122_28_217/.10)] text-probable' },
  notification: { label: 'notification', chip: 'bg-panel-2 text-muted' },
  other: { label: 'file', chip: 'bg-panel-2 text-muted' },
};
const kb = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);
const count = (s: PromptSession, k: PromptFileKind) => s.files.filter((f) => f.kind === k).length;
const folderOf = (s: PromptSession) => (s.group === 'external' ? 'prompts/external/' : s.group === 'notes' ? 'prompts/' : `prompts/${s.id}/`);

const NO_SERVER = 'The prompts are separate files: open the viewer through a web server (npm run preview in viewer/, or the published site), not from file://.';

/** The session index (prompts/index.json next to index.html), fetched once. */
let indexPromise: Promise<PromptSession[]> | null = null;
function useIndex() {
  const [state, setState] = useState<{ index?: PromptSession[]; error?: string }>({});
  useEffect(() => {
    indexPromise ??= fetch('prompts/index.json').then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<PromptSession[]>; });
    let live = true;
    indexPromise.then((index) => { if (live) setState({ index }); }).catch((e: Error) => { indexPromise = null; if (live) setState({ error: e.message }); });
    return () => { live = false; };
  }, []);
  return state;
}

/** Fetch a session's files (prompts/<id>.json next to index.html). */
function useSession(id: string | undefined) {
  const [state, setState] = useState<{ id?: string; files?: Record<string, string>; error?: string }>({});
  useEffect(() => {
    if (!id) return;
    let live = true;
    setState({ id });
    fetch(`prompts/${encodeURIComponent(id)}.json`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<Record<string, string>>; })
      .then((files) => { if (live) setState({ id, files }); })
      .catch((e: Error) => { if (live) setState({ id, error: e.message }); });
    return () => { live = false; };
  }, [id]);
  return state.id === id ? state : {};
}

function FileCard({ f, text, raw, open }: { f: PromptFile; text?: string; raw: boolean; open: boolean }) {
  const k = KIND[f.kind];
  return (
    <Collapsible.Root defaultOpen={open} className="border border-border rounded-[10px] bg-white">
      <Collapsible.Trigger className="group w-full flex flex-wrap items-center gap-2.5 min-h-11 px-3.5 text-left bg-transparent border-0 cursor-pointer">
        <span aria-hidden="true" className="inline-block text-muted transition-transform group-data-[state=open]:rotate-90">▸</span>
        <span className={`font-mono text-[11px] font-semibold uppercase tracking-[.06em] px-2 py-0.5 rounded-full ${k.chip}`}>{k.label}</span>
        <span className="font-mono text-[13px] text-text break-all flex-1 min-w-0">{f.name}</span>
        <span className="font-mono text-xs text-muted">{kb(f.size)}</span>
      </Collapsible.Trigger>
      <Collapsible.Content className="border-t border-border px-4 py-3">
        {text === undefined ? <p className="m-0 text-sm text-muted">Loading…</p>
          : raw ? <pre className="m-0 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-text [font-variant-ligatures:none]">{text}</pre>
            : <div className="text-sm"><Markdown text={text} /></div>}
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

function SessionPage({ s }: { s: PromptSession }) {
  const { files, error } = useSession(s.id);
  const [raw, setRaw] = useState(true);
  // one block per user input: the input, then what Claude sent to subagents and got back while serving it
  const blocks = new Map<string, PromptFile[]>();
  for (const f of s.files) {
    const key = f.kind === 'session' ? 'session' : f.n !== undefined ? `n${f.n}` : 'other';
    blocks.set(key, [...(blocks.get(key) ?? []), f]);
  }
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5 min-w-0">
          <Caption>Prompts · {s.group === 'session' ? 'Claude Code session' : s.group === 'external' ? 'outside Claude Code' : 'notes'}</Caption>
          <h2 className="m-0 text-[26px] font-semibold text-bbb-navy">{s.title}</h2>
          <p className="m-0 text-sm text-muted">
            <span className="font-mono">{folderOf(s)}</span>{s.started && <> · started {s.started}</>} · {s.files.length} files
            {count(s, 'input') > 0 && <> · {count(s, 'input')} user inputs</>}
            {count(s, 'dispatch') > 0 && <> · {count(s, 'dispatch')} subagent dispatches</>}
          </p>
        </div>
        <ToggleGroup.Root type="single" value={raw ? 'raw' : 'rendered'} onValueChange={(v) => v && setRaw(v === 'raw')} aria-label="Show files as"
          className="inline-flex gap-1 p-1 rounded-[10px] bg-panel-2 border border-border">
          {(['raw', 'rendered'] as const).map((v) => (
            <ToggleGroup.Item key={v} value={v} className="min-h-8 px-3 rounded-lg text-sm text-muted cursor-pointer data-[state=on]:bg-white data-[state=on]:text-bbb-navy data-[state=on]:font-semibold">
              {v === 'raw' ? 'As recorded' : 'Rendered'}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
      {error && (
        <p className="m-0 px-4 py-3 rounded-lg bg-panel-2 text-sm text-muted">
          Could not load <span className="font-mono">prompts/{s.id}.json</span> ({error}). {NO_SERVER}
        </p>
      )}
      {[...blocks.entries()].map(([key, fs]) => (
        <div key={key} className="flex flex-col gap-2">
          <Dashed />
          <Caption>{key === 'session' ? 'Session record (hooks)' : key === 'other' ? 'Files' : `Input ${key.slice(1).padStart(2, '0')}${fs.length > 1 ? ` · ${fs.length - (fs.some((f) => f.kind === 'input') ? 1 : 0)} subagent files` : ''}`}</Caption>
          {fs.map((f) => <FileCard key={f.name} f={f} text={files?.[f.name]} raw={raw} open={f.kind === 'input' || f.kind === 'session' || s.group !== 'session'} />)}
        </div>
      ))}
    </>
  );
}

export function PromptsView({ route, navigate }: { route: PromptsRoute; navigate: (r: Route) => void }) {
  const { index = [], error } = useIndex();
  const sel = index.find((s) => s.id === route.session);
  const go = (to: Route) => (e: React.MouseEvent) => { e.preventDefault(); navigate(to); };
  const sessions = index.filter((s) => s.group === 'session');
  const others = index.filter((s) => s.group !== 'session');
  const row = (s: PromptSession, current = false) => (
    <li key={s.id}>
      <a href={`#/prompts/${s.id}`} onClick={go({ level: 'prompts', session: s.id })} aria-current={current ? 'page' : undefined}
        className={`flex flex-col gap-0.5 px-2.5 py-2 rounded-lg no-underline ${current ? 'bg-[rgb(15_112_215/.10)]' : 'hover:bg-panel-2'}`}>
        <span className={`text-sm ${current ? 'text-bbb-navy font-semibold' : 'text-link'}`}>{s.title}</span>
        <span className="font-mono text-[11px] text-muted">{s.started ?? folderOf(s)} · {count(s, 'input')} in · {s.files.length} files</span>
      </a>
    </li>
  );
  return (
    <>
      <section className="flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-6 flex flex-col gap-4">
        {error && <p className="m-0 px-4 py-3 rounded-lg bg-panel-2 text-sm text-muted">Could not load <span className="font-mono">prompts/index.json</span> ({error}). {NO_SERVER}</p>}
        {!error && !index.length && <p className="m-0 text-sm text-muted">Loading the prompt history…</p>}
        {route.session && index.length > 0 && !sel && <p className="m-0 text-sm text-muted">No session <span className="font-mono">{route.session}</span> in the prompt history.</p>}
        {sel ? <SessionPage key={sel.id} s={sel} /> : !route.session && index.length > 0 && (
          <>
            <Caption>Prompts</Caption>
            <h2 className="m-0 text-[28px] font-semibold text-bbb-navy">The prompt history, by session</h2>
            <p className="m-0 text-[15px] leading-normal text-muted max-w-[72ch]">
              Every request that drove this analysis, exactly as recorded in <span className="font-mono text-[13px]">prompts/</span> by the Claude Code hooks:
              the user's inputs, the prompts Claude sent to subagents, their reports and notifications, and the session records with the models that ran.
              {' '}{data.prompts.files} files in {sessions.length} sessions.
            </p>
            <Dashed />
            <ul className="list-none m-0 p-0 grid gap-1 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">{sessions.map((s) => row(s))}</ul>
            {others.length > 0 && (
              <>
                <Caption>Other records</Caption>
                <ul className="list-none m-0 p-0 grid gap-1 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">{others.map((s) => row(s))}</ul>
              </>
            )}
          </>
        )}
      </section>
      <aside aria-label="Sessions" className="side-panel sticky-col flex-[1_1_280px] max-w-[340px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-4 flex flex-col gap-2 self-start">
        <a href="#/prompts" onClick={go({ level: 'prompts' })} className="text-sm no-underline px-2.5">All sessions</a>
        <Caption className="px-2.5">Sessions · {sessions.length}</Caption>
        <ul className="list-none m-0 p-0 flex flex-col">{sessions.map((s) => row(s, s.id === route.session))}</ul>
        {others.length > 0 && <><Caption className="px-2.5 pt-2">Other records</Caption><ul className="list-none m-0 p-0 flex flex-col">{others.map((s) => row(s, s.id === route.session))}</ul></>}
      </aside>
    </>
  );
}
