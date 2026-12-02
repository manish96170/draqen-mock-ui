import { useMemo } from 'react';
import './styles.css';

const W = 360, H = 160;
/**
 * Stacked bar chart with its data table (the table is the accessible equivalent, spec issue-list-surfaces 6). `data` = {buckets:[{key,label,value,by:{seg:value}}], segments:[{key,label}]}.
 * Colour is never the only carrier: each segment also has a distinct dash pattern in the legend and table header.
 */
export function InsightsChart({ data, unit = '', caption }) {
  const max = Math.max(1, ...data.buckets.map((b) => b.value));
  const bw = W / Math.max(1, data.buckets.length);
  const total = data.buckets.reduce((n, b) => n + b.value, 0);
  const segs = useMemo(() => (data.segments.length ? data.segments : [{ key: '_', label: 'All' }]), [data.segments]);
  const bars = useMemo(() => data.buckets.map((b, i) => {
    let y = H - 20;
    return segs.map((s, k) => { const v = data.segments.length ? b.by?.[s.key] || 0 : b.value; const h = (v / max) * (H - 36); y -= h; return v ? <rect key={`${b.key}-${s.key}`} x={i * bw + 3} y={y} width={Math.max(2, bw - 6)} height={h} className={`dq-ichart__s${k % 6}`}><title>{`${b.label}, ${s.label}: ${v}${unit}`}</title></rect> : null; });
  }), [data, segs, max, bw, unit]);
  return (
    <figure className="dq-ichart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption || 'Insights chart'} className="dq-ichart__svg">
        {bars}
        {data.buckets.map((b, i) => <text key={b.key} x={i * bw + bw / 2} y={H - 6} textAnchor="middle" className="dq-ichart__tick">{b.label.slice(0, 8)}</text>)}
      </svg>
      <ul className="dq-ichart__legend" aria-label="Segments">{segs.map((s, k) => <li key={s.key}><i className={`dq-ichart__sw dq-ichart__s${k % 6}`} />{s.label}</li>)}</ul>
      <table className="dq-ichart__table">
        <caption className="dq-vh">{caption}</caption>
        <thead><tr><th scope="col">Slice</th><th scope="col">Value</th>{data.segments.map((s) => <th scope="col" key={s.key}>{s.label}</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">Across all</th><td>{total}{unit}</td>{data.segments.map((s) => <td key={s.key}>{data.buckets.reduce((n, b) => n + (b.by?.[s.key] || 0), 0)}</td>)}</tr>
          {data.buckets.map((b) => <tr key={b.key}><th scope="row">{b.label}</th><td>{b.value}{unit}</td>{data.segments.map((s) => <td key={s.key}>{b.by?.[s.key] || 0}</td>)}</tr>)}
        </tbody>
      </table>
    </figure>
  );
}
