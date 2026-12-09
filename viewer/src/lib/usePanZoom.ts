// Pan and zoom without a library (design §7.6, R-5).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface View { s: number; x: number; y: number }
const MIN = 0.1, MAX = 8, MARGIN = 24;

export function usePanZoom(width: number, height: number, key: string) {
  const paneRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ s: 1, x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const viewRef = useRef(view);
  viewRef.current = view;
  const dragged = useRef(false);

  const fit = useCallback(() => {
    const el = paneRef.current;
    if (!el || !width || !height) return;
    const r = el.getBoundingClientRect();
    const s = Math.min((r.width - 2 * MARGIN) / width, (r.height - 2 * MARGIN) / height, 2);
    setView({ s, x: (r.width - width * s) / 2, y: (r.height - height * s) / 2 });
  }, [width, height]);

  const zoomAt = useCallback((factor: number, px?: number, py?: number) => {
    const el = paneRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = px ?? r.width / 2, cy = py ?? r.height / 2;
    setView((v) => {
      const s = Math.min(MAX, Math.max(MIN, v.s * factor));
      const k = s / v.s;
      return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });
  }, []);

  const actual = useCallback(() => {
    const el = paneRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setView((v) => {
      const cx = r.width / 2, cy = r.height / 2;
      const k = 1 / v.s;
      return { s: 1, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });
  }, []);

  const pan = useCallback((dx: number, dy: number) => setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy })), []);

  useLayoutEffect(() => { fit(); }, [fit, key]);
  useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  // wheel (non-passive, so the page does not scroll) and pointer drag
  useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    let raf = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => zoomAt(f, e.clientX - r.left, e.clientY - r.top));
    };
    let start: { x: number; y: number; vx: number; vy: number; id: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y, id: e.pointerId };
      dragged.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dragged.current && Math.hypot(dx, dy) < 4) return; // < 4 px is a click (R-5.4)
      if (!dragged.current) { dragged.current = true; el.setPointerCapture(start.id); setActive(true); }
      const s0 = start;
      setView((v) => ({ ...v, x: s0.vx + dx, y: s0.vy + dy }));
    };
    const onUp = () => {
      if (start && dragged.current) { try { el.releasePointerCapture(start.id); } catch { /* released */ } }
      start = null;
      setActive(false);
    };
    // a drag must not end in a click on a hotspot
    const onClickCapture = (e: MouseEvent) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('click', onClickCapture, true);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('click', onClickCapture, true);
    };
  }, [zoomAt]);

  return { paneRef, view, active, fit, zoomAt, actual, pan };
}
