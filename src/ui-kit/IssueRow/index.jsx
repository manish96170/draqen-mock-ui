import { memo, useRef, useState } from 'react';
import { Checkbox } from '../Checkbox/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { PrChip } from '../PrChip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/** Which cells a row shows (display properties, spec issue-list-surfaces 3.1 and 5). */
const DEFAULT_SHOW = { labels: true, project: true, cycle: true, due: true, assignee: true, updated: true, created: false, creator: false, release: false, links: false, timeInStatus: false, prs: false };

/**
 * One fixed-height issue row. Pickers arrive as slots so the row stays store-free.
 * @param {{swipe?:{start?:{label:string,onAction:(id:string)=>void},end?:{label:string,onAction:(id:string)=>void}}, issue:{id:string,key:string,title:string,dueDate?:string,labels?:{id:string,name:string,color:string}[],subDone?:number,subCount?:number}, selected?:boolean, active?:boolean, onSelect?:(id:string,v:boolean,e:any)=>void, onOpen?:(id:string)=>void, priority:any, status:any, assignee:any, updated?:string}} props
 */
export const IssueRow = memo(function IssueRow({ issue, selected, active, onSelect, onOpen, priority, status, assignee, updated, selectLabel = 'Select', swipe, project, cycle, created, onChip, show = DEFAULT_SHOW, more, extras = {}, prCount = 0, onPrs, ...rest }) {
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
      {show.labels && <span className="dq-irow__labels">{(issue.labels || []).slice(0, 2).map((l) => <Chip key={l.id} dot={l.color}>{l.name}</Chip>)}</span>}
      {show.project && project && <button type="button" tabIndex={-1} className="dq-irow__chip" title={project} aria-label={`Project: ${project}`} onClick={() => onChip?.('project', issue.id)}>{project.length > 12 ? `${project.slice(0, 11)}...` : project}</button>}
      {show.cycle && cycle && <button type="button" tabIndex={-1} className="dq-irow__chip dq-irow__chip--cycle" title={`Cycle ${cycle}`} aria-label={`Cycle: ${cycle}`} onClick={() => onChip?.('cycle', issue.id)}>{cycle}</button>}
      {show.release && extras.release && <span className="dq-irow__chip dq-irow__chip--cycle" title={`Release ${extras.release}`}>{extras.release}</span>}
      {show.links && extras.links > 0 && <span className="dq-irow__upd dq-tabular" title="Linked issues">{extras.links} links</span>}
      {show.timeInStatus && <span className="dq-irow__upd dq-tabular" title="Time in status">{extras.timeInStatus}</span>}
      {show.prs && <PrChip count={prCount} onOpen={() => onPrs?.(issue.id)} tabIndex={-1} />}
      {show.due && <span className="dq-irow__due dq-tabular">{issue.dueDate ? issue.dueDate.slice(5) : ''}</span>}
      {show.created && <span className="dq-irow__upd dq-tabular" title={issue.createdAt?.slice(0, 10)}>{created}</span>}
      {show.creator && extras.creator && <span className="dq-irow__upd" title={`Creator ${extras.creator}`}>{extras.creator}</span>}
      {show.assignee && <span className="dq-irow__cell">{assignee}</span>}
      {show.updated && <span className="dq-irow__upd dq-tabular">{updated}</span>}
      {more && <span className="dq-irow__more">{more}</span>}
    </div>
  );
});

/** Group header row (same height as an issue row). */
export function GroupHeaderRow({ icon, title, count, total, collapsed, onToggle, actions, onContextMenu }) {
  return (
    <div className="dq-irow dq-irow--group" role="presentation" onContextMenu={onContextMenu}>
      <button type="button" tabIndex={-1} className="dq-irow__gbtn" aria-expanded={!collapsed} onClick={onToggle}>
        <span className="dq-irow__chev" data-collapsed={collapsed}>▾</span>{icon}<b>{title}</b>{!total && <span className="dq-irow__gcount">{count}</span>}
      </button>
      {total && <><span className="dq-irow__gtotal">{total}</span><span className="dq-irow__gfill" aria-hidden="true" onClick={onToggle} /></>}
      {actions && <span className="dq-irow__gactions">{actions}</span>}
    </div>
  );
}
