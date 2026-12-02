import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { deleteIssue, restoreIssue } from '../../store/thunks.js';
import { patchMany } from '../../store/menuThunks.js';
import { descendants } from '../issueOps.js';
import { DateDialog, RemindDialog, TemplateDialog, LinkDialog, SubscribersDialog } from './Simple.jsx';
import { PickIssueDialog, PickCustomerDialog } from './Pick.jsx';
import { CloneDialog, MoveTeamDialog } from './Clone.jsx';

/** Delete with sub-issues (F04-U34): keep them (detach, default) or delete the whole subtree. One Undo restores everything. */
function DeleteSubsDialog({ rt, onClose, targets, all }) {
  const [mode, setMode] = useState('detach');
  const go = async () => {
    onClose();
    const kids = targets.flatMap((t) => descendants(t, all));
    const detach = mode === 'detach' ? kids.filter((k) => targets.some((t) => t.id === k.parentId)) : [];
    const rows = [];
    try {
      if (detach.length) await rt.dispatch(patchMany(detach.map((k) => ({ id: k.id, patch: { parentId: null } }))));
      for (const i of mode === 'cascade' ? [...kids.toReversed(), ...targets] : targets) rows.push(await rt.dispatch(deleteIssue(i.id)));
      rt.toast.push({ title: `Deleted ${rows.length} issue${rows.length > 1 ? 's' : ''}`, undo: () => { rows.forEach((r) => rt.dispatch(restoreIssue(r))); if (detach.length) rt.dispatch(patchMany(detach.map((k) => ({ id: k.id, patch: { parentId: k.parentId } })))); } });
      rt.afterDelete?.(rows);
    } catch (e) { rt.toast.push({ title: e.message, kind: 'error' }); }
  };
  return (
    <Dialog open onClose={onClose} title="Delete issue with sub-issues" size="sm" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" onClick={go}>Delete</Button></>}>
      <RadioGroup label="What happens to the sub-issues" value={mode} onChange={setMode} options={[{ id: 'detach', label: 'Keep the sub-issues (detach them)' }, { id: 'cascade', label: 'Delete the sub-issues too' }]} />
    </Dialog>
  );
}

/** Dialog router: `d.type` picks the dialog; every dialog gets the runtime and the live target rows. */
export default function Dialogs({ d, rt, onClose, data }) {
  const targets = d.ids.map((id) => data.issues.find((i) => i.id === id)).filter(Boolean);
  const issue = targets[0];
  if (!issue) return null;
  const common = { d, rt, onClose, issue, targets, data, all: data.issues, statuses: data.statuses };
  switch (d.type) {
    case 'date': return <DateDialog {...common} />;
    case 'remind': return <RemindDialog {...common} />;
    case 'template': return <TemplateDialog {...common} />;
    case 'link': return <LinkDialog {...common} />;
    case 'subscribers': return <SubscribersDialog {...common} members={data.members} subscribers={data.subscribers[issue.id]} />;
    case 'pickIssue': return <PickIssueDialog {...common} />;
    case 'pickCustomer': return <PickCustomerDialog {...common} customers={data.customers} />;
    case 'clone': return <CloneDialog {...common} />;
    case 'moveTeam': return <MoveTeamDialog {...common} />;
    case 'deleteSubs': return <DeleteSubsDialog {...common} />;
    default: return null;
  }
}
