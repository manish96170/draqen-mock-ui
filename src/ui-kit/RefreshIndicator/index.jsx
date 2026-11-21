import { useEffect, useState } from 'react';
import { Select } from '../Select/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';

const OPTS = [{ id: '0', label: 'Off' }, { id: '30', label: '30 s' }, { id: '60', label: '1 min' }, { id: '300', label: '5 min' }];

/**
 * Auto-refresh control with "last updated" text. Calls onRefresh every `interval` seconds (0 = off).
 * @param {{interval:number, onInterval:(s:number)=>void, onRefresh:()=>void, updatedAt:number, labels?:{refresh:string,updated:string,every:string}}} props
 */
export function RefreshIndicator({ interval, onInterval, onRefresh, updatedAt, labels = { refresh: 'Refresh', updated: 'Updated', every: 'Auto refresh' } }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => {
    if (!interval) return undefined;
    const id = setInterval(onRefresh, interval * 1000);
    return () => clearInterval(id);
  }, [interval, onRefresh]);
  const ago = Math.max(0, Math.round((now - updatedAt) / 1000));
  return (
    <div className="dq-refresh" role="group" aria-label={labels.every}>
      <span className="dq-refresh__txt" role="status">{interval ? <span className="dq-refresh__pulse" aria-hidden="true" /> : null}{labels.updated} {ago < 5 ? 'just now' : `${ago}s ago`}</span>
      <IconButton icon="cycle" label={labels.refresh} size="sm" onClick={onRefresh} />
      <Select aria-label={labels.every} options={OPTS} value={String(interval)} onChange={(v) => onInterval(Number(v))} />
    </div>
  );
}
