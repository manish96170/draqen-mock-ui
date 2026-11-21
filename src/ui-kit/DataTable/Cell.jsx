import { useState } from 'react';
import { isCommitEnter } from '../_core/ime.js';

/** Table cell with optional inline edit (double-click / F2). */
export function Cell({ col, row, onEdit }) {
  const [editing, setEditing] = useState(false);
  const val = row[col.id];
  const done = (v, commit) => { setEditing(false); if (commit && v !== String(val ?? '')) onEdit?.(row, col.id, v); };
  return (
    <div role="gridcell" className="dq-table__td" tabIndex={-1}
      onDoubleClick={(e) => { if (col.editable) { e.stopPropagation(); setEditing(true); } }}
      onKeyDown={(e) => { if (col.editable && e.key === 'F2') setEditing(true); }}>
      {editing ? (
        <input autoFocus className="dq-table__edit" defaultValue={val ?? ''} aria-label={col.header}
          onBlur={(e) => done(e.target.value, true)}
          onKeyDown={(e) => { if (isCommitEnter(e)) done(e.target.value, true); if (e.key === 'Escape') done('', false); e.stopPropagation(); }} />
      ) : col.render ? col.render(row) : String(val ?? '')}
    </div>
  );
}
