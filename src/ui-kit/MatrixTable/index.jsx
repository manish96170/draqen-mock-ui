import { Checkbox } from '../Checkbox/index.jsx';
import { SourceBadge } from '../SourceBadge/index.jsx';
import './styles.css';

/**
 * Editable matrix (rows x cols of booleans), used for permissions / transitions / field config.
 * @param {{renderCell?:(row:any,col:any)=>any, rows:{id:string,label:string,locked?:boolean,source?:string}[], cols:{id:string,label:string}[], value:Record<string,boolean>, onToggle:(row:string,col:string,v:boolean)=>void, label:string}} props
 */
export function MatrixTable({ rows, cols, value = {}, onToggle, label, readOnly, renderCell }) {
  return (
    <div className="dq-matrix-wrap">
      <table className="dq-matrix" aria-label={label}>
        <thead><tr><th scope="col" />{cols.map((c) => <th key={c.id} scope="col">{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.label} {r.source && <SourceBadge source={r.source} />}</th>
              {cols.map((c) => (
                <td key={c.id}>
                  {renderCell ? renderCell(r, c) : <Checkbox aria-label={`${r.label} / ${c.label}`} checked={!!value[`${r.id}:${c.id}`]} disabled={readOnly || r.locked}
                    onChange={(v) => onToggle(r.id, c.id, v)} />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
