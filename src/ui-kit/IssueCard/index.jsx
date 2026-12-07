import { memo } from 'react';
import { PrChip } from '../PrChip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/** Board card (fixed min height, draggable). */
export const IssueCard = memo(function IssueCard({ issue, priority, assignee, selected, onOpen, dragProps, onContextMenu, more, prCount = 0, onPrs }) {
  return (
    <article className={cx('dq-icard', selected && 'is-selected')} tabIndex={0} data-issue-id={issue.id} onContextMenu={onContextMenu} {...dragProps}
      onClick={() => onOpen?.(issue.id)} onKeyDown={(e) => { if (e.key === 'Enter') onOpen?.(issue.id); }}>
      <div className="dq-icard__top"><span className="dq-icard__key dq-tabular">{issue.key}</span>{more && <span className="dq-icard__more" onClick={(e) => e.stopPropagation()}>{more}</span>}{assignee}</div>
      <p className="dq-icard__title">{issue.title}</p>
      <div className="dq-icard__foot">{priority}<PrChip count={prCount} onOpen={() => onPrs?.(issue.id)} />{(issue.labels || []).slice(0, 2).map((l) => <span key={l.id} className="dq-icard__lbl"><i style={{ background: l.color }} />{l.name}</span>)}</div>
    </article>
  );
});
