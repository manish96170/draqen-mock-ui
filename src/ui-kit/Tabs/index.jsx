import { useId } from 'react';
import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Tablist with roving tabindex. Pair with <TabPanel>.
 * @param {{tabs:{id:string,label:string,count?:number}[], value:string, onChange:(id:string)=>void, label?:string}} props
 */
export function Tabs({ tabs, value, onChange, label }) {
  const base = useId();
  const move = (e, i) => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    const t = tabs[(n + tabs.length) % tabs.length];
    onChange(t.id);
    document.getElementById(`${base}-${t.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="dq-tabs">
      {tabs.map((t, i) => (
        <button key={t.id} role="tab" id={`${base}-${t.id}`} aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1} className={cx('dq-tab', t.id === value && 'is-on')} onClick={() => onChange(t.id)} onKeyDown={(e) => move(e, i)}>
          {t.label}{t.count != null && <span className="dq-tab__count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ id, value, children }) {
  if (id !== value) return null;
  return <div role="tabpanel" className="dq-tabpanel" tabIndex={0}>{children}</div>;
}
