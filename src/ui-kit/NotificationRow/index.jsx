import { memo } from 'react';
import { Avatar } from '../Avatar/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import { useKitLabels } from '../_core/labels.jsx';
import './styles.css';

/**
 * Inbox row: actor, summary, key + title, chip, time, unread dot, group count/expander. Store-free.
 * @param {{id:string, actor?:string, actorId?:string, summary:any, issueKey?:string, title?:string, chip?:any, time?:string, unread?:boolean, count?:number, expanded?:boolean, onToggle?:()=>void, child?:boolean, snoozed?:string, active?:boolean, selected?:boolean, onOpen?:(id:string)=>void, expandLabel?:string}} props
 */
export const NotificationRow = memo(function NotificationRow({ id, actor, actorId, summary, issueKey, title, chip, time, unread, count = 1, expanded, onToggle, child, snoozed, active, selected, onOpen, expandLabel = 'Show events' }) {
  const L = useKitLabels();
  return (
    <div className={cx('dq-nrow', unread && 'is-unread', active && 'is-active', selected && 'is-selected', child && 'is-child')} onClick={() => onOpen?.(id)} data-nid={id}>
      <span className="dq-nrow__dot">{unread ? <><span aria-hidden="true" /><span className="dq-sr-only">{L.unread}</span></> : null}</span>
      <Avatar id={actorId} name={actor} size={22} />
      <span className="dq-nrow__main">
        <span className="dq-nrow__sum">{summary}</span>
        <span className="dq-nrow__sub">{issueKey && <b className="dq-tabular">{issueKey}</b>} {title}</span>
      </span>
      {snoozed && <Chip tone="warning" icon="clock">{snoozed}</Chip>}
      {chip}
      {count > 1 && onToggle && (
        <button type="button" tabIndex={-1} className="dq-nrow__count dq-tabular" aria-expanded={!!expanded} aria-label={expandLabel} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
          {count}<Icon name={expanded ? 'collapse' : 'expand'} size={12} />
        </button>
      )}
      <span className="dq-nrow__time dq-tabular">{time}</span>
    </div>
  );
});
