import './styles.css';

/**
 * Static auto-height table for small admin lists (use DataTable for long, virtualised ones).
 * columns: [{id, header, render?(row), align?}]; `onRowClick` makes rows selectable.
 * @param {{columns:{id:string,header:any,render?:(r:any)=>any,align?:'end'}[], rows:any[], label:string, getRowId?:(r:any)=>string, empty?:any, onRowClick?:(r:any)=>void, selectedId?:string}} props
 */
export function SimpleTable({ columns, rows, label, getRowId = (r) => r.id, empty = '—', onRowClick, selectedId }) {
  return (
    <div className="dq-stbl__wrap">
      <table className="dq-stbl" aria-label={label}>
        <thead><tr>{columns.map((c) => <th key={c.id} scope="col" className={c.align === 'end' ? 'is-end' : undefined}>{c.header}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length} className="dq-stbl__empty">{empty}</td></tr>}
          {rows.map((r) => (
            <tr key={getRowId(r)} className={getRowId(r) === selectedId ? 'is-selected' : undefined} onClick={onRowClick && (() => onRowClick(r))}>
              {columns.map((c) => <td key={c.id} className={c.align === 'end' ? 'is-end' : undefined}>{c.render ? c.render(r) : r[c.id]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
