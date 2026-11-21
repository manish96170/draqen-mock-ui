import { Banner } from '../Banner/index.jsx';
import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';

/** Merge queue state of a PR: queued (position, remove) or removed (reason, add again). */
export function QueueState({ queue, onRemove, onRequeue, canMerge }) {
  if (queue.state === 'queued') {
    return <div style={{ display: 'flex', gap: 'var(--dq-space-4)', alignItems: 'center', flexWrap: 'wrap' }}><Chip tone="accent" icon="clock">In merge queue, position {queue.position}</Chip>{canMerge && <Button size="sm" onClick={onRemove}>Remove from queue</Button>}</div>;
  }
  return <Banner tone="danger" title="Removed from the merge queue" action={canMerge ? <Button size="sm" onClick={onRequeue}>Add again</Button> : undefined}>{queue.reason}. You were notified.</Banner>;
}
