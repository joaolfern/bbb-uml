// Page chrome: topbar, level band, layer ladder, breadcrumb, footer (R-2, R-4, R-19, design §7.2).
import { Tooltip } from 'radix-ui';
import type { Route, LevelId } from '../types.ts';
import { data, designEntries } from '../data.ts';
import { canonicalPath, DEFAULT_TAB } from '../lib/route.ts';
import { Kbd, LevelIcon } from './ui.tsx';
import logo from '../assets/bbb-logo.svg';

export function Topbar({ compact, onFind, onPresent, onKeys, level, route, navigate }: {
  compact: boolean; onFind: () => void; onPresent: () => void; onKeys: () => void; level: Route['level']; route: Route; navigate: (r: Route) => void;
}) {
  const btn = 'inline-flex items-center gap-2 min-h-10 px-3 border border-white/30 rounded-lg bg-white/10 text-white text-sm cursor-pointer hover:bg-white/20';
  const k = 'font-mono text-[11px] px-1.5 py-px rounded bg-white/15 text-white';
  return (
    <header className="bg-bbb-navy text-white">
      <div className={`max-w-[1480px] mx-auto px-8 flex flex-wrap items-center gap-x-6 gap-y-3 ${compact ? 'py-2' : 'py-3.5'}`}>
        <a href="#/architecture" onClick={(e) => { e.preventDefault(); navigate({ level: 'architecture', tab: DEFAULT_TAB }); }}
          className="flex items-center gap-3.5 text-white no-underline hover:text-white">
          <img src={logo} alt="" width={compact ? 32 : 44} height={compact ? 32 : 44} className="block" />
          <span className={`${compact ? 'text-lg' : 'text-[22px]'} font-bold tracking-[-.01em]`}>BigBlueButton</span>
        </a>
        <span aria-hidden="true" className="w-px h-7 bg-white/30" />
        {compact ? (
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-bbb-blue"><LevelIcon level={level} size={18} /></span>
            <Breadcrumb route={route} navigate={navigate} dark />
          </span>
        ) : <span className="text-[17px] text-[#d3d8ee]">Reverse-engineered UML</span>}
        <div className="flex-1" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={onFind}>Find <kbd className={k}>/</kbd></button>
          <button type="button" className={btn} onClick={onPresent}>{compact ? 'Exit' : 'Present'} <kbd className={k}>F</kbd></button>
          <button type="button" className={btn} onClick={onKeys}>Keys <kbd className={k}>?</kbd></button>
        </div>
      </div>
    </header>
  );
}

/** Skills is not a level of abstraction: it explains how every level was produced. */
const SKILLS = { id: 'skills' as const, name: 'Skills', purpose: 'The procedures that produced every finding and diagram', count: data.skills.length };
/** The prompt history: every request and subagent exchange, as recorded by the hooks. */
const PROMPTS = { id: 'prompts' as const, name: 'Prompts', purpose: 'Every request and subagent exchange, verbatim, by session', count: data.prompts.sessions };
const ABOUT = { id: 'about' as const, name: 'About', purpose: 'What this site is and who made it', count: undefined };
const PROVENANCE = [SKILLS, PROMPTS];

export function LevelBand({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const lv = route.level === 'skills' ? SKILLS : route.level === 'prompts' ? PROMPTS : route.level === 'about' ? ABOUT : data.manifest.levels.find((l) => l.id === route.level)!;
  return (
    <div className="bg-white border-b border-border">
      <div className="max-w-[1480px] mx-auto px-8 pt-6 pb-5 flex flex-wrap items-center gap-x-6 gap-y-5">
        <span className="flex items-center justify-center w-[72px] h-[72px] rounded-xl bg-bbb-blue text-white"><LevelIcon level={lv.id} size={36} /></span>
        <div className="flex-[1_1_480px] min-w-0 flex flex-col gap-2">
          <h1 className="m-0 text-4xl font-semibold tracking-[-.02em] leading-[1.1] text-bbb-navy">
            {lv.name} <span className="font-normal text-muted text-[22px]">— {lv.purpose}</span>
          </h1>
          <Breadcrumb route={route} navigate={navigate} />
        </div>
      </div>
    </div>
  );
}

export function Breadcrumb({ route, navigate, dark = false }: { route: Route; navigate: (r: Route) => void; dark?: boolean }) {
  const path = canonicalPath(route);
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="list-none m-0 p-0 flex flex-wrap items-center gap-2 font-mono text-sm">
        {path.map((c, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className={dark ? 'text-white/40' : 'text-border-2'}>›</span>}
            {i === path.length - 1
              ? <span aria-current="page" className={`font-semibold ${dark ? 'text-white' : 'text-text'}`}>{c.label}</span>
              : <a href="#" onClick={(e) => { e.preventDefault(); navigate(c.route); }} className={`no-underline ${dark ? 'text-[#cfe2fb] hover:text-white' : ''}`}>{c.label}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function LayerLadder({ route, navigate, collapsed, lastArch, lastDesign }: {
  route: Route; navigate: (r: Route) => void; collapsed: boolean; lastArch: Route; lastDesign: Route;
}) {
  const onPath = new Set(canonicalPath(route).map((c) => c.level));
  const codeTarget: Route | null = route.level === 'design' && route.diagram ? { level: 'code', diagram: route.diagram, via: route.via }
    : route.level === 'code' ? route : null;
  const counts: Record<LevelId, number> = { architecture: data.manifest.diagrams.filter((d) => d.level === 'architecture').length, design: designEntries.length, code: designEntries.length };
  const target: Record<LevelId, Route | null> = { architecture: lastArch, design: lastDesign, code: codeTarget };
  return (
    <nav aria-label="Levels of abstraction" className={`flex flex-col gap-2 ${collapsed ? 'w-16' : 'w-52'}`}>
      {!collapsed && <div className="font-mono text-[11px] uppercase tracking-[.16em] text-muted px-1 pb-1">Abstraction</div>}
      {data.manifest.levels.map((lv) => {
        const cur = lv.id === route.level;
        const t = target[lv.id];
        const st = cur ? 'border-bbb-blue bg-[rgb(15_112_215/.07)] shadow-[0_0_0_4px_rgb(15_112_215/.14)]'
          : onPath.has(lv.id) ? 'border-link bg-white' : 'border-border bg-white';
        const badge = cur ? 'bg-bbb-blue text-white' : onPath.has(lv.id) ? 'bg-[rgb(15_112_215/.12)] text-link' : 'bg-panel-2 text-muted';
        const inner = (
          <>
            <span className={`flex items-center justify-center w-[34px] h-[34px] rounded-lg flex-none ${badge}`}><LevelIcon level={lv.id} /></span>
            {!collapsed && <span className="flex-1 text-[15px] font-medium">{lv.name}</span>}
            {!collapsed && <span className="font-mono text-xs text-muted">{counts[lv.id]}</span>}
          </>
        );
        const cls = `flex items-center gap-2.5 min-h-12 py-1.5 pl-1.5 pr-2.5 rounded-[14px] border-[1.5px] no-underline text-text ${st}`;
        return (
          <Tooltip.Root key={lv.id} delayDuration={300}>
            <Tooltip.Trigger asChild>
              {t ? (
                <a href="#" aria-current={cur ? 'step' : undefined} aria-label={collapsed ? lv.name : undefined} className={`${cls} hover:border-bbb-blue`}
                  onClick={(e) => { e.preventDefault(); navigate(t); }}>{inner}</a>
              ) : (
                <span role="link" aria-disabled="true" aria-label={`${lv.name} (open a design diagram first)`} className={`${cls} opacity-60 cursor-not-allowed`}>{inner}</span>
              )}
            </Tooltip.Trigger>
            <Tooltip.Portal container={document.getElementById('app-root') ?? undefined}>
              <Tooltip.Content side="right" sideOffset={8} className="max-w-64 px-3 py-2 rounded-lg bg-text text-white text-sm shadow-lg z-50">
                {lv.purpose}{!t && ' — open a design diagram first'}
                <Tooltip.Arrow className="fill-text" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        );
      })}
      {!collapsed && <div className="font-mono text-[11px] uppercase tracking-[.16em] text-muted px-1 pt-3 pb-1">Workflow assets</div>}
      {[...PROVENANCE, ABOUT].map((p) => {
        const cur = route.level === p.id;
        return (
          <a key={p.id} href={`#/${p.id}`} style={p.id === 'about' ? { marginTop: 16 } : undefined} aria-current={cur ? 'page' : undefined} aria-label={collapsed ? p.name : undefined}
            onClick={(e) => { e.preventDefault(); navigate({ level: p.id }); }}
            className={`flex items-center gap-2.5 min-h-12 py-1.5 pl-1.5 pr-2.5 rounded-[14px] border-[1.5px] no-underline text-text hover:border-bbb-blue ${cur ? 'border-bbb-blue bg-[rgb(15_112_215/.07)] shadow-[0_0_0_4px_rgb(15_112_215/.14)]' : 'border-border bg-white'}`}>
            <span className={`flex items-center justify-center w-[34px] h-[34px] rounded-lg flex-none ${cur ? 'bg-bbb-blue text-white' : 'bg-panel-2 text-muted'}`}><LevelIcon level={p.id} /></span>
            {!collapsed && <span className="flex-1 text-[15px] font-medium">{p.name}</span>}
            {!collapsed && <span className="font-mono text-xs text-muted">{p.count}</span>}
          </a>
        );
      })}
    </nav>
  );
}

export function Footer() {
  const b = data.build;
  return (
    <footer className="flex flex-wrap justify-between gap-3 text-sm text-muted pt-1">
      <div className="flex flex-wrap gap-2 items-center">
        Navigate: <Kbd>Backspace</Kbd> up · <Kbd>/</Kbd> find · <Kbd>F</Kbd> present · <Kbd>+</Kbd><Kbd>−</Kbd><Kbd>0</Kbd> zoom · <Kbd>←</Kbd><Kbd>→</Kbd> code steps · <Kbd>?</Kbd> keys
      </div>
      <div className="font-mono text-xs flex flex-wrap gap-3">
        <span>Logo: BigBlueButton project</span>
        <span>content {typeof b === 'string' ? b : `${b.commit} · ${b.date}${b.dirty ? ' + local changes' : ''}`}</span>
      </div>
    </footer>
  );
}
