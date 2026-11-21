import { useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

const NEXT = { inherit: 'allow', allow: 'deny', deny: 'inherit', mixed: 'allow' };
const ICON = { allow: 'check', deny: 'x', inherit: 'minus', mixed: 'dot' };
export const stateOf = (value, row, col) => value[`${row}:${col}`]?.state || 'inherit';

/** Summary of a group's children for one column. */
function groupState(value, group, col) {
  const s = new Set(group.children.map((c) => stateOf(value, c.id, col)));
  return s.size === 1 ? [...s][0] : 'mixed';
}

function Cell({ state, cond, label, onClick, readOnly, changed, labels }) {
  return (
    <td className={`dq-pm__cell dq-pm__cell--${state}${changed ? ' is-changed' : ''}`}>
      <button type="button" disabled={readOnly} className="dq-pm__btn" aria-label={`${label}: ${labels[state]}`} onClick={onClick}>
        <Icon name={ICON[state]} size={14} /><span>{labels[state]}</span>
      </button>
      {cond && <Chip tone="warning">{cond}</Chip>}
    </td>
  );
}

/**
 * Tri-state permission matrix: roles as columns, permission groups (expandable to atoms) as rows. Cells cycle Inherit -> Allow -> Deny.
 * value: { "rowId:colId": {state:'allow'|'deny'|'inherit', cond?:string} }. `changedKeys` highlights draft edits.
 * @param {{rows:{id:string,label:string,children?:{id:string,label:string}[]}[], cols:{id:string,label:string,locked?:boolean}[], value:Record<string,any>, onSet:(rowIds:string[],col:string,state:string)=>void, label:string, readOnly?:boolean, changedKeys?:Set<string>, labels?:Record<string,string>, expandLabel?:string}} props
 */
export function PermissionMatrix({ rows, cols, value, onSet, label, readOnly, changedKeys = new Set(), labels = { allow: 'Allow', deny: 'Deny', inherit: 'Inherit', mixed: 'Mixed' }, expandLabel = 'Toggle group' }) {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const line = (r, isChild) => (
    <tr key={r.id} className={isChild ? 'dq-pm__child' : 'dq-pm__group'}>
      <th scope="row">
        {r.children ? <button type="button" className="dq-pm__exp" aria-expanded={open.has(r.id)} aria-label={`${expandLabel}: ${r.label}`} onClick={() => toggle(r.id)}><Icon name={open.has(r.id) ? 'chevronDown' : 'chevronRight'} size={12} /></button> : null}
        {r.label}
      </th>
      {cols.map((c) => {
        const ids = r.children ? r.children.map((x) => x.id) : [r.id];
        const state = r.children ? groupState(value, r, c.id) : stateOf(value, r.id, c.id);
        return <Cell key={c.id} state={state} cond={!r.children && value[`${r.id}:${c.id}`]?.cond} label={`${r.label} / ${c.label}`} labels={labels}
          readOnly={readOnly || c.locked} changed={ids.some((i) => changedKeys.has(`${i}:${c.id}`))} onClick={() => onSet(ids, c.id, NEXT[state])} />;
      })}
    </tr>
  );
  return (
    <div className="dq-pm__wrap">
      <table className="dq-pm" aria-label={label}>
        <thead><tr><th scope="col" />{cols.map((c) => <th key={c.id} scope="col">{c.label}</th>)}</tr></thead>
        <tbody>{rows.flatMap((r) => [line(r, false), ...(r.children && open.has(r.id) ? r.children.map((c) => line(c, true)) : [])])}</tbody>
      </table>
    </div>
  );
}
