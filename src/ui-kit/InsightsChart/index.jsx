import { useMemo } from 'react';
import { ChartTable } from './ChartTable.jsx';
import { useRoving } from '../_core/useRoving.js';
import './styles.css';

const W = 360, H = 160;
const otherHint = (b, s) => { const o = b?.key === '_other' ? b : s?.key === '_other' ? s : null; return o ? `Other combines ${o.otherN ?? 'several'} values` : null; };
/**
 * Stacked bar chart with its data table (the table is the accessible equivalent, spec issue-list-surfaces 6). `data` = {buckets:[{key,label,value,by:{seg:value}}], segments:[{key,label}]}.
 * Colour is never the only carrier: each segment also has a distinct dash pattern in the legend and table header.
 * With `onPick({sliceKey, segKey})` bars, segments, table rows, columns and cells are controls (click-to-filter, F08c 7); Other buckets are inert with a tooltip. `footer` = notes under the table.
 */
export function InsightsChart({ data, unit = '', caption, onPick, footer }) {
  const max = Math.max(1, ...data.buckets.map((b) => b.value));
  const bw = W / Math.max(1, data.buckets.length);
  const segs = useMemo(() => (data.segments.length ? data.segments : [{ key: '_', label: 'All' }]), [data.segments]);
  const rv = useRoving();
  const pick = onPick && ((b, s, label) => {
    const hint = otherHint(b, s);
    const t = { sliceKey: b?.key, segKey: s && s.key !== '_' ? s.key : undefined };
    if (hint) return { 'aria-disabled': true, title: hint, 'aria-label': `${label}. ${hint}` };
    return { 'aria-label': `See issues: ${label}`, onClick: () => onPick(t) };
  });
  const props = (b, s, label) => { const p = pick?.(b, s, label); return p ? { ...p, role: 'button', 'data-rv': 1, tabIndex: -1, onKeyDown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !p['aria-disabled']) { e.preventDefault(); p.onClick(); } } } : {}; };
  const bars = data.buckets.map((b, i) => {
    let y = H - 20;
    return segs.map((s, k) => { const v = data.segments.length ? b.by?.[s.key] || 0 : b.value; const h = (v / max) * (H - 36); y -= h; return v ? <rect key={`${b.key}-${s.key}`} x={i * bw + 3} y={y} width={Math.max(2, bw - 6)} height={h} className={`dq-ichart__s${k % 6}${pick ? ' dq-ichart__pick' : ''}`} {...props(b, data.segments.length ? s : null, data.segments.length ? `${b.label}, ${s.label}: ${v}${unit}` : `${b.label}: ${v}${unit}`)}><title>{otherHint(b, s) || `${b.label}, ${s.label}: ${v}${unit}`}</title></rect> : null; });
  });
  return (
    <figure className="dq-ichart">
      <svg viewBox={`0 0 ${W} ${H}`} role={pick ? 'group' : 'img'} aria-label={caption || 'Insights chart'} className="dq-ichart__svg" {...(pick ? { ref: rv.ref, onKeyDown: rv.onKeyDown, onFocus: rv.onFocus } : {})}>
        {bars}
        {data.buckets.map((b, i) => <text key={b.key} x={i * bw + bw / 2} y={H - 6} textAnchor="middle" className={`dq-ichart__tick${pick ? ' dq-ichart__pick' : ''}`} {...(data.segments.length ? props(b, null, `${b.label} (all segments)`) : {})}>{b.label.slice(0, 8)}</text>)}
      </svg>
      <ul className="dq-ichart__legend" aria-label="Segments">{segs.map((s, k) => <li key={s.key}><i className={`dq-ichart__sw dq-ichart__s${k % 6}`} />{s.label}</li>)}</ul>
      <ChartTable data={data} unit={unit} caption={caption} footer={footer} pick={pick} />
    </figure>
  );
}
