import { useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { VirtualList } from '../VirtualList/index.jsx';
import { useResize } from './useResize.js';
import { Cell } from './Cell.jsx';
import './styles.css';

/**
 * Sortable, resizable table over fixed-height rows (virtualised).
 * `autoHeight` sizes the table to its rows (up to `maxRows`) instead of filling the parent.
 * columns: [{id, header, width?, sortable?, render?(row), editable?, sortValue?}]. `onActiveChange(row, index)` reports the keyboard-active row.
 */
export function DataTable({ columns, rows, sort, onSort, onCellEdit, onRowOpen, onActiveChange, rowHeight = 32, label, getRowId = (r) => r.id, empty, autoHeight, maxRows = 14 }) {
  const [widths, startResize] = useResize(columns);
  const [active, setActive] = useState(0);
  const tpl = columns.map((c) => `${widths[c.id]}px`).join(' ');
  return (
    <div className="dq-table" style={autoHeight ? { height: Math.max(1, Math.min(rows.length, maxRows)) * rowHeight + 34 } : undefined} role="grid" aria-label={label} aria-rowcount={rows.length}>
      <div className="dq-table__head" role="row" style={{ gridTemplateColumns: tpl }}>
        {columns.map((c) => (
          <div key={c.id} role="columnheader" className="dq-table__th" aria-sort={sort?.id === c.id ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
            {c.sortable ? (
              <button type="button" onClick={() => onSort?.({ id: c.id, dir: sort?.id === c.id && sort.dir === 'asc' ? 'desc' : 'asc' })}>
                {c.header}{sort?.id === c.id && <Icon name={sort.dir === 'asc' ? 'chevronUp' : 'chevronDown'} size={12} />}
              </button>
            ) : c.header}
            <span className="dq-table__grip" role="separator" aria-orientation="vertical" onPointerDown={(e) => startResize(e, c.id)} />
          </div>
        ))}
      </div>
      {rows.length === 0 ? <div role="row"><div role="gridcell">{empty}</div></div> : (
        <VirtualList role="rowgroup" count={rows.length} rowHeight={rowHeight} activeIndex={active} onActiveChange={(i) => { setActive(i); onActiveChange?.(rows[i], i); }} label={label}
          getRowKey={(i) => getRowId(rows[i])} onKeyDown={(e, i) => e.key === 'Enter' && onRowOpen?.(rows[i])}
          renderRow={(i, on) => (
            <div className={`dq-table__row ${on ? 'is-active' : ''}`} style={{ gridTemplateColumns: tpl }} onDoubleClick={() => onRowOpen?.(rows[i])}>
              {columns.map((c) => <Cell key={c.id} col={c} row={rows[i]} onEdit={onCellEdit} />)}
            </div>
          )} />
      )}
    </div>
  );
}
