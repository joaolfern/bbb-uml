// Inline PlantUML SVG (base layer, set once, never touched again; C-2) plus a React
// overlay <svg> with the same viewBox for hotspots and highlights (design §7.4).
import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { data } from '../data.ts';
import { usePanZoom } from '../lib/usePanZoom.ts';

export interface Box { x: number; y: number; w: number; h: number }
export interface Geometry {
  root: SVGSVGElement;
  box: (alias: string, label?: string) => Box | null;
  link: (id: string) => { paths: string[]; polygons: string[] } | null;
}

/** Find an element's box: by data-qualified-name (F-1), else by exact <text> (F-3). */
export function makeGeometry(root: SVGSVGElement, labels: Record<string, string>): Geometry {
  const cache = new Map<string, Box | null>();
  const bb = (el: SVGGraphicsElement): Box => { const b = el.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const box = (alias: string, label?: string): Box | null => {
    if (cache.has(alias)) return cache.get(alias)!;
    let res: Box | null = null;
    let el = root.querySelector<SVGGraphicsElement>(`[data-qualified-name="${CSS.escape(alias)}"]`);
    if (!el) {
      const nested = [...root.querySelectorAll<SVGGraphicsElement>('[data-qualified-name]')].filter((e) => e.getAttribute('data-qualified-name')!.endsWith('.' + alias));
      if (nested.length === 1) el = nested[0];
    }
    if (el) {
      // an entity's first shape is its outline; the group box includes labels that may stick out
      const shape = el.querySelector<SVGGraphicsElement>(':scope > rect, :scope > path, :scope > polygon, :scope > ellipse');
      res = bb(shape ?? el);
    } else {
      const text = label ?? labels[alias];
      const texts = [...root.querySelectorAll<SVGTextElement>('text')].filter((t) => t.textContent === text);
      if (texts.length === 1) {
        const tb = bb(texts[0]);
        let best: Box | null = null;
        for (const s of root.querySelectorAll<SVGGraphicsElement>('rect, path, polygon')) {
          const b = bb(s);
          if (b.w < tb.w || b.h < tb.h) continue;
          if (b.x <= tb.x + 0.5 && b.y <= tb.y + 0.5 && b.x + b.w >= tb.x + tb.w - 0.5 && b.y + b.h >= tb.y + tb.h - 0.5) {
            if (!best || b.w * b.h < best.w * best.h) best = b;
          }
        }
        res = best ?? { x: tb.x - 8, y: tb.y - 8, w: tb.w + 16, h: tb.h + 16 };
      }
    }
    cache.set(alias, res);
    return res;
  };
  const link = (id: string) => {
    const g = root.querySelector(`g#${CSS.escape(id)}`);
    if (!g) return null;
    return {
      paths: [...g.querySelectorAll('path')].map((p) => p.getAttribute('d') ?? ''),
      polygons: [...g.querySelectorAll('polygon')].map((p) => p.getAttribute('points') ?? ''),
    };
  };
  return { root, box, link };
}

const Base = memo(function Base({ id }: { id: string }) {
  return <div className="uml-base" dangerouslySetInnerHTML={{ __html: data.diagrams[id].svg }} />;
});

export interface CanvasApi { zoomAt: (f: number) => void; fit: () => void; actual: () => void; pan: (dx: number, dy: number) => void }
export const activeCanvas: { current: CanvasApi | null } = { current: null };

export function DiagramCanvas({ id, overlay, onBaseClick, toolbar, height = 'clamp(420px, calc(100vh - 200px), 900px)' }: {
  id: string;
  overlay?: (g: Geometry, scale: number) => ReactNode;
  onBaseClick?: (e: React.MouseEvent) => void;
  toolbar?: (z: { zoomIn: () => void; zoomOut: () => void; fit: () => void; scale: number }) => ReactNode;
  height?: string;
}) {
  const d = data.diagrams[id];
  const [, , w, h] = d.viewBox;
  const { paneRef, view, active, fit, zoomAt, actual, pan } = usePanZoom(w, h, id);
  const baseRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);

  useLayoutEffect(() => {
    const svg = baseRef.current?.querySelector('svg');
    setGeo(svg ? makeGeometry(svg, d.labels) : null);
  }, [id, d.labels]);

  useEffect(() => {
    const api = { zoomAt, fit, actual, pan };
    activeCanvas.current = api;
    return () => { if (activeCanvas.current === api) activeCanvas.current = null; };
  }, [zoomAt, fit, actual, pan]);

  return (
    <div className="flex flex-col">
      {toolbar?.({ zoomIn: () => zoomAt(1.25), zoomOut: () => zoomAt(0.8), fit, scale: view.s })}
      <div ref={paneRef} className="relative overflow-hidden bg-panel-2 touch-none select-none" style={{ height, cursor: active ? 'grabbing' : 'grab' }}>
        <div
          className="absolute left-0 top-0 origin-top-left bg-white"
          style={{ width: w, height: h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, willChange: active ? 'transform' : undefined, boxShadow: '0 0 0 1px #dfe3ec' }}
        >
          <div ref={baseRef} onClick={onBaseClick}><Base id={id} /></div>
          {geo && overlay && (
            <svg className="absolute left-0 top-0 overflow-visible pointer-events-none" width={w} height={h} viewBox={d.viewBox.join(' ')}>
              {overlay(geo, view.s)}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

export function ZoomControls({ zoomIn, zoomOut, fit, scale }: { zoomIn: () => void; zoomOut: () => void; fit: () => void; scale: number }) {
  const b = 'min-w-9 h-9 px-2 border border-border rounded-lg bg-white font-mono text-[13px] text-text cursor-pointer hover:border-bbb-blue';
  return (
    <div role="toolbar" aria-label="Zoom" className="flex items-center gap-1.5">
      <button type="button" aria-label="Zoom out (-)" className={b} onClick={zoomOut}>−</button>
      <span className="font-mono text-xs text-muted min-w-11 text-center" aria-live="off">{Math.round(scale * 100)}%</span>
      <button type="button" aria-label="Zoom in (+)" className={b} onClick={zoomIn}>+</button>
      <button type="button" aria-label="Fit to pane (0)" className={b} onClick={fit}>Fit</button>
    </div>
  );
}
