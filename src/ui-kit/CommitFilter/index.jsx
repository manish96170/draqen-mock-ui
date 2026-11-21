import { Popover } from '../Popover/index.jsx';
import { Button } from '../Button/index.jsx';
import { Banner } from '../Banner/index.jsx';
import './styles.css';

/** Next range after clicking commit `i` (F29 RULE-33: one commit or a contiguous range). Clicking an end shrinks it, a neighbour extends it, anything else starts over. */
export function nextRange(range, i) {
  if (!range) return { from: i, to: i };
  const { from, to } = range;
  if (i === from && i === to) return null;
  if (i === from) return { from: from + 1, to };
  if (i === to) return { from, to: to - 1 };
  if (i === from - 1) return { from: i, to };
  if (i === to + 1) return { from, to: i };
  return { from: i, to: i };
}
export const commitLabel = (range, commits) => (!range ? 'All changes' : range.from === range.to ? `Commit ${commits[range.from]?.sha}` : `Commits ${commits[range.from]?.sha}..${commits[range.to]?.sha}`);

/**
 * Commit-by-commit filter: "All changes", one commit or a contiguous range. `value` = `{from,to}` indexes (inclusive) or null.
 * @param {{commits:{sha:string,title:string}[], value:{from:number,to:number}|null, onChange:(v:{from:number,to:number}|null)=>void}} props
 */
export function CommitFilter({ commits, value, onChange }) {
  return (
    <Popover label="Filter by commit" trigger={<Button icon="code" aria-haspopup="dialog">{commitLabel(value, commits)}</Button>}>
      {() => (
        <div className="dq-cf">
          <Button variant={value ? 'secondary' : 'primary'} size="sm" onClick={() => onChange(null)}>All changes ({commits.length} commits)</Button>
          <ul className="dq-cf__list" aria-label="Commits (pick one, or extend to a contiguous range)">
            {commits.map((c, i) => {
              const on = !!value && i >= value.from && i <= value.to;
              return <li key={c.sha}><label className="dq-cf__row"><input type="checkbox" checked={on} onChange={() => onChange(nextRange(value, i))} /><code>{c.sha}</code><span>{c.title}</span></label></li>;
            })}
          </ul>
          <p className="dq-cf__hint">Tick one commit, or neighbours to build a range. Reviews are always on the whole pull request.</p>
        </div>
      )}
    </Popover>
  );
}

/** Banner shown while a commit filter is active. */
export function CommitBanner({ value, commits, onClear, note }) {
  if (!value) return null;
  return <Banner tone="info" action={<Button size="sm" onClick={onClear}>Show all changes</Button>}>Showing {commitLabel(value, commits).toLowerCase()}. {note}</Banner>;
}
