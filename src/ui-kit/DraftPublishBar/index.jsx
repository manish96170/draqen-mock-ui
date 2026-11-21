import { Button } from '../Button/index.jsx';
import './styles.css';

/** Sticky draft/publish bar for admin config (workflows, blueprints, rules). */
export function DraftPublishBar({ dirty, changes = 0, onDiscard, onPublish, onReview, busy, labels = {} }) {
  if (!dirty) return null;
  return (
    <div className="dq-draftbar" role="region" aria-label="Unpublished changes">
      <span className="dq-draftbar__msg"><b>{labels.draft || 'Draft'}</b> · {changes} {labels.changes || 'unpublished changes'}</span>
      {onReview && <Button variant="ghost" onClick={onReview}>{labels.review || 'Review changes'}</Button>}
      <Button onClick={onDiscard} disabled={busy}>{labels.discard || 'Discard'}</Button>
      <Button variant="primary" onClick={onPublish} loading={busy}>{labels.publish || 'Publish'}</Button>
    </div>
  );
}
