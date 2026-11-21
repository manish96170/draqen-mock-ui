import './styles.css';

export { SeriesChart } from './SeriesChart.jsx';

const W = 320;
const key = (e, fn) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

function Bars({ data, h, onSelect, max }) {
  const bw = W / data.length;
  return data.map((d, i) => {
    const bh = Math.max(2, (d.value / max) * (h - 28));
    return (
      <g key={d.id} className="dq-chart__seg" tabIndex={0} role="button" aria-label={`${d.label}: ${d.value}`} onClick={() => onSelect?.(d)} onKeyDown={(e) => key(e, () => onSelect?.(d))}>
        <rect x={i * bw + 4} y={h - 18 - bh} width={bw - 8} height={bh} rx="2" className={`dq-chart__c${(i % 6) + 1}`} />
        <text x={i * bw + bw / 2} y={h - 5} textAnchor="middle" className="dq-chart__tick">{d.label.slice(0, 9)}</text>
      </g>
    );
  });
}

function Line({ data, h, onSelect, max, area }) {
  const step = W / Math.max(1, data.length - 1);
  const pts = data.map((d, i) => [i * step, h - 18 - (d.value / max) * (h - 30)]);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  return (
    <>
      {area && <path d={`${path}L${W},${h - 18}L0,${h - 18}Z`} className="dq-chart__area" />}
      <path d={path} className="dq-chart__line" fill="none" />
      {data.map((d, i) => (
        <circle key={d.id} cx={pts[i][0]} cy={pts[i][1]} r="4" tabIndex={0} role="button" aria-label={`${d.label}: ${d.value}`} className="dq-chart__seg dq-chart__dot"
          onClick={() => onSelect?.(d)} onKeyDown={(e) => key(e, () => onSelect?.(d))} />
      ))}
      <text x="0" y={h - 4} className="dq-chart__tick">{data[0]?.label}</text>
      <text x={W} y={h - 4} textAnchor="end" className="dq-chart__tick">{data.at(-1)?.label}</text>
    </>
  );
}

function Donut({ data, onSelect }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  let acc = 0;
  return data.map((d, i) => {
    const len = (d.value / total) * 100;
    const el = (
      <circle key={d.id} cx="80" cy="80" r="54" pathLength="100" strokeDasharray={`${Math.max(0.5, len - 0.6)} ${100 - len + 0.6}`} strokeDashoffset={-acc}
        className={`dq-chart__ring dq-chart__s${(i % 6) + 1} dq-chart__seg`} tabIndex={0} role="button" aria-label={`${d.label}: ${d.value}`}
        onClick={() => onSelect?.(d)} onKeyDown={(e) => key(e, () => onSelect?.(d))} transform="rotate(-90 80 80)" />
    );
    acc += len;
    return el;
  });
}

/**
 * SVG chart. type: bar | line | area | donut. data: [{id,label,value}]. Segments are focusable buttons; `onSelect(datum)` drives drill-down.
 * @param {{type?:'bar'|'line'|'area'|'donut', data:{id:string,label:string,value:number}[], height?:number, onSelect?:(d:any)=>void, label:string}} props
 */
export function Chart({ type = 'bar', data, height = 140, onSelect, label }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <div className="dq-chart__empty">No data</div>;
  if (type === 'donut') {
    return (
      <div className="dq-chart dq-chart--donut" role="group" aria-label={label}>
        <svg viewBox="0 0 160 160" width="140" height="140"><Donut data={data} onSelect={onSelect} /></svg>
        <ul className="dq-chart__legend">{data.map((d, i) => <li key={d.id}><i className={`dq-chart__c${(i % 6) + 1}`} />{d.label} <b className="dq-tabular">{d.value}</b></li>)}</ul>
      </div>
    );
  }
  return (
    <div className="dq-chart" role="group" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${height}`} width="100%" style={{ height: 'auto', maxHeight: height * 1.6 }}>
        {type === 'bar' ? <Bars data={data} h={height} onSelect={onSelect} max={max} /> : <Line data={data} h={height} onSelect={onSelect} max={max} area={type === 'area'} />}
      </svg>
    </div>
  );
}

/** Big-number tile with optional delta. */
export function Kpi({ value, label, delta, onClick }) {
  return (
    <button type="button" className="dq-kpi" onClick={onClick} disabled={!onClick}>
      <span className="dq-kpi__v dq-tabular">{value}</span><span className="dq-kpi__l">{label}</span>
      {delta != null && <span className={`dq-kpi__d ${delta < 0 ? 'is-down' : 'is-up'}`}>{delta > 0 ? '+' : ''}{delta}%</span>}
    </button>
  );
}
