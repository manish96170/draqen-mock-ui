import { useMemo, useRef, useState } from 'react';
import { ScatterTables } from './ScatterTables.jsx';
import { shapePath, SHAPE_NAMES, DASH, PCT_LABEL } from './shapes.js';
import '../InsightsChart/styles.css';
import './styles.css';

const W = 360, H = 200, L = 30, R = 6, T = 8, B = 24;
const KEYS = Object.keys(PCT_LABEL);
const fmt = (v, unit) => `${Math.round(v * 10) / 10}${unit}`;
/**
 * Scatterplot of a time measure with percentile markers (F08c 9). Points sit in one band per slice; the shape follows the segment (plus colour), the percentile markers
 * use dash patterns and a text label. Arrow keys move between points (Up and Down inside a slice, Left and Right between slices), Enter or Space calls `onOpen(point)`.
 * Percentiles come in from the caller (computed over the full set, never over the sample). The tables below are the accessible equivalent.
 * @param {{points:any[], slices:any[], segments:any[], overall:any, overallN:number, pointCount:number, sampled:boolean, limit?:number, extras?:number, unit?:string, caption:string, footer?:string[], onOpen?:(p:any)=>void}} props
 */
export function ScatterChart({ points, slices, segments = [], overall, overallN, pointCount, sampled, limit = 2000, extras = 0, unit = 'd', caption, footer, onOpen }) {
  const els = useRef([]);
  const [now, setNow] = useState(null);
  const max = Math.max(1, ...points.map((p) => p.value), overall?.p95 || 0);
  const band = (W - L - R) / Math.max(1, slices.length);
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const idx = Object.fromEntries(slices.map((s, k) => [s.key, k]));
  const seg = Object.fromEntries(segments.map((s, k) => [s.key, k]));
  const starts = useMemo(() => slices.map((s) => points.findIndex((p) => p.sliceKey === s.key)), [slices, points]);
  const layer = useMemo(() => points.map((p, k) => {
    const cx = L + idx[p.sliceKey] * band + band * (0.15 + 0.7 * (((k * 2654435761) >>> 0) % 1000) / 1000);
    const sk = seg[p.segKey] ?? 0;
    const label = `${p.key}${p.title ? `, ${p.title}` : ''}, ${fmt(p.value, unit)}, ${slices.find((s) => s.key === p.sliceKey)?.label}${p.segLabel ? `, ${p.segLabel} (${SHAPE_NAMES[sk % 6]})` : ''}`;
    return <path key={p.id} ref={(e) => { els.current[k] = e; }} d={shapePath(sk, cx, y(p.value))} data-pi={k} role="button" tabIndex={k === 0 ? 0 : -1} aria-label={label}
      className={`dq-scatter__pt dq-ichart__s${sk % 6}`} fill={sk % 6 >= 4 ? 'none' : undefined} stroke="currentColor" strokeWidth={sk % 6 >= 4 ? 1.6 : 0.6} onClick={() => onOpen?.(p)}><title>{label}</title></path>;
  }), [points, slices, segments, max]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (k) => { const el = els.current[k]; if (!el) return; els.current.forEach((e) => e?.setAttribute('tabindex', e === el ? '0' : '-1')); el.focus(); };
  const onKeyDown = (e) => {
    const k = Number(e.target.dataset?.pi); if (Number.isNaN(k)) return;
    const s = idx[points[k].sliceKey];
    const end = (n) => (n + 1 < slices.length ? starts[n + 1] : points.length) - 1;
    const near = (n) => { if (n < 0 || n >= slices.length || starts[n] < 0) return null; let b = starts[n]; for (let j = starts[n]; j <= end(n); j++) if (Math.abs(points[j].value - points[k].value) < Math.abs(points[b].value - points[k].value)) b = j; return b; };
    const next = { ArrowUp: k < end(s) ? k + 1 : null, ArrowDown: k > starts[s] ? k - 1 : null, ArrowRight: near(s + 1), ArrowLeft: near(s - 1), Home: 0, End: points.length - 1 }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(points[k]); return; }
    if (next != null) { e.preventDefault(); go(next); }
  };
  const lines = (pct, x1, x2, cls) => pct && KEYS.map((key) => <line key={`${cls}${key}`} x1={x1} x2={x2} y1={y(pct[key])} y2={y(pct[key])} className={cls} strokeDasharray={DASH[key] || undefined}><title>{`${PCT_LABEL[key]} ${fmt(pct[key], unit)}`}</title></line>);
  return (
    <figure className="dq-ichart dq-scatter">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={caption} className="dq-ichart__svg" onKeyDown={onKeyDown} onFocus={(e) => setNow(points[Number(e.target.dataset?.pi)] || null)}>
        {[0, 0.5, 1].map((t) => <text key={t} x={L - 4} y={y(max * t) + 3} textAnchor="end" className="dq-ichart__tick">{fmt(max * t, '')}</text>)}
        {lines(overall, L, W - R, 'dq-scatter__all')}
        {slices.map((s, k) => <g key={s.key}>{lines(s.pct, L + k * band + 2, L + (k + 1) * band - 2, 'dq-scatter__pct-line')}
          <text x={L + k * band + band / 2} y={H - 8} textAnchor="middle" className="dq-ichart__tick">{s.label.slice(0, 8)}<title>{s.otherN ? `Other combines ${s.otherN} values` : s.label}</title></text></g>)}
        {layer}
      </svg>
      <ul className="dq-ichart__legend" aria-label="Percentile markers">{KEYS.map((k) => <li key={k}><svg width="26" height="8" aria-hidden="true"><line x1="0" x2="26" y1="4" y2="4" stroke="currentColor" strokeWidth="2" strokeDasharray={DASH[k] || undefined} /></svg>{PCT_LABEL[k]}</li>)}</ul>
      {segments.length > 0 && <ul className="dq-ichart__legend" aria-label="Segments">{segments.map((s, k) => <li key={s.key}><svg width="12" height="12" aria-hidden="true"><path d={shapePath(k, 6, 6, 3)} className={`dq-ichart__s${k % 6}`} fill={k % 6 >= 4 ? 'none' : undefined} stroke="currentColor" /></svg>{s.label} ({SHAPE_NAMES[k % 6]})</li>)}</ul>}
      <p className="dq-scatter__read" role="status">{now ? `${now.key}${now.title ? `: ${now.title}` : ''}, ${fmt(now.value, unit)}. Press Enter to open.` : 'Select a point and press Enter to open the issue.'}</p>
      {sampled && <p role="status">Showing {limit.toLocaleString('en')} of {pointCount.toLocaleString('en')} issues{extras ? `, plus ${extras} highest outliers` : ''}. Percentiles use all issues.</p>}
      <ScatterTables slices={slices} overall={overall} overallN={overallN} points={points} unit={unit} caption={caption} footer={footer} onOpen={onOpen} />
    </figure>
  );
}
