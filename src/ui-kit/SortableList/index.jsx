import { useRef, useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';
import { useAnnounce } from '../_core/announce.js';

const move = (arr, from, to) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(Math.max(0, Math.min(a.length, to)), 0, x); return a; };

/** Index the pointer is over, from the vertical midpoints of the direct <li> children. */
const overIndex = (ul, y) => {
  const rows = [...ul.children];
  const i = rows.findIndex((r) => y < r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2);
  return i < 0 ? rows.length - 1 : i;
};

/**
 * Reorderable list: pointer-drag the grip (mouse, touch, pen), or Alt+Up / Alt+Down on a focused row.
 * @param {{items:any[], getId?:(i:any)=>string, onReorder:(items:any[])=>void, renderItem:(item:any, index:number)=>any, label:string, moveLabel?:string, plain?:boolean}} props
 */
export function SortableList({ items, getId = (i) => i.id, onReorder, renderItem, label, moveLabel, plain }) {
  const L = useKitLabels();
  const say = useAnnounce();
  moveLabel ??= L.reorder;
  const [drag, setDrag] = useState(null);
  const ul = useRef(null);
  const said = (row, to) => say('moved_pos', { item: row?.textContent?.trim().slice(0, 60), n: to + 1, total: items.length });
  const key = (e, i) => {
    if (!e.altKey || !/^Arrow(Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to >= 0 && to < items.length) { const row = e.currentTarget; const list = row.parentElement; onReorder(move(items, i, to)); said(row, to); requestAnimationFrame(() => { const t = list?.children[to]; t?.focus({ preventScroll: true }); t?.scrollIntoView?.({ block: 'nearest' }); }); }
  };
  const start = (e, from) => {
    if (e.button > 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDrag({ from, over: from });
  };
  const track = (e) => drag && setDrag({ ...drag, over: overIndex(ul.current, e.clientY) });
  const end = (e) => {
    if (!drag) return;
    const over = e.type === 'pointercancel' ? drag.from : overIndex(ul.current, e.clientY);
    if (over !== drag.from) { onReorder(move(items, drag.from, over)); said(ul.current.children[drag.from], over); }
    setDrag(null);
  };
  return (
    <ul ref={ul} className={cx('dq-sortable', plain && 'dq-sortable--plain')} aria-label={label}>
      {items.map((it, i) => (
        <li key={getId(it)} className="dq-sortable__item" tabIndex={0} aria-label={`${moveLabel}: Alt+Up / Alt+Down`} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
          data-dragging={drag?.from === i || undefined} data-drop={drag && drag.over === i && drag.from !== i ? (drag.over < drag.from ? 'before' : 'after') : undefined}
          onKeyDown={(e) => e.target === e.currentTarget && key(e, i)}>
          <span className="dq-sortable__grip" aria-hidden="true" onPointerDown={(e) => start(e, i)} onPointerMove={track} onPointerUp={end} onPointerCancel={end}><Icon name="drag" size={14} /></span>
          <div className="dq-sortable__body">{renderItem(it, i)}</div>
        </li>
      ))}
    </ul>
  );
}
