import { useRef } from 'react';
import { Icon } from '../Icon/index.jsx';
import { compact, COLS } from './layout.js';
import './styles.css';
import { useAnnounce } from '../_core/announce.js';

export { compact } from './layout.js';
const ROW = 96;

/**
 * 12-column widget grid. items: [{id,x,y,w,h,node}]. In edit mode widgets drag (handle) and resize (corner) with snap;
 * keyboard: Alt+Arrows move, Alt+Shift+Arrows resize. Emits the compacted layout.
 * @param {{items:any[], onLayout?:(items:any[])=>void, editable?:boolean, labels?:{move:string,resize:string}}} props
 */
export function WidgetGrid({ items, onLayout, editable, labels = { move: 'Move widget', resize: 'Resize widget' } }) {
  const ref = useRef(null);
  const say = useAnnounce();
  const change = (id, patch) => onLayout?.(compact(items.map((i) => (i.id === id ? { ...i, ...patch } : i)), id));
  const drag = (it, mode) => (e) => {
    e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId);
    const cw = ref.current.clientWidth / COLS; const sx = e.clientX; const sy = e.clientY; const o = { ...it };
    const move = (ev) => {
      const dx = Math.round((ev.clientX - sx) / cw); const dy = Math.round((ev.clientY - sy) / ROW);
      change(it.id, mode === 'move' ? { x: o.x + dx, y: o.y + dy } : { w: Math.max(2, o.w + dx), h: Math.max(2, o.h + dy) });
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const onKey = (it) => (e) => {
    if (!editable || !e.altKey || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const patch = e.shiftKey ? { w: Math.max(2, it.w + d[0]), h: Math.max(2, it.h + d[1]) } : { x: Math.max(0, it.x + d[0]), y: Math.max(0, it.y + d[1]) };
    change(it.id, patch);
    const n = { ...it, ...patch };
    say('moved_grid', { item: e.currentTarget.getAttribute('aria-label') || e.currentTarget.querySelector('h1,h2,h3,h4,[role=heading]')?.textContent || it.id, x: n.x + 1, y: n.y + 1, w: n.w, h: n.h });
  };
  return (
    <div ref={ref} className={`dq-wgrid ${editable ? 'is-edit' : ''}`} style={{ gridAutoRows: ROW }}>
      {items.map((it) => (
        <div key={it.id} className="dq-wgrid__item" tabIndex={editable ? 0 : undefined} onKeyDown={onKey(it)} data-widget-id={it.id}
          style={{ gridColumn: `${it.x + 1} / span ${it.w}`, gridRow: `${it.y + 1} / span ${it.h}` }}>
          {it.node}
          {editable && <button type="button" className="dq-wgrid__move" aria-label={labels.move} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight" onPointerDown={drag(it, 'move')}><Icon name="drag" size={14} /></button>}
          {editable && <button type="button" className="dq-wgrid__size" aria-label={labels.resize} aria-keyshortcuts="Alt+Shift+ArrowUp Alt+Shift+ArrowDown Alt+Shift+ArrowLeft Alt+Shift+ArrowRight" onPointerDown={drag(it, 'size')} />}
        </div>
      ))}
    </div>
  );
}
