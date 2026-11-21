import { memo, useRef, useState } from 'react';
import { Checkbox } from '../Checkbox/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * One fixed-height issue row. Pickers arrive as slots so the row stays store-free.
 * @param {{swipe?:{start?:{label:string,onAction:(id:string)=>void},end?:{label:string,onAction:(id:string)=>void}}, issue:{id:string,key:string,title:string,dueDate?:string,labels?:{id:string,name:string,color:string}[],subDone?:number,subCount?:number}, selected?:boolean, active?:boolean, onSelect?:(id:string,v:boolean,e:any)=>void, onOpen?:(id:string)=>void, priority:any, status:any, assignee:any, updated?:string}} props
 */
export const IssueRow = memo(function IssueRow({ issue, selected, active, onSelect, onOpen, priority, status, assignee, updated, selectLabel = 'Select', swipe, ...rest }) {
  const start = useRef(null);
  const [dx, setDx] = useState(0);
  const touch = swipe ? {
    onPointerDown: (e) => { if (e.pointerType === 'touch') start.current = e.clientX; },
    onPointerMove: (e) => { if (start.current != null) setDx(Math.max(-96, Math.min(96, e.clientX - start.current))); },
    onPointerUp: () => { if (Math.abs(dx) > 64) (dx > 0 ? swipe.start : swipe.end)?.onAction(issue.id); start.current = null; setDx(0); },
    onPointerCancel: () => { start.current = null; setDx(0); },
  } : {};
  return (
    <div className={cx('dq-irow', selected && 'is-selected', active && 'is-active', dx && 'is-swiping')} onDoubleClick={() => onOpen?.(issue.id)} data-issue-id={issue.id}
      style={dx ? { transform: `translateX(${dx}px)` } : undefined} {...touch} {...rest}>
      {dx !== 0 && <span className={cx('dq-irow__swipe', dx > 0 ? 'is-start' : 'is-end')} aria-hidden="true">{(dx > 0 ? swipe.start : swipe.end)?.label}</span>}
      <span className="dq-irow__sel"><Checkbox checked={!!selected} aria-label={`${selectLabel} ${issue.key}`} onChange={(v, e) => onSelect?.(issue.id, v, e)} /></span>
      <span className="dq-irow__cell">{priority}</span>
      <span className="dq-irow__key dq-tabular">{issue.key}</span>
      <span className="dq-irow__cell">{status}</span>
      <button type="button" tabIndex={-1} className="dq-irow__title" onClick={() => onOpen?.(issue.id)}>{issue.title}</button>
      {issue.subCount > 0 && <span className="dq-irow__sub dq-tabular" title="Sub-issues">{issue.subDone}/{issue.subCount}</span>}
      <span className="dq-irow__labels">{(issue.labels || []).slice(0, 2).map((l) => <Chip key={l.id} dot={l.color}>{l.name}</Chip>)}</span>
      <span className="dq-irow__due dq-tabular">{issue.dueDate ? issue.dueDate.slice(5) : ''}</span>
      <span className="dq-irow__cell">{assignee}</span>
      <span className="dq-irow__upd dq-tabular">{updated}</span>
    </div>
  );
});

/** Group header row (same height as an issue row). */
export function GroupHeaderRow({ icon, title, count, collapsed, onToggle }) {
  return (
    <div className="dq-irow dq-irow--group" role="presentation">
      <button type="button" tabIndex={-1} className="dq-irow__gbtn" aria-expanded={!collapsed} onClick={onToggle}>
        <span className="dq-irow__chev" data-collapsed={collapsed}>▾</span>{icon}<b>{title}</b><span className="dq-irow__gcount">{count}</span>
      </button>
    </div>
  );
}
