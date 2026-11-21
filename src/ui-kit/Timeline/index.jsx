import { useMemo } from 'react';
import { cx } from '../_core/cx.js';
import { toDay, PPD } from './dates.js';
import { useBarDrag } from './useBarDrag.js';
import { Bar } from './Bar.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

const ROW = 40;
const HEAD = 30;
const MONTH = new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit', timeZone: 'UTC' });

/**
 * Gantt-style timeline. rows: [{id,label,start,end,progress?,tone?,leading?,markers?:[{date,label}],locked?}], deps: [{from,to}] (arrow from end of `from` to start of `to`;
 * red when the dates conflict). Drag a bar to move, drag its edges to resize, or Alt+Arrow (Shift = week) on a focused bar. `onChange(id,{start,end})`.
 * @param {{rows:any[], deps?:{from:string,to:string}[], zoom?:'month'|'quarter'|'year', today:string, onChange?:(id:string,p:{start:string,end:string})=>void, onOpen?:(id:string)=>void, label:string, emptyLabel?:string}} props
 */
export function Timeline({ rows, deps = [], zoom = 'quarter', today, onChange, onOpen, label, emptyLabel }) {
  const L = useKitLabels();
  emptyLabel ??= L.nothing_to_show;
  const ppd = PPD[zoom];
  const { live, bind, keys } = useBarDrag(ppd, onChange);
  const view = useMemo(() => rows.map((r) => (live?.id === r.id ? { ...r, start: live.start, end: live.end } : r)), [rows, live]);
  const days = view.flatMap((r) => [toDay(r.start), toDay(r.end)]);
  const t0 = Math.min(toDay(today) - 20, ...days) - 7;
  const t1 = Math.max(toDay(today) + 60, ...days) + 21;
  const x = (iso) => (toDay(iso) - t0) * ppd;
  const ticks = [];
  for (let d = t0; d <= t1; d++) { const dt = new Date(d * 86400000); if (dt.getUTCDate() === 1) ticks.push({ d, label: MONTH.format(dt) }); }
  const pos = Object.fromEntries(view.map((r, i) => [r.id, { x1: x(r.start), x2: x(r.end), y: HEAD + i * ROW + ROW / 2, r }]));
  if (!rows.length) return <div className="dq-tl__empty">{emptyLabel}</div>;
  return (
    <div className="dq-tl" role="group" aria-label={label}>
      <div className="dq-tl__names" style={{ paddingTop: HEAD }}>
        {view.map((r) => <div key={r.id} className="dq-tl__name" style={{ height: ROW }}>{r.label}</div>)}
      </div>
      <div className="dq-tl__scroll">
        <div className="dq-tl__canvas" style={{ width: (t1 - t0) * ppd, height: HEAD + view.length * ROW }}>
          {ticks.map((tk) => <div key={tk.d} className="dq-tl__tick" style={{ left: (tk.d - t0) * ppd, height: '100%' }}><span>{tk.label}</span></div>)}
          <div className="dq-tl__today" style={{ left: x(today) }} aria-label="Today"><span>Today</span></div>
          <svg className="dq-tl__deps" width={(t1 - t0) * ppd} height={HEAD + view.length * ROW} aria-hidden="true">
            <defs><marker id="dq-tl-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor" /></marker></defs>
            {deps.map((d) => {
              const a = pos[d.from]; const b = pos[d.to];
              if (!a || !b) return null;
              const bad = a.x2 > b.x1;
              return <path key={`${d.from}-${d.to}`} className={cx('dq-tl__dep', bad && 'is-conflict')} markerEnd="url(#dq-tl-arrow)" fill="none"
                d={`M${a.x2},${a.y} C${a.x2 + 24},${a.y} ${b.x1 - 24},${b.y} ${b.x1},${b.y}`} />;
            })}
          </svg>
          {view.map((r, i) => <Bar key={r.id} row={r} top={HEAD + i * ROW + 7} left={x(r.start)} width={Math.max(8, x(r.end) - x(r.start))} x={x} bind={bind} keys={keys} editable={!!onChange && !r.locked} onOpen={onOpen} />)}
        </div>
      </div>
    </div>
  );
}
