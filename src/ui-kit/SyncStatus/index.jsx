import { Popover } from '../Popover/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Button } from '../Button/index.jsx';
import './styles.css';

/**
 * Offline / queued-writes indicator with outbox list and conflict resolution.
 * @param {{offline:boolean, items:{id:string,label:string,status:'queued'|'conflict'|'failed',detail?:string}[], onResolve:(id:string,pick:'mine'|'theirs')=>void, onDiscard:(id:string)=>void, labels:Record<string,string>}} props
 */
export function SyncStatus({ offline, items, onResolve, onDiscard, labels }) {
  const conflicts = items.filter((i) => i.status === 'conflict').length;
  if (!offline && !items.length) return null;
  const tone = conflicts ? 'danger' : offline ? 'warning' : 'neutral';
  const text = conflicts ? labels.conflicts : offline ? labels.offline : labels.syncing;
  return (
    <Popover label={labels.title} placement="bottom-end" trigger={<button type="button" className="dq-sync__btn"><Chip tone={tone} icon={offline ? 'warning' : 'clock'}>{text} · {items.length}</Chip></button>}>
      <div className="dq-sync">
        <h3 className="dq-sync__title">{labels.title}</h3>
        {items.length === 0 && <p className="dq-sync__empty">{labels.empty}</p>}
        <ul>
          {items.map((i) => (
            <li key={i.id} data-status={i.status}>
              <div><strong>{i.label}</strong><small>{i.detail || labels[i.status]}</small></div>
              {i.status === 'conflict' ? (
                <span className="dq-sync__acts"><Button size="sm" onClick={() => onResolve(i.id, 'mine')}>{labels.keepMine}</Button><Button size="sm" onClick={() => onResolve(i.id, 'theirs')}>{labels.takeTheirs}</Button></span>
              ) : <Button size="sm" variant="ghost" onClick={() => onDiscard(i.id)}>{labels.discard}</Button>}
            </li>
          ))}
        </ul>
      </div>
    </Popover>
  );
}
