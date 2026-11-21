import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { EmptyState } from '../EmptyState/index.jsx';
import './styles.css';

/**
 * Version history list with restore. versions: [{id, n, by, at(iso), summary}] newest first; the first is current.
 * @param {{versions:any[], onRestore?:(v:any)=>void, canRestore?:boolean, labels?:{current:string,restore:string,empty:string}}} props
 */
export function VersionList({ versions, onRestore, canRestore = true, labels = { current: 'Current', restore: 'Restore', empty: 'No versions yet' } }) {
  if (!versions.length) return <EmptyState icon="clock" title={labels.empty} />;
  return (
    <ol className="dq-ver" aria-label="Versions">
      {versions.map((v, i) => (
        <li key={v.id}>
          <span className="dq-ver__n dq-tabular">v{v.n}</span>
          <span className="dq-ver__body"><b>{v.summary}</b><small>{v.by} · <time dateTime={v.at}>{new Date(v.at).toLocaleString()}</time></small></span>
          {i === 0 ? <Chip tone="accent">{labels.current}</Chip> : <Button size="sm" icon="undo" disabled={!canRestore} onClick={() => onRestore?.(v)}>{labels.restore}</Button>}
        </li>
      ))}
    </ol>
  );
}
