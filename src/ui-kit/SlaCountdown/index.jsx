import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

const fmt = (m) => { const a = Math.abs(Math.round(m)); const h = Math.floor(a / 60); return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${String(a % 60).padStart(2, '0')}m` : `${a}m`; };

/**
 * SLA countdown cell. `minutes` < 0 = breached. Shape + words carry the state (never colour alone); `paused` shows a pause glyph.
 * @param {{minutes:number|null, paused?:boolean, warnAt?:number, kind?:string, labels?:{breached?:string,left?:string,paused?:string,none?:string}}} props
 */
export function SlaCountdown({ minutes, paused, warnAt = 90, kind, labels = {} }) {
  if (minutes == null) return <span className="dq-sla dq-sla--none">{labels.none || '—'}</span>;
  const state = paused ? 'paused' : minutes < 0 ? 'breached' : minutes < warnAt ? 'warning' : 'ok';
  const text = state === 'paused' ? labels.paused || 'Paused' : state === 'breached' ? `${labels.breached || 'Breached'} ${fmt(minutes)}` : `${fmt(minutes)} ${labels.left || 'left'}`;
  return (
    <span className={cx('dq-sla', `dq-sla--${state}`)} data-state={state} title={kind}>
      {state === 'paused' ? <span className="dq-sla__pause" aria-hidden="true">❚❚</span> : <Icon name={state === 'ok' ? 'clock' : 'warning'} size={13} />}
      {kind && <span className="dq-sla__kind">{kind}</span>}<span>{text}</span>
    </span>
  );
}
