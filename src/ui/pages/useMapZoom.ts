import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';

/**
 * Zooming and dragging a map (the world map, 2026-10-22: the owner asked for a much larger, closer-up
 * world). `z` is how far in (1 is the whole map); `ox`, `oy` are the top-left of what is shown, as a
 * share of the whole map. A wheel or a pinch zooms about the point under it; a drag moves the view;
 * a drag is never also a press, so a place is pressed only when the pointer did not move.
 */
export const MAP_ZOOM_MAX = 4;
/**
 * Once the whole map would be this many pixels wide, and is at least this far in, each region's
 * hunting grounds are named on it. Every name is sized to the map, so the zoom keeps them apart and
 * the width keeps them readable: a phone needs to be further in than a wide monitor before a
 * ground's small italic name is big enough to read.
 */
export const MAP_DETAIL_PX = 1200;
const MAP_DETAIL_ZOOM = 1.7;
const DRAG_PX = 6;

export function useMapZoom(limits: { min: number; max: number } = { min: 1, max: MAP_ZOOM_MAX }) {
  const range = useRef(limits);
  range.current = limits;
  const [view, setView] = useState({ z: limits.min, ox: 0, oy: 0 });
  const [width, setWidth] = useState(0);
  const box = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; moved: boolean; last: { x: number; y: number } | null }>({ dist: 0, moved: false, last: null });

  const clamp = (z: number, ox: number, oy: number) => {
    const zz = Math.max(range.current.min, Math.min(range.current.max, z));
    const span = 1 / zz;
    return { z: zz, ox: Math.max(0, Math.min(1 - span, ox)), oy: Math.max(0, Math.min(1 - span, oy)) };
  };

  /** Zoom by a factor about a point given as a share of the box (0 to 1 across). */
  const zoomAt = useCallback((factor: number, fx = 0.5, fy = 0.5) => {
    setView((v) => {
      const z = Math.max(range.current.min, Math.min(range.current.max, v.z * factor));
      // The map point under (fx, fy) stays under it.
      const mx = v.ox + fx / v.z;
      const my = v.oy + fy / v.z;
      return clamp(z, mx - fx / z, my - fy / z);
    });
  }, []);

  const share = (clientX: number, clientY: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !r.width || !r.height) return { fx: 0.5, fy: 0.5, w: 1, h: 1 };
    return { fx: (clientX - r.left) / r.width, fy: (clientY - r.top) / r.height, w: r.width, h: r.height };
  };

  // The wheel, on a listener that may stop the page scrolling: scrolling up zooms in; scrolling down
  // zooms out, and once the whole map is in view the page scrolls as it always did.
  const zRef = useRef(1);
  zRef.current = view.z;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0 && zRef.current <= range.current.min) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    setWidth(el.clientWidth);
    const sized = new ResizeObserver(() => setWidth(el.clientWidth));
    sized.observe(el);
    return () => {
      el.removeEventListener('wheel', onWheel);
      sized.disconnect();
    };
  }, [zoomAt]);

  const onPointerDown = (e: ReactPointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gesture.current = { dist: spread(), moved: false, last: { x: e.clientX, y: e.clientY } };
  };

  const spread = () => {
    const ps = [...pointers.current.values()];
    return ps.length >= 2 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size >= 2) {
      // A pinch: zoom about the middle of the two fingers.
      const d = spread();
      if (g.dist > 0 && d > 0) {
        const ps = [...pointers.current.values()];
        const { fx, fy } = share((ps[0].x + ps[1].x) / 2, (ps[0].y + ps[1].y) / 2);
        zoomAt(d / g.dist, fx, fy);
      }
      g.dist = d;
      g.moved = true;
      return;
    }
    if (!g.last) return;
    const dx = e.clientX - g.last.x;
    const dy = e.clientY - g.last.y;
    if (!g.moved && Math.hypot(dx, dy) < DRAG_PX) return;
    g.moved = true;
    g.last = { x: e.clientX, y: e.clientY };
    const { w, h } = share(e.clientX, e.clientY);
    setView((v) => (v.z <= 1 ? v : clamp(v.z, v.ox - dx / w / v.z, v.oy - dy / h / v.z)));
  };

  // The click a browser sends straight after a drag ends; any later click (a key, a fresh press) counts.
  const swallowUntil = useRef(0);
  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current.dist = 0;
    if (pointers.current.size === 0) {
      if (gesture.current.moved) swallowUntil.current = performance.now() + 300;
      gesture.current = { dist: 0, moved: false, last: null };
    }
  };

  // A press let go outside the board never reaches it, and the board went on thinking the pointer
  // was down (the 2026-11-14 tree review). Any release, anywhere, ends it.
  useEffect(() => {
    const release = (e: PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) gesture.current.dist = 0;
      if (pointers.current.size === 0) gesture.current = { dist: 0, moved: false, last: null };
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  /** A press that ended a drag or a pinch is not a press on whatever lies under it. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (performance.now() < swallowUntil.current) {
      e.preventDefault();
      e.stopPropagation();
      swallowUntil.current = 0;
    }
  };

  return {
    ...view,
    /** Close enough to name the small places (MAP_DETAIL_PX). */
    detail: view.z >= MAP_DETAIL_ZOOM && view.z * width >= MAP_DETAIL_PX,
    box,
    zoomIn: () => zoomAt(1.5),
    zoomOut: () => zoomAt(1 / 1.5),
    reset: () => setView({ z: 1, ox: 0, oy: 0 }),
    /** Look at a point of the map (a share of it, 0 to 1 across) from this far in. */
    focus: useCallback((fx: number, fy: number, z: number) => setView(clamp(z, fx - 0.5 / z, fy - 0.5 / z)), []),
    width,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture },
  };
}
