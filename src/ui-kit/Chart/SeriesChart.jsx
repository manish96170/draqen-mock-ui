const W = 480;

/**
 * Multi-series line/step chart for burndown, burn-up and velocity. series: [{id,label,values:number[],tone?:1..6,dashed?,bars?}].
 * `labels` are x ticks (same length as values). `marker` = {index,label} draws a vertical reference line (target date).
 * @param {{series:{id:string,label:string,values:(number|null)[],tone?:number,dashed?:boolean,bars?:boolean}[], labels:string[], marker?:{index:number,label:string}, height?:number, label:string}} props
 */
export function SeriesChart({ series, labels, marker, height = 180, label }) {
  const n = Math.max(1, labels.length - 1);
  const max = Math.max(1, ...series.flatMap((s) => s.values.filter((v) => v != null)));
  const x = (i) => 30 + (i / n) * (W - 40);
  const y = (v) => height - 22 - (v / max) * (height - 38);
  const pathOf = (s) => s.values.map((v, i) => (v == null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`)).filter(Boolean).map((p, i) => `${i ? 'L' : 'M'}${p}`).join('');
  const every = Math.ceil(labels.length / 7);
  return (
    <div className="dq-chart dq-chart--series" role="group" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height} role="img" aria-label={`${label}: ${series.map((s) => s.label).join(', ')}`}>
        {[0, 0.5, 1].map((f) => <g key={f}><line x1="30" x2={W - 10} y1={y(max * f)} y2={y(max * f)} className="dq-chart__grid" /><text x="26" y={y(max * f) + 3} textAnchor="end" className="dq-chart__tick">{Math.round(max * f)}</text></g>)}
        {labels.map((l, i) => i % every === 0 && <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle" className="dq-chart__tick">{l}</text>)}
        {marker && <g><line x1={x(marker.index)} x2={x(marker.index)} y1="6" y2={height - 22} className="dq-chart__marker" /><text x={x(marker.index) - 4} y="12" textAnchor="end" className="dq-chart__tick">{marker.label}</text></g>}
        {series.map((s) => {
          const tone = s.tone || 1;
          return s.bars
            ? s.values.map((v, i) => v != null && <rect key={i} x={x(i) - 8} y={y(v)} width="16" height={height - 22 - y(v)} rx="2" className={`dq-chart__c${tone}`}><title>{`${labels[i]}: ${v}`}</title></rect>)
            : <path key={s.id} d={pathOf(s)} fill="none" className={`dq-chart__sline dq-chart__s${tone}${s.dashed ? ' is-dashed' : ''}`} />;
        })}
      </svg>
      <ul className="dq-chart__legend dq-chart__legend--row">{series.map((s) => <li key={s.id}><i className={`dq-chart__c${s.tone || 1}`} />{s.label}</li>)}</ul>
    </div>
  );
}
