import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** Line diff of two strings (LCS). Used for workflow/blueprint publish review. */
export function diffLines(a = '', b = '') {
  const x = a.split('\n'), y = b.split('\n');
  const m = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) m[i][j] = x[i] === y[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { out.push({ t: ' ', s: x[i] }); i++; j++; }
    else if (m[i + 1][j] >= m[i][j + 1]) out.push({ t: '-', s: x[i++] });
    else out.push({ t: '+', s: y[j++] });
  }
  while (i < x.length) out.push({ t: '-', s: x[i++] });
  while (j < y.length) out.push({ t: '+', s: y[j++] });
  return out;
}

export function DiffView({ before, after, label }) {
  const L = useKitLabels();
  label ??= L.changes;
  const lines = diffLines(before, after);
  return (
    <pre className="dq-diff" aria-label={label}>
      {lines.map((l, i) => (
        <div key={i} className={`dq-diff__l dq-diff__l--${l.t === '+' ? 'add' : l.t === '-' ? 'del' : 'same'}`}>
          <span aria-label={l.t === '+' ? 'added' : l.t === '-' ? 'removed' : 'unchanged'}>{l.t}</span>{l.s}
        </div>
      ))}
    </pre>
  );
}
