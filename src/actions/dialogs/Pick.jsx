import { useMemo, useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { checkParent, byIdMap } from '../../store/hierarchy.js';
import { relationPatches, wouldCycle, RELATION_LABEL } from '../relations.js';
import './dialogs.css';

const TITLE = { parentOf: 'Parent of...', subOf: 'Sub-issue of...', relates: 'Related to...', blocked_by: 'Blocked by...', blocks: 'Blocking...', duplicate: 'Duplicate of...' };
const fold = (s) => String(s).toLowerCase();

/** Generic filtered list in a dialog; rows may be disabled with a reason. */
export function PickList({ rows, onPick, placeholder }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => rows.filter((r) => fold(`${r.key || ''} ${r.label}`).includes(fold(q))).slice(0, 40), [rows, q]);
  return (
    <div className="dq-pick">
      <Input autoFocus type="search" aria-label={placeholder} placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="dq-pick__list" aria-label={placeholder}>
        {shown.map((r) => (
          <li key={r.id}><button type="button" className="dq-pick__row" disabled={!!r.disabled} title={r.disabled} onClick={() => onPick(r)}>
            {r.lead}<span className="dq-pick__key dq-tabular">{r.key}</span><span className="dq-pick__label">{r.label}</span>{r.disabled && <span className="dq-pick__why">{r.disabled}</span>}</button></li>
        ))}
        {!shown.length && <li className="dq-pick__empty">No match</li>}
      </ul>
    </div>
  );
}

/** Issue picker for Mark as, Convert to and Set parent (spec 4.5, 4.7). Excludes the targets; disables rows the server would refuse and says why. */
export function PickIssueDialog({ d, rt, onClose, targets, all, statuses }) {
  const byId = useMemo(() => byIdMap(all), [all]);
  const rows = useMemo(() => all.filter((o) => !d.ids.includes(o.id) && !o.archivedAt).map((o) => {
    let disabled = '';
    if (d.kind === 'subOf') { const bad = targets.map((t) => checkParent(t, o, byId, { maxDepth: rt.maxDepth })).find((r) => !r.ok); if (bad) disabled = bad.code === 'parent_cross_team' ? 'Same team only' : bad.code === 'parent_cycle' ? 'Would create a cycle' : bad.message.slice(0, 40); }
    if (d.kind === 'parentOf') { const bad = checkParent(o, targets[0], byId, { maxDepth: rt.maxDepth }); if (!bad.ok) disabled = bad.code === 'parent_cross_team' ? 'Same team only' : 'Not allowed'; }
    if (!disabled && targets.some((t) => wouldCycle(all, t.id, o.id, d.kind))) disabled = 'Would create a cycle';
    return { id: o.id, key: o.key, label: o.title, disabled, lead: <StatusIcon category={statuses.find((s) => s.id === o.statusId)?.category} />, row: o };
  }), [all, d, targets, byId, statuses, rt.maxDepth]);
  const apply = async (r) => {
    const o = r.row;
    const items = d.kind === 'subOf' ? targets.map((t) => ({ id: t.id, patch: { parentId: o.id } })) : d.kind === 'parentOf' ? [{ id: o.id, patch: { parentId: targets[0].id } }]
      : targets.flatMap((t) => { const cur = rt.getState().issues.entities[t.id]; return relationPatches(cur, rt.getState().issues.entities[o.id], d.kind === 'duplicate' ? 'duplicate' : d.kind); });
    if (d.kind === 'duplicate') { const cancel = statuses.filter((s) => s.workflowId === statuses.find((x) => x.id === targets[0].statusId)?.workflowId).find((s) => s.category === 'canceled'); if (cancel) items.push({ id: targets[0].id, patch: { statusId: cancel.id, statusCategory: 'canceled' } }); }
    onClose();
    await rt.handlers(d.ids).many(items, d.kind === 'subOf' ? `Set parent to ${o.key}` : `${RELATION_LABEL[d.kind] || 'Linked'} ${o.key}`);
  };
  return <Dialog open onClose={onClose} title={TITLE[d.kind] || 'Pick an issue'} size="md"><PickList rows={rows} onPick={apply} placeholder="Search issues..." /></Dialog>;
}
export function PickCustomerDialog({ d, rt, onClose, customers }) {
  return (
    <Dialog open onClose={onClose} title="Add customer request" size="sm">
      <PickList rows={customers.map((c) => ({ id: c.id, label: c.name, lead: <Icon name="building" /> }))} placeholder="Search customers..." onPick={(r) => { onClose(); rt.handlers(d.ids).set({ customerId: r.id }); }} />
    </Dialog>
  );
}
