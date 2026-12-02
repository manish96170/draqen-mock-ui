import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FloatingPortal, useFloating, autoUpdate, offset, flip, shift, size } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { isCommitEnter } from '../_core/ime.js';
import { Row, filterItems } from './rows.jsx';
import './styles.css';

const pickable = (r) => !r.separator && !r.heading;

/**
 * One menu level: optional filter box, rows, and (recursively) the open submenu. Keys: Up/Down/Home/End move, Right opens a submenu, Left or Esc closes one level, Enter selects,
 * digits pick rows that carry `key` (when `numberKeys`). `spec` = {items | (query)=>items, placeholder?, hint?, numberKeys?, filter?: 'always'|false}.
 */
export function Panel({ spec, depth = 0, reference, label, onClose, onBack, onAnnounce, position = 'bottom-start' }) {
  const uid = useId();
  const root = useLayerRoot();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [openId, setOpenId] = useState(null);
  useEffect(() => { if (spec.open) setOpenId(spec.open); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const input = useRef(null);
  const els = useRef({});
  const { items: src, placeholder, hint, numberKeys } = spec;
  const dynamic = typeof src === 'function';
  const rows = useMemo(() => (dynamic ? src(q) : spec.filter === false ? src : filterItems(src, q)), [src, q, dynamic, spec.filter]);
  const sel = rows.filter(pickable);
  const at = Math.min(active, Math.max(0, sel.length - 1));
  const cur = sel[at];
  const showFilter = spec.filter === 'always' || dynamic || (src.length > 8 && spec.filter !== false);
  const { refs, floatingStyles } = useFloating({ placement: position, whileElementsMounted: autoUpdate,
    middleware: [offset(depth ? 2 : 4), flip({ padding: 8, fallbackPlacements: depth ? ['left-start', 'right-end', 'left-end'] : undefined }), shift({ padding: 8 }),
      size({ padding: 8, apply({ availableHeight, elements }) { elements.floating.style.maxHeight = `${Math.max(180, availableHeight)}px`; } })] });
  useLayoutEffect(() => { if (reference instanceof Element) refs.setReference(reference); else refs.setPositionReference(reference); }, [reference, refs]);
  useEffect(() => { els.current[cur?.id]?.scrollIntoView?.({ block: 'nearest' }); }, [cur?.id]);

  const choose = (r) => {
    if (!r || r.disabled) return;
    if (r.sub) { setOpenId(r.id); return; }
    r.onSelect?.();
    if (r.announce) onAnnounce?.(r.announce);
    if (!r.keepOpen) onClose();
  };
  const back = () => { setOpenId(null); input.current?.focus({ preventScroll: true }); };
  const onKeyDown = (e) => {
    e.stopPropagation();
    const k = e.key;
    const move = (n) => { setActive((n + sel.length) % Math.max(1, sel.length)); setOpenId(null); e.preventDefault(); };
    if (k === 'ArrowDown') move(at + 1);
    else if (k === 'ArrowUp') move(at - 1);
    else if (k === 'Home') move(0);
    else if (k === 'End') move(sel.length - 1);
    else if (k === 'ArrowRight' && cur?.sub && (!q || e.target.selectionStart === q.length)) { choose(cur); e.preventDefault(); }
    else if (k === 'ArrowLeft' && depth && (!q || e.target.selectionStart === 0)) { onBack(); e.preventDefault(); }
    else if (k === 'Escape') { e.preventDefault(); if (depth) onBack(); else onClose(); }
    else if (k === 'Tab') e.preventDefault();
    else if (isCommitEnter(e)) { choose(cur); e.preventDefault(); }
    else if (numberKeys && !q && /^\d$/.test(k) && !e.metaKey && !e.ctrlKey) { const r = sel.find((x) => x.key === k); if (r) { choose(r); e.preventDefault(); } }
  };
  return (
    <FloatingPortal root={root}>
      <div ref={refs.setFloating} style={floatingStyles} className="dq-popover dq-am" data-depth={depth} onKeyDown={onKeyDown}>
        <input ref={(el) => { input.current = el; if (el && !el.dataset.focused) { el.dataset.focused = '1'; el.focus({ preventScroll: true }); } }} type="search" className={showFilter ? 'dq-am__in' : 'dq-vh'} placeholder={placeholder} aria-label={placeholder || label} value={q} autoComplete="off" spellCheck="false"
          aria-controls={`${uid}-m`} aria-activedescendant={cur ? `${uid}-${cur.id}` : undefined} aria-describedby={hint ? `${uid}-h` : undefined}
          onChange={(e) => { setQ(e.target.value); setActive(0); setOpenId(null); }} />
        {spec.pill && <div className="dq-am__pill">{spec.pill}</div>}
        {hint && showFilter && <div id={`${uid}-h`} className="dq-am__hint">{hint}</div>}
        <div id={`${uid}-m`} role="menu" aria-label={label} className="dq-am__list">
          {rows.map((r, i) => (
            <Row key={r.id || `${r.separator ? 's' : 'h'}${i}`} item={r} id={`${uid}-${r.id}`} on={!r.separator && !r.heading && r === cur} setRef={(el) => { els.current[r.id] = el; }}
              onHover={() => { if (pickable(r)) { setActive(sel.indexOf(r)); if (openId && openId !== r.id) setOpenId(null); if (r.sub && !r.disabled) setOpenId(r.id); } }} onPick={() => choose(r)} />
          ))}
          {!sel.length && <div role="menuitem" aria-disabled="true" className="dq-am__item is-disabled">{spec.empty || 'No match'}</div>}
        </div>
        {openId && sel.find((r) => r.id === openId)?.sub && (
          <Panel spec={sel.find((r) => r.id === openId).sub} depth={depth + 1} reference={els.current[openId]} position="right-start" label={sel.find((r) => r.id === openId).label}
            onClose={onClose} onBack={back} onAnnounce={onAnnounce} />
        )}
      </div>
    </FloatingPortal>
  );
}
