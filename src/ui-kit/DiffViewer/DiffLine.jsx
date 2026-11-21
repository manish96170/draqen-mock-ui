import { tokenize } from './tokenize.js';
import { splitTokens } from './structural.js';

function Code({ s, chg }) {
  const toks = chg?.length ? splitTokens(tokenize(s), chg) : tokenize(s);
  return <span className="dq-dv__code">{toks.map((t, i) => (t.c || t.chg ? <span key={i} className={`${t.c ? `dq-tok dq-tok--${t.c}` : ''}${t.chg ? ' dq-dv__chg' : ''}`}>{t.s}</span> : t.s))}{s === '' && ' '}</span>;
}
const SIGN = { '+': '+', '-': '−', ' ': ' ' };
const KIND = { '+': 'add', '-': 'del', ' ': 'same' };
const WORD = { '+': 'added', '-': 'removed', ' ': 'unchanged' };

function Cell({ r, side, onComment, marks }) {
  if (!r) return <div className="dq-dv__cell dq-dv__cell--empty" />;
  const n = side === 'old' ? r.o : r.n;
  return (
    <div className={`dq-dv__cell dq-dv__cell--${KIND[r.t]}`}>
      <span className="dq-dv__no">{n}</span>
      {onComment && r.n != null && r.t !== '-' ? <button type="button" className="dq-dv__plus" aria-label={`Comment on line ${r.n}`} onClick={() => onComment(r.n)}>+</button> : <span className="dq-dv__plus" />}
      <span className="dq-dv__sign" aria-hidden="true">{SIGN[r.t]}</span><span className="dq-dv__vh">{WORD[r.t]} </span><Code s={r.s} chg={marks?.get(r)} />
    </div>
  );
}

/** One unified line or one split pair. */
export function DiffLine({ row, onComment, marks }) {
  if (row.kind === 'pair') return <div className="dq-dv__pair"><Cell r={row.l} side="old" marks={marks} /><Cell r={row.r} side="new" onComment={onComment} marks={marks} /></div>;
  const r = row.r;
  return (
    <div className={`dq-dv__line dq-dv__cell--${KIND[r.t]}`}>
      <span className="dq-dv__no">{r.o}</span><span className="dq-dv__no">{r.n}</span>
      {onComment && r.n != null && r.t !== '-' ? <button type="button" className="dq-dv__plus" aria-label={`Comment on line ${r.n}`} onClick={() => onComment(r.n)}>+</button> : <span className="dq-dv__plus" />}
      <span className="dq-dv__sign" aria-hidden="true">{SIGN[r.t]}</span><span className="dq-dv__vh">{WORD[r.t]} </span><Code s={r.s} chg={marks?.get(r)} />
    </div>
  );
}
