import { useRoving } from '../_core/useRoving.js';

/** Data table of the chart (the accessible equivalent). With `onPick` the row headers, value cells and column headers are controls (arrow keys move between cells). */
export function ChartTable({ data, unit, caption, footer = [], pick }) {
  const total = data.buckets.reduce((n, b) => n + b.value, 0);
  const cols = 2 + data.segments.length;
  const rv = useRoving(cols);
  const cell = (b, s, text, label, first) => {
    const p = pick ? pick(b, s, label) : null;
    return p ? <button type="button" className="dq-ichart__cell" {...p} data-rv="1" tabIndex={first ? 0 : -1}>{text}</button> : text;
  };
  return (
    <table className="dq-ichart__table" {...(pick ? { ref: rv.ref, onKeyDown: rv.onKeyDown, onFocus: rv.onFocus } : {})}>
      <caption className="dq-vh">{caption}</caption>
      <thead><tr><th scope="col">Slice</th><th scope="col">Value</th>
        {data.segments.map((s) => { const p = pick?.(null, s, s.label); return <th scope="col" key={s.key}>{p ? <button type="button" className="dq-ichart__cell" {...p}>{s.label}</button> : s.label}</th>; })}</tr></thead>
      <tbody>
        <tr><th scope="row">Across all</th><td>{total}{unit}</td>{data.segments.map((s) => <td key={s.key}>{data.buckets.reduce((n, b) => n + (b.by?.[s.key] || 0), 0)}</td>)}</tr>
        {data.buckets.map((b, r) => (
          <tr key={b.key}>
            <th scope="row">{cell(b, null, b.label, b.label, r === 0)}</th>
            <td>{cell(b, null, `${b.value}${unit}`, `${b.label}, ${b.value}${unit}`)}</td>
            {data.segments.map((s) => <td key={s.key}>{cell(b, s, b.by?.[s.key] || 0, `${b.label}, ${s.label}`)}</td>)}
          </tr>
        ))}
      </tbody>
      {footer.length > 0 && <tfoot>{footer.map((f) => <tr key={f}><td colSpan={cols}>{f}</td></tr>)}</tfoot>}
    </table>
  );
}
