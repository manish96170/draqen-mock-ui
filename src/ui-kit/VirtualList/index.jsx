import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import './styles.css';

/** Row role per container role. Use 'list' when rows hold interactive controls (listbox options must be presentational). */
const ROW_ROLE = { listbox: 'option', list: 'listitem', rowgroup: 'row', grid: 'row' };

/**
 * Windowed fixed-height list with roving keyboard (Up/Down/Home/End/PageUp/PageDown).
 * Only the first visible index is React state, so scrolling re-renders once per row boundary.
 * @param {{count:number,rowHeight:number,renderRow:(i:number,active:boolean)=>any,overscan?:number,activeIndex?:number,onActiveChange?:(i:number)=>void,onKeyDown?:(e:KeyboardEvent,i:number)=>void,label?:string,getRowKey?:(i:number)=>string,ref?:any,role?:string}} props
 */
export function VirtualList({ count, rowHeight, renderRow, overscan = 8, activeIndex = 0, onActiveChange, onKeyDown, label, getRowKey, ref, role = 'listbox', className = '' }) {
  const box = useRef(null);
  const [start, setStart] = useState(0);
  const [vh, setVh] = useState(600);
  const update = useCallback(() => {
    const el = box.current; if (!el) return;
    const s = Math.max(0, Math.floor(el.scrollTop / rowHeight) - overscan);
    setStart((p) => (p === s ? p : s));
  }, [rowHeight, overscan]);
  useEffect(() => {
    const el = box.current;
    const ro = new ResizeObserver(() => { setVh(el.clientHeight); update(); });
    ro.observe(el); update();
    return () => ro.disconnect();
  }, [update]);
  const scrollTo = useCallback((i) => {
    const el = box.current; if (!el) return;
    const top = i * rowHeight;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + rowHeight > el.scrollTop + el.clientHeight) el.scrollTop = top + rowHeight - el.clientHeight;
  }, [rowHeight]);
  useImperativeHandle(ref, () => ({ scrollToIndex: scrollTo, element: box.current }), [scrollTo]);
  useEffect(() => { scrollTo(activeIndex); }, [activeIndex, scrollTo]);

  const move = (n) => { const i = Math.max(0, Math.min(count - 1, n)); onActiveChange?.(i); };
  const keys = (e) => {
    if (e.target !== e.currentTarget && e.target.closest('input,textarea,select,[contenteditable]')) return;
    const page = Math.max(1, Math.floor(vh / rowHeight) - 1);
    const map = { ArrowDown: activeIndex + 1, ArrowUp: activeIndex - 1, Home: 0, End: count - 1, PageDown: activeIndex + page, PageUp: activeIndex - page };
    if (e.key in map) { e.preventDefault(); move(map[e.key]); return; }
    onKeyDown?.(e, activeIndex);
  };
  const visible = Math.ceil(vh / rowHeight) + overscan * 2;
  const end = Math.min(count, start + visible);
  const rows = [];
  for (let i = start; i < end; i++) {
    rows.push(<div key={getRowKey ? getRowKey(i) : i} role={ROW_ROLE[role] || 'row'} {...(role === 'listbox' ? { 'aria-selected': i === activeIndex } : { 'aria-current': i === activeIndex || undefined })} {...(role === 'rowgroup' || role === 'grid' ? { 'aria-rowindex': i + 2 } : { 'aria-posinset': i + 1, 'aria-setsize': count })}
      className="dq-vl__row" style={{ height: rowHeight, transform: `translateY(${i * rowHeight}px)` }}>{renderRow(i, i === activeIndex)}</div>);
  }
  return (
    <div ref={box} className={`dq-vl ${className}`} role={role} aria-label={label} tabIndex={0} onScroll={update} onKeyDown={keys}
      aria-rowcount={role === 'grid' ? count : undefined}>
      <div className="dq-vl__spacer" style={{ height: count * rowHeight }}>{rows}</div>
    </div>
  );
}
