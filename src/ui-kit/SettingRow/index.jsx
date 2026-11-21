import { SourceBadge } from '../SourceBadge/index.jsx';
import { Button } from '../Button/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Settings row with effective value (control slot), source badge (X1), lock and reset-to-inherited.
 * @param {{label:string, hint?:string, source?:'inherited'|'overridden'|'locked', from?:string, onReset?:()=>void, resetLabel?:string, children:any}} props
 */
export function SettingRow({ label, hint, source = 'inherited', from, onReset, resetLabel, children }) {
  const L = useKitLabels();
  resetLabel ??= L.reset;
  return (
    <div className="dq-setrow" data-source={source}>
      <div className="dq-setrow__text"><span className="dq-setrow__label">{label}</span>{hint && <span className="dq-setrow__hint">{hint}</span>}</div>
      <div className="dq-setrow__control">{children}</div>
      <div className="dq-setrow__meta">
        <SourceBadge source={source} from={source === 'overridden' ? undefined : from} />
        {source === 'overridden' && onReset && <Button size="sm" variant="ghost" onClick={onReset}>{resetLabel}</Button>}
      </div>
    </div>
  );
}
