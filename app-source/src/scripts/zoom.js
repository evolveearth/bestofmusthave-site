// Semantic zoom: one shared piece for every marketplace and blog (Dec 7 2026).
// Zoomed out you see only title boxes; each step in fades in more words; the deepest step is the full page.
// Everything stays on one screen: zooming replaces scrolling. No design of its own: the controls use chakras.css tokens only.
// Inputs: the + and - buttons (phones), the + and - keys, the mouse wheel or trackpad pinch over the zoom area,
// and a two-finger pinch inside the zoom area. The page owns what each level shows and the address of each level.
//
// Use:
//   import { createZoom, zoomControls } from './zoom.js';
//   const z = createZoom({ area: el, get: () => level, set: (n, how) => { level = n; render(); }, min: 0, max: 3,
//                          canGo: n => true });
//   host.innerHTML = zoomControls(level, ['Map', 'Summary', 'Details', 'Full page']);   // buttons carry data-zoom="in|out"
// Copy kept for other sites: /mnt/project-files/shared/semantic-zoom/

export const LEVEL_NAMES = ['Map', 'Summary', 'Details', 'Full page'];

export function zoomControls(level, names = LEVEL_NAMES, min = 0, max = names.length - 1) {
  const n = names[level] || '';
  return `<span class="zm" role="group" aria-label="Zoom: ${n}">`
    + `<button class="zm-b" data-zoom="out" aria-label="Zoom out" title="Zoom out (minus key)"${level <= min ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button>`
    + `<span class="zm-l" aria-live="polite"><span class="zm-dots" aria-hidden="true">${names.map((_, i) => `<i class="${i <= level ? 'on' : ''}"></i>`).join('')}</span><span class="zm-n">${n}</span></span>`
    + `<button class="zm-b" data-zoom="in" aria-label="Zoom in" title="Zoom in (plus key)"${level >= max ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg></button>`
    + `</span>`;
}

export function createZoom({ area, get, set, min = 0, max = 3, canGo = () => true, active = () => true, doc = document }) {
  let busy = 0, acc = 0, pinch = null;
  const go = (n, how) => {
    n = Math.max(min, Math.min(max, n));
    const cur = get();
    if (n === cur || !canGo(n, how)) return false;
    const now = Date.now(); if (now < busy) return false; busy = now + 320;
    const host = typeof area === 'function' ? area() : area;
    if (host) { host.dataset.zdir = n > cur ? 'in' : 'out'; clearTimeout(go.t); go.t = setTimeout(() => { delete host.dataset.zdir; }, 520); }
    set(n, how);
    return true;
  };
  const step = (d, how) => go(get() + d, how);
  // Buttons anywhere on the page.
  doc.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-zoom]'); if (!b || b.disabled || !active()) return;
    e.preventDefault(); step(b.dataset.zoom === 'in' ? 1 : -1, 'button');
  });
  // Keys: + or = zooms in, - zooms out. Ignored while typing in a field.
  doc.addEventListener('keydown', e => {
    if (!active() || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); step(1, 'key'); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); step(-1, 'key'); }
  });
  // Wheel and trackpad pinch over the zoom area: the page never scrolls, so the wheel moves in and out instead.
  const onWheel = e => {
    if (!active()) return;
    const host = typeof area === 'function' ? area() : area; if (!host || !host.contains(e.target)) return;
    e.preventDefault();
    acc += e.deltaY * (e.ctrlKey ? 6 : 1);
    if (Math.abs(acc) < 80) return;
    const d = acc < 0 ? 1 : -1; acc = 0; step(d, 'wheel');
  };
  doc.addEventListener('wheel', onWheel, { passive: false });
  // Two-finger pinch inside the zoom area (the area sets touch-action so the browser's own zoom stays elsewhere).
  doc.addEventListener('touchstart', e => {
    const host = typeof area === 'function' ? area() : area;
    if (!active() || e.touches.length !== 2 || !host || !host.contains(e.target)) { pinch = null; return; }
    pinch = dist(e.touches);
  }, { passive: true });
  doc.addEventListener('touchmove', e => {
    if (!pinch || e.touches.length !== 2) return;
    const r = dist(e.touches) / pinch;
    if (r > 1.3) { pinch = dist(e.touches); step(1, 'pinch'); } else if (r < 0.75) { pinch = dist(e.touches); step(-1, 'pinch'); }
  }, { passive: true });
  doc.addEventListener('touchend', () => { pinch = null; }, { passive: true });
  return { go, step };
}
function dist(t) { const a = t[0], b = t[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1; }
