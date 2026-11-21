import { Chip } from '../Chip/index.jsx';
import { ArtifactTile } from '../ArtifactTile/index.jsx';
import { ReviewChecklist } from '../ReviewChecklist/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

export const STATUS_TONE = { reviewed: 'success', draft: 'neutral', pending: 'warning', unverified: 'danger' };
const VERDICT_TONE = (v) => (/^(GO|PASS)/.test(v) ? 'success' : /NO-GO/.test(v) ? 'danger' : 'warning');

/**
 * Review card for one artifact (or a group): status, size, Open button (new tab), why/questions, link tiles and the per-artifact "Reviewed" checkbox with note.
 * @param {{id:string,title:string,purpose:string,status:'reviewed'|'draft'|'pending'|'unverified',statusNote?:string,verdict?:string,meta?:string,open:{url:string,label:string,title?:string},why?:string,questions?:string[],tiles?:{title:string,url:string,hint?:string,size?:number,status?:any}[],review:{done:boolean,note:string},onReview:(p:{done?:boolean,note?:string})=>void,children?:any}} props
 */
export function HubCard({ id, title, purpose, status, statusNote, verdict, meta, open, why, questions = [], tiles = [], review, onReview, children }) {
  const many = tiles.length > 1;
  const shown = tiles.slice(0, 5);
  const rest = tiles.slice(5);
  const size = (t) => (t.size ? `${Math.max(1, Math.round(t.size / 1024))} KB` : undefined);
  const tile = (t) => <li key={t.url}><ArtifactTile href={t.url} title={t.title} hint={t.hint} meta={size(t)} status={t.status} /></li>;
  return (
    <article className={cx('dq-hubcard', review.done && 'is-done')} aria-labelledby={`hc-${id}`}>
      <header className="dq-hubcard__head">
        <h3 id={`hc-${id}`} className="dq-hubcard__title">{title}</h3>
        <div className="dq-hubcard__chips">
          <Chip tone={STATUS_TONE[status]} title={statusNote || undefined}>{status}</Chip>
          {verdict && <Chip tone={VERDICT_TONE(verdict)}>{verdict}</Chip>}
          {meta && <Chip>{meta}</Chip>}
        </div>
      </header>
      <p className="dq-hubcard__purpose">{purpose}</p>
      <div className="dq-hubcard__open">
        <ArtifactTile href={open.url} title={open.title || title} variant="button" label={open.label} />
        {many && <span className="dq-hubcard__hint">{tiles.length} items below, each opens in a new tab</span>}
      </div>
      {children}
      {many && (
        <>
          <ul className="dq-hubcard__tiles">{shown.map(tile)}</ul>
          {rest.length > 0 && <details className="dq-hubcard__more"><summary>Show {rest.length} more</summary><ul className="dq-hubcard__tiles">{rest.map(tile)}</ul></details>}
        </>
      )}
      <details className="dq-hubcard__why">
        <summary>Why review this, and 3 questions</summary>
        {why && <p className="dq-hubcard__whytext">{why}</p>}
        <ol className="dq-hubcard__q">{questions.map((q) => <li key={q}>{q}</li>)}</ol>
      </details>
      <ReviewChecklist subject={title} checked={review.done} note={review.note} onChecked={(done) => onReview({ done })} onNote={(note) => onReview({ note })} />
    </article>
  );
}
