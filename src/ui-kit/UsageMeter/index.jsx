import { ProgressBar } from '../ProgressBar/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

/**
 * Usage vs limit with 80% warning / 100% danger states (text + icon, never colour alone).
 * @param {{label:string, used:number, limit:number, unit?:string, warnAt?:number, hint?:any}} props
 */
export function UsageMeter({ label, used, limit, unit = '', warnAt = 80, hint }) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const state = pct >= 100 ? 'danger' : pct >= warnAt ? 'warning' : 'ok';
  const text = { danger: 'Limit reached', warning: `Over ${warnAt}%`, ok: null }[state];
  return (
    <div className={`dq-usage dq-usage--${state}`}>
      <div className="dq-usage__row">
        <span className="dq-usage__label">{label}</span>
        <span className="dq-usage__num">{used.toLocaleString()} / {limit.toLocaleString()} {unit} ({pct}%)</span>
        {text && <Chip tone={state} icon="warning">{text}</Chip>}
      </div>
      <ProgressBar value={pct} label={label} tone={state === 'ok' ? 'accent' : state} />
      {hint && <p className="dq-usage__hint">{hint}</p>}
    </div>
  );
}
