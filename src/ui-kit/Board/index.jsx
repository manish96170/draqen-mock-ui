import { useRef, useState } from 'react';
import { EmptyState } from '../EmptyState/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';
import { useAnnounce } from '../_core/announce.js';

/**
 * Kanban columns with HTML5 drag-and-drop. `onMove(itemId, toColumnId)`.
 * Keyboard: focus a card, press [ or ] to move it to the previous or next column (08: Alt+Left/Right are browser back/forward).
 * @param {{columns:{id:string,title:any,count?:number,items:{id:string}[]}[], renderCard:(item:any)=>any, onMove:(id:string,to:string)=>void, perColumn?:number}} props
 */
export function Board({ columns, renderCard, onMove, perColumn = 60, label = 'Board', moreLabel }) {
  const L = useKitLabels();
  const say = useAnnounce();
  const root = useRef(null);
  moreLabel ??= L.show_more;
  const [over, setOver] = useState(null);
  const [limit, setLimit] = useState({});
  const moved = (item, to, refocus) => {
    onMove(item.id, to.id);
    say('moved_col', { item: item.key || item.title || item.id, column: typeof to.title === 'string' ? to.title : to.label || to.id });
    if (refocus) requestAnimationFrame(() => { const w = root.current?.querySelector(`[data-card-id="${CSS.escape(String(item.id))}"]`); (w?.querySelector('[tabindex="0"], button, a[href]') || w)?.focus({ preventScroll: true }); });
  };
  const keyMove = (e, col, item) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== '[' && e.key !== ']')) return;
    const i = columns.findIndex((c) => c.id === col.id) + (e.key === ']' ? 1 : -1);
    if (columns[i]) { e.preventDefault(); moved(item, columns[i], true); }
  };
  return (
    <div ref={root} className="dq-board" role="group" aria-label={label}>
      {columns.map((col) => {
        const n = limit[col.id] || perColumn;
        return (
          <section key={col.id} className={`dq-board__col ${over === col.id ? 'is-over' : ''}`} aria-label={col.label || col.id}
            onDragOver={(e) => { e.preventDefault(); setOver(col.id); }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) moved(col.items.find((x) => x.id === id) || columns.flatMap((c) => c.items).find((x) => x.id === id) || { id }, col); }}>
            <header className="dq-board__head">{col.title}{col.total ?? <span className="dq-board__count">{col.count ?? col.items.length}</span>}</header>
            <div className="dq-board__cards">
              {col.items.slice(0, n).map((it) => (
                <div key={it.id} data-card-id={it.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', it.id)} onKeyDown={(e) => keyMove(e, col, it)}>{renderCard(it)}</div>
              ))}
              {col.items.length > n && <button className="dq-board__more" onClick={() => setLimit({ ...limit, [col.id]: n + perColumn })}>{moreLabel} ({col.items.length - n})</button>}
              {!col.items.length && <EmptyState icon="board" title="—" />}
            </div>
          </section>
        );
      })}
    </div>
  );
}
