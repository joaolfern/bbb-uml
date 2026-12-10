import { Tooltip } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import type { Route } from './types.ts';
import { useHashRoute, canonicalPath, diagramTitle, lastArch as lastArchRoute, ARCH_TAB_NAMES, DEFAULT_TAB } from './lib/route.ts';
import { activeCanvas } from './components/DiagramCanvas.tsx';
import { Topbar, LevelBand, LayerLadder, Footer } from './components/Shell.tsx';
import { ArchitectureView } from './components/ArchitectureView.tsx';
import { DesignIndex, DesignView } from './components/DesignViews.tsx';
import { CodePage } from './components/CodePage.tsx';
import { SkillsView } from './components/SkillsView.tsx';
import { PromptsView } from './components/PromptsView.tsx';
import { AboutView } from './components/AboutView.tsx';
import { FindDialog, ShortcutsDialog } from './components/Dialogs.tsx';

function viewName(r: Route): string {
  if (r.level === 'architecture') return `Architecture, ${ARCH_TAB_NAMES[r.tab]}${r.select ? `, ${r.select} selected` : ''}`;
  if (r.level === 'design') return r.diagram ? `Design, ${diagramTitle(r.diagram)}` : `Design index${r.subsystem ? `, ${r.subsystem}` : ''}`;
  if (r.level === 'about') return 'About';
  if (r.level === 'prompts') return r.session ? `Prompts, ${r.session}` : 'Prompts';
  if (r.level === 'skills') return r.skill ? `Skills, ${r.skill}` : 'Skills';
  return `Code, ${diagramTitle(r.diagram)}`;
}

export default function App() {
  const { route, navigate, unknown } = useHashRoute();
  const [find, setFind] = useState(false);
  const [keys, setKeys] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [full, setFull] = useState(false);
  const [hidePanel, setHidePanel] = useState(false);
  const [toast, setToast] = useState<string | null>(unknown ? 'That link names no view; showing the Architecture level.' : null);
  const lastArch = useRef<Route>({ level: 'architecture', tab: DEFAULT_TAB });
  const lastDesign = useRef<Route>({ level: 'design', by: 'subsystem' });
  if (route.level === 'architecture') { lastArch.current = route; lastArchRoute.current = route; }
  if (route.level === 'design') lastDesign.current = route;
  if (route.level === 'code') lastDesign.current = { level: 'design', diagram: route.diagram, via: route.via };

  useEffect(() => { if (unknown) setToast('That link names no view; showing the Architecture level.'); }, [unknown]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => { document.title = `${viewName(route)} — BigBlueButton reverse-engineered UML`; }, [route]);

  // Scroll back to the top when the view changes (a new level, tab, diagram, module or grouping).
  // Changes inside one view (a selection, a connection kind, a Code step) keep the scroll position.
  const viewKey = route.level === 'architecture' ? `a:${route.tab}`
    : route.level === 'design' ? `d:${route.diagram ?? ''}:${route.by ?? ''}:${route.subsystem ?? ''}:${route.pattern ?? ''}`
      : route.level === 'prompts' ? `p:${route.session ?? ''}` : route.level === 'skills' ? `m:${route.skill ?? ''}` : route.level === 'about' ? 'about' : `c:${route.diagram}`;
  useEffect(() => {
    window.scrollTo(0, 0);
    const root = document.getElementById('app-root');
    if (root) root.scrollTop = 0;
  }, [viewKey]);

  const togglePresent = () => {
    const el = document.getElementById('app-root');
    if (!document.fullscreenElement) el?.requestFullscreen?.().catch(() => setFull((f) => !f));
    else document.exitFullscreen();
  };
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  const up = () => {
    const p = canonicalPath(route);
    if (route.level === 'architecture' && route.tab !== DEFAULT_TAB) { navigate({ ...route, tab: DEFAULT_TAB }); return; }
    // the Design index (filtered or not) is one step of the Design level: going up leaves the level (design §4.1)
    if (route.level === 'design' && !route.diagram) { navigate(lastArch.current); return; }
    if (p.length >= 2) navigate(p[p.length - 2].route);
  };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (find || keys) return;
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.ctrlKey || e.metaKey) return;
      const c = activeCanvas.current;
      switch (e.key) {
        case '/': e.preventDefault(); setFind(true); return;
        case '?': e.preventDefault(); setKeys(true); return;
        case 'f': case 'F': if (!e.altKey) { e.preventDefault(); togglePresent(); } return;
        case 'l': case 'L': if (!e.altKey) { e.preventDefault(); setCollapsed((x) => !x); } return;
        case 'e': case 'E': if (!e.altKey) { e.preventDefault(); setHidePanel((x) => !x); } return;
        case 'Backspace': e.preventDefault(); up(); return;
        case 'Escape': if (route.level === 'architecture' && (route.select || route.kind)) navigate({ ...route, select: undefined, kind: undefined }); return;
      }
      if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); up(); return; }
      if (!c || e.altKey || route.level === 'code') return;
      const step = 60;
      const map: Record<string, () => void> = {
        '+': () => c.zoomAt(1.25), '=': () => c.zoomAt(1.25), '-': () => c.zoomAt(0.8), '0': () => c.fit(), '1': () => c.actual(),
        ArrowLeft: () => c.pan(step, 0), ArrowRight: () => c.pan(-step, 0), ArrowUp: () => c.pan(0, step), ArrowDown: () => c.pan(0, -step),
      };
      // arrows pan only when focus is on the canvas area or the page body, never inside a control
      if (e.key.startsWith('Arrow') && t.closest('button, a, [role="button"], [role="tab"], [role="link"]') && !t.closest('svg')) return;
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  let main;
  if (route.level === 'architecture') main = <ArchitectureView route={route} navigate={navigate} />;
  else if (route.level === 'design' && route.diagram) main = <DesignView key={route.diagram} id={route.diagram} via={route.via} navigate={navigate} />;
  else if (route.level === 'design') main = <DesignIndex route={route as Extract<Route, { level: 'design'; by: 'subsystem' | 'pattern' | 'coverage' }>} navigate={navigate} />;
  else if (route.level === 'prompts') main = <PromptsView route={route} navigate={navigate} />;
  else if (route.level === 'skills') main = <SkillsView route={route} navigate={navigate} />;
  else if (route.level === 'about') main = <AboutView />;
  else main = <CodePage key={route.diagram} route={route as Extract<Route, { level: 'code' }>} navigate={navigate} />;

  return (
    <div id="app-root" className={`h-full bg-bg overflow-auto ${hidePanel ? 'hide-panel' : ''} ${full ? 'present' : ''}`}>
      <Tooltip.Provider delayDuration={300}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-2">Skip to content</a>
        <Topbar compact={full} onFind={() => setFind(true)} onPresent={togglePresent} onKeys={() => setKeys(true)} level={route.level} route={route} navigate={navigate} />
        {!full && <LevelBand route={route} navigate={navigate} />}
        <div className="app-body max-w-[1480px] mx-auto px-8 pt-6 pb-7 flex flex-col gap-5">
          <div className="app-row flex flex-wrap gap-6 items-start">
            <div className={`sticky-col bleed ${collapsed ? 'flex-[0_0_4rem]' : 'flex-[0_0_13rem]'}`}>
              <LayerLadder route={route} navigate={navigate} collapsed={collapsed} lastArch={lastArch.current} lastDesign={lastDesign.current} />
            </div>
            <main id="main" className="contents">{main}</main>
          </div>
          {!full && <Footer />}
        </div>
        <div aria-live="polite" className="sr-only">{viewName(route)}</div>
        {toast && (
          <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg bg-text text-white text-sm shadow-lg z-50">{toast}</div>
        )}
        <FindDialog open={find} onOpenChange={setFind} navigate={navigate} />
        <ShortcutsDialog open={keys} onOpenChange={setKeys} />
      </Tooltip.Provider>
    </div>
  );
}
