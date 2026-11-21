import { cx } from '../_core/cx.js';

/** One draggable timeline bar (move on the body, resize on the grips). */
export function Bar({ row, top, left, width, x, bind, keys, editable, onOpen }) {
  const tone = row.tone || 'accent';
  const desc = `${row.name || ''} ${row.start} to ${row.end}${row.progress != null ? `, ${Math.round(row.progress)}%` : ''}`;
  return (
    <>
      <div role="button" tabIndex={0} aria-label={desc} className={cx('dq-tl__bar', `dq-tl__bar--${tone}`, editable && 'is-editable', row.locked && 'is-locked')} style={{ top, left, width }}
        onKeyDown={(e) => { keys(e, row); if (e.key === 'Enter') onOpen?.(row.id); }} onDoubleClick={() => onOpen?.(row.id)} {...(editable ? bind(row) : {})}>
        {row.progress != null && <span className="dq-tl__fill" style={{ width: `${row.progress}%` }} />}
        <span className="dq-tl__txt">{row.name}</span>
        {editable && <><i className="dq-tl__grip dq-tl__grip--s" {...bind(row, 'start')} /><i className="dq-tl__grip dq-tl__grip--e" {...bind(row, 'end')} /></>}
      </div>
      {(row.markers || []).map((m) => <span key={m.label} className="dq-tl__ms" style={{ top: top + 6, left: x(m.date) - 5 }} title={`${m.label} · ${m.date}`} role="img" aria-label={`${m.label} ${m.date}`} />)}
    </>
  );
}
