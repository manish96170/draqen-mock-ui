import { shapePath } from '../ScatterChart/shapes.js';
import '../InsightsChart/styles.css';
import './styles.css';

const W = 360, H = 180, L = 28, R = 52, T = 10, B = 22;
const LINES = [['scope', 'Scope', '', 0], ['started', 'Started', '6 3', 1], ['completed', 'Completed', '1.5 3', 2]];
const DASHES = ['', '6 3', '1.5 3', '8 3 2 3', '3 3', '10 2'];
const tick = (s) => s.label.replace('Week of ', '');
/**
 * Time series of a scope (F08c 9): burn-up lines (scope, started, completed) or cumulative flow (stacked areas by status category), with the table as the accessible equivalent.
 * Lines differ by dash pattern, marker shape and an end label, areas by dash pattern of their top edge and a legend, never by colour alone. Not interactive in this version.
 * @param {{kind:'burn_up'|'flow', steps:any[], categories:[string,string][], caption:string, footer?:string[]}} props
 */
export function ScopeSeriesChart({ kind, steps, categories, caption, footer = [] }) {
  const n = steps.length;
  const x = (k) => L + (n < 2 ? 0 : (k / (n - 1)) * (W - L - R));
  const stack = (s) => categories.reduce((a, [c]) => { a.push((a.at(-1) || 0) + s.stock[c]); return a; }, []);
  const max = Math.max(1, ...steps.map((s) => (kind === 'flow' ? stack(s).at(-1) : Math.max(s.scope, s.started, s.completed))));
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const path = (f) => steps.map((s, k) => `${k ? 'L' : 'M'}${x(k)} ${y(f(s))}`).join('');
  const last = steps.at(-1);
  const label = last ? (kind === 'flow' ? `${caption}: ${categories.map(([c, l]) => `${l} ${last.stock[c]}`).join(', ')} at ${last.label}` : `${caption}: scope ${last.scope}, started ${last.started}, completed ${last.completed} at ${last.label}`) : caption;
  const areas = categories.map(([c], k) => {
    const lo = (s) => (k ? stack(s)[k - 1] : 0);
    const top = steps.map((s, i) => `${i ? 'L' : 'M'}${x(i)} ${y(stack(s)[k])}`).join('');
    const back = [...steps].reverse().map((s, i) => `L${x(n - 1 - i)} ${y(lo(s))}`).join('');
    return <g key={c} className={`dq-series__c${k % 6}`}><path d={`${top}${back}Z`} fill="currentColor" opacity="0.5" /><path d={top} fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray={DASHES[k % 6] || undefined} /></g>;
  });
  const labelY = {};
  if (last) { let prev = -99; for (const [key] of LINES.toSorted((a, b) => y(last[a[0]]) - y(last[b[0]]))) { labelY[key] = Math.max(y(last[key]) + 3, prev + 10); prev = labelY[key]; } }
  const cols = kind === 'flow' ? categories.map(([c, l]) => [l, (s) => s.stock[c]]) : [...LINES.map(([k, l]) => [l, (s) => s[k]]), ['Canceled', (s) => s.canceled]];
  return (
    <figure className="dq-ichart dq-series">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="dq-ichart__svg">
        {[0, 0.5, 1].map((t) => <text key={t} x={L - 4} y={y(max * t) + 3} textAnchor="end" className="dq-ichart__tick">{Math.round(max * t)}</text>)}
        {n > 0 && [0, Math.floor((n - 1) / 2), n - 1].filter((v, k, a) => a.indexOf(v) === k).map((k) => <text key={k} x={x(k)} y={H - 6} textAnchor={k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle'} className="dq-ichart__tick">{tick(steps[k])}</text>)}
        {kind === 'flow' ? areas : LINES.map(([key, name, dash, k]) => (
          <g key={key} className={`dq-series__c${k}`}>
            <path d={path((s) => s[key])} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={dash || undefined} className="dq-series__line" />
            {n <= 30 && steps.map((s, i) => <path key={s.start} d={shapePath(k, x(i), y(s[key]), 2.6)} fill="currentColor" stroke="currentColor" />)}
            {last && <text x={x(n - 1) + 6} y={labelY[key]} className="dq-series__end">{`${name} ${last[key]}`}</text>}
          </g>
        ))}
      </svg>
      <ul className="dq-ichart__legend" aria-label="Series">
        {(kind === 'flow' ? categories.map(([c, l], k) => [c, l, DASHES[k % 6], k]) : LINES.map(([c, l, d, k]) => [c, l, d, k])).map(([c, l, d, k]) => <li key={c}><svg width="26" height="8" aria-hidden="true"><line x1="0" x2="26" y1="4" y2="4" stroke="currentColor" strokeWidth="2" strokeDasharray={d || undefined} className={`dq-series__c${k % 6}`} /></svg>{l}</li>)}
      </ul>
      <table className="dq-ichart__table">
        <caption className="dq-vh">{caption}</caption>
        <thead><tr><th scope="col">Period</th>{cols.map(([l]) => <th scope="col" key={l}>{l}</th>)}</tr></thead>
        <tbody>{steps.map((s) => <tr key={s.start}><th scope="row">{s.label}</th>{cols.map(([l, f]) => <td key={l}>{f(s)}</td>)}</tr>)}</tbody>
        {footer.length > 0 && <tfoot>{footer.map((t) => <tr key={t}><td colSpan={cols.length + 1}>{t}</td></tr>)}</tfoot>}
      </table>
    </figure>
  );
}
