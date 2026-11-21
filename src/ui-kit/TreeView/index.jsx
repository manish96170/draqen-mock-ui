import { useMemo, useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useAnnounce } from '../_core/announce.js';

const kids = (nodes, id) => nodes.filter((n) => (n.parentId || null) === id);
const isUnder = (nodes, id, anc) => { for (let n = nodes.find((x) => x.id === id); n; n = nodes.find((x) => x.id === n.parentId)) if (n.id === anc) return true; return false; };

/**
 * Nested tree (role=tree). Arrows move/expand, Alt+Right indents, Alt+Left outdents, drag a node onto another to nest it.
 * `onMove(id, newParentId|null)`. Nodes: [{id,title,parentId,icon?}]. `collapsed` = ids that start closed.
 */
export function TreeView({ nodes, selectedId, onSelect, onMove, label = 'Tree', readOnly, collapsed = [] }) {
  const [open, setOpen] = useState(() => new Set(nodes.filter((n) => n.parentId && !collapsed.includes(n.parentId)).map((n) => n.parentId)));
  const [over, setOver] = useState(null);
  const say = useAnnounce();
  const moveTo = (n, parent) => { onMove?.(n.id, parent?.id ?? null); say(parent ? 'moved_tree' : 'moved_root', { item: n.title, parent: parent?.title }); };
  const flat = useMemo(() => {
    const out = [];
    const walk = (pid, depth) => kids(nodes, pid).forEach((n) => { out.push({ n, depth }); if (open.has(n.id)) walk(n.id, depth + 1); });
    walk(null, 0);
    return out;
  }, [nodes, open]);
  const toggle = (id, v) => setOpen((s) => { const x = new Set(s); (v ?? !x.has(id)) ? x.add(id) : x.delete(id); return x; });
  const key = (e, i) => {
    const { n } = flat[i];
    const hasKids = kids(nodes, n.id).length > 0;
    if (e.altKey && !readOnly && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') return moveTo(n, nodes.find((x) => x.id === nodes.find((y) => y.id === n.parentId)?.parentId));
      const sib = kids(nodes, n.parentId || null); const prev = sib[sib.findIndex((x) => x.id === n.id) - 1];
      if (prev) { toggle(prev.id, true); moveTo(n, prev); }
      return;
    }
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: flat.length - 1 }[e.key];
    if (go !== undefined) { e.preventDefault(); e.currentTarget.parentElement.children[Math.max(0, Math.min(flat.length - 1, go))]?.focus(); }
    else if (e.key === 'ArrowRight' && hasKids) { e.preventDefault(); toggle(n.id, true); }
    else if (e.key === 'ArrowLeft' && open.has(n.id)) { e.preventDefault(); toggle(n.id, false); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(n.id); }
  };
  return (
    <div role="tree" aria-label={label} className="dq-tree">
      {flat.map(({ n, depth }, i) => {
        const hasKids = kids(nodes, n.id).length > 0;
        return (
          <div key={n.id} role="treeitem" tabIndex={n.id === selectedId || (!selectedId && i === 0) ? 0 : -1} aria-level={depth + 1} aria-selected={n.id === selectedId}
            aria-expanded={hasKids ? open.has(n.id) : undefined} draggable={!readOnly} style={{ paddingInlineStart: 8 + depth * 16 }}
            className={cx('dq-tree__item', n.id === selectedId && 'is-selected', over === n.id && 'is-over')}
            onClick={() => onSelect?.(n.id)} onKeyDown={(e) => key(e, i)}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', n.id)} onDragOver={(e) => { if (!readOnly) { e.preventDefault(); setOver(n.id); } }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id && id !== n.id && !isUnder(nodes, n.id, id)) { toggle(n.id, true); moveTo(nodes.find((x) => x.id === id) || { id }, n); } }}>
            <button type="button" tabIndex={-1} className="dq-tree__twist" aria-label={open.has(n.id) ? 'Collapse' : 'Expand'} style={{ visibility: hasKids ? 'visible' : 'hidden' }}
              onClick={(e) => { e.stopPropagation(); toggle(n.id); }}><Icon name={open.has(n.id) ? 'chevronDown' : 'chevronRight'} size={12} /></button>
            <Icon name={n.icon || (hasKids ? 'folder' : 'book')} size={14} />
            <span className="dq-tree__label">{n.title}</span>
          </div>
        );
      })}
    </div>
  );
}
