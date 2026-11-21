import { cx } from '../_core/cx.js';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

/** What merging the current member does (F29 RULE-36): native stacks merge everything below, inferred chains only the selected PR. */
export function mergeMessage({ kind, index, total, baseIsDefault = true }) {
  if (kind === 'native') return index > 1 ? `Merging this pull request also merges ${index - 1} below it${index < total ? ` and leaves ${total - index} above open` : ''}.` : `Merging this pull request leaves ${total - 1} above it open.`;
  return baseIsDefault ? 'Inferred from branch names: merging merges only this pull request.' : 'Inferred from branch names: merging merges only this pull request, and its base is not the default branch.';
}

/**
 * Position of a PR in a stack: one segment per PR (link), current one marked, native vs inferred badge and the merge-affects-N message.
 * `items:[{id,label,state,href}]`, `kind`: native | inferred.
 */
export function StackBar({ items, currentId, label = 'Stack', kind, baseIsDefault = true }) {
  const at = items.findIndex((i) => i.id === currentId);
  return (
    <nav className="dq-stack" aria-label={`${label}: ${at + 1} of ${items.length}`}>
      <span className="dq-stack__pos">{label} {at + 1}/{items.length}</span>
      {kind && <Chip icon="board" tone={kind === 'native' ? 'accent' : 'neutral'}>{kind === 'native' ? 'Native stack' : 'Inferred stack'}</Chip>}
      <ol className="dq-stack__list">
        {items.map((i, k) => (
          <li key={i.id}>
            <a href={i.href} aria-current={i.id === currentId ? 'step' : undefined} className={cx('dq-stack__seg', `is-${i.state}`, i.id === currentId && 'is-current')} title={i.label}>
              <span className="dq-stack__n">{k + 1}</span><span className="dq-stack__t">{i.label}</span>
            </a>
          </li>
        ))}
      </ol>
      {kind && <span className="dq-stack__msg">{mergeMessage({ kind, index: at + 1, total: items.length, baseIsDefault })}</span>}
    </nav>
  );
}
