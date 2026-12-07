import { Tooltip } from '../Tooltip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * The number beside a group header or board column (F08b section 6): a button that switches between the issue count and the estimate sum.
 * `state`: 'on' (button), 'disabled' (button with `reason` as its tooltip, mixed estimate scales) or 'hidden' (plain count, the team has no estimates).
 * `est` is already rounded to one decimal; `unest` is the number of issues without an estimate (they add 0).
 */
export function GroupTotal({ count, est = 0, unest = 0, mode = 'count', state = 'on', reason, unit = 'points', noun = 'issues', onToggle, className }) {
  if (state === 'hidden') return <span className={cx('dq-gtotal dq-gtotal--plain', className)}>{count}</span>;
  const sum = mode === 'estimate' && state === 'on';
  const shown = sum ? est : count;
  const label = state === 'disabled' ? `${count} ${noun}. ${reason}` : sum ? `Total estimate ${est} ${unit}, switch to count` : `${count} ${noun}, switch to estimate`;
  const tip = state === 'disabled' ? reason : sum ? (unest > 0 ? `${unest} unestimated` : 'Switch to count') : 'Switch to estimate';
  return (
    <Tooltip label={tip}>
      <button type="button" className={cx('dq-gtotal', sum && 'is-sum', className)} aria-label={label} aria-disabled={state === 'disabled' || undefined} data-total-mode={sum ? 'estimate' : 'count'}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }}
        onClick={(e) => { e.stopPropagation(); if (state === 'on') onToggle?.(); }}>{shown}</button>
    </Tooltip>
  );
}
