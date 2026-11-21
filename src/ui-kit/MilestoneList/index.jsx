import { ProgressBar } from '../ProgressBar/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { EmptyState } from '../EmptyState/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Milestones with progress. milestones: [{id,name,target(iso),progress(0-100)}]; `today` iso marks overdue. `onOpen(id)` for drill-down.
 * @param {{milestones:any[], today:string, onOpen?:(id:string)=>void, emptyLabel?:string, overdueLabel?:string}} props
 */
export function MilestoneList({ milestones, today, onOpen, emptyLabel, overdueLabel }) {
  const L = useKitLabels();
  emptyLabel ??= L.no_milestones;
  overdueLabel ??= L.overdue;
  if (!milestones.length) return <EmptyState icon="flag" title={emptyLabel} />;
  return (
    <ul className="dq-ms" aria-label="Milestones">
      {milestones.map((m) => {
        const late = m.target < today && m.progress < 100;
        return (
          <li key={m.id} className="dq-ms__row">
            <Icon name={m.progress >= 100 ? 'check' : 'flag'} />
            <button type="button" className="dq-ms__name" onClick={() => onOpen?.(m.id)}>{m.name}</button>
            <time className="dq-ms__date dq-tabular" dateTime={m.target}>{m.target}</time>
            <span className="dq-ms__late">{late && <Chip tone="danger" icon="warning">{overdueLabel}</Chip>}</span>
            <span className="dq-ms__bar"><ProgressBar value={Math.round(m.progress)} label={`${m.name} progress`} tone={m.progress >= 100 ? 'success' : late ? 'danger' : 'accent'} /></span>
            <span className="dq-ms__pct dq-tabular">{Math.round(m.progress)}%</span>
          </li>
        );
      })}
    </ul>
  );
}
