import { useState } from 'react';
import { Button } from '../Button/index.jsx';
import { DASH, PCT_LABEL } from './shapes.js';

const f = (v, unit) => (v == null ? '' : `${Math.round(v * 10) / 10}${unit}`);
const KEYS = Object.keys(PCT_LABEL);
export const PAGE = 50;

/** Accessible equivalent of the scatterplot: percentile table (overall in the footer) and the points in pages of 50. */
export function ScatterTables({ slices, overall, overallN, points, unit, caption, footer = [], onOpen }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(points.length / PAGE));
  const at = Math.min(page, pages - 1);
  const shown = points.slice(at * PAGE, at * PAGE + PAGE);
  return (
    <>
      <table className="dq-ichart__table dq-scatter__pct">
        <caption className="dq-vh">{`${caption}: percentiles`}</caption>
        <thead><tr><th scope="col">Slice</th><th scope="col">Issues</th>{KEYS.map((k) => <th scope="col" key={k}>{PCT_LABEL[k]}</th>)}</tr></thead>
        <tbody>{slices.map((s) => (
          <tr key={s.key}><th scope="row" title={s.otherN ? `Other combines ${s.otherN} values` : undefined}>{s.label}</th><td>{s.n}</td>
            {s.pct ? KEYS.map((k) => <td key={k}>{f(s.pct[k], unit)}</td>) : <td colSpan={4}>too few</td>}</tr>
        ))}</tbody>
        <tfoot>
          <tr><th scope="row">All issues</th><td>{overallN}</td>{overall ? KEYS.map((k) => <td key={k}>{f(overall[k], unit)}</td>) : <td colSpan={4}>too few</td>}</tr>
          {footer.map((t) => <tr key={t}><td colSpan={6}>{t}</td></tr>)}
        </tfoot>
      </table>
      <table className="dq-ichart__table dq-scatter__points">
        <caption className="dq-vh">{`${caption}: points, page ${at + 1} of ${pages}`}</caption>
        <thead><tr><th scope="col">Issue</th><th scope="col">Title</th><th scope="col">Value</th><th scope="col">Slice</th></tr></thead>
        <tbody>{shown.map((p) => (
          <tr key={p.id}><th scope="row"><button type="button" className="dq-ichart__cell" onClick={() => onOpen?.(p)}>{p.key}</button></th><td style={{ textAlign: 'start' }}>{p.title}</td><td>{f(p.value, unit)}</td><td>{slices.find((s) => s.key === p.sliceKey)?.label}</td></tr>
        ))}</tbody>
      </table>
      <nav className="dq-scatter__pager" aria-label="Points pages">
        <Button size="sm" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous 50</Button>
        <span role="status" className="dq-tabular">{points.length ? `Points ${at * PAGE + 1} to ${at * PAGE + shown.length} of ${points.length}` : 'No points'}</span>
        <Button size="sm" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next 50</Button>
      </nav>
    </>
  );
}
export { DASH };
