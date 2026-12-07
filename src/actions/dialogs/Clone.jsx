import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { cloneIssues } from '../../store/menuThunks.js';
import { deleteIssue } from '../../store/thunks.js';
import { buildClone, CLONE_DEFAULTS, movePreview } from '../issueOps.js';
import { uiActions } from '../../store/index.js';
import './dialogs.css';

const OPTS = [['labels', 'Labels'], ['project', 'Project'], ['cycle', 'Cycle'], ['assignees', 'Assignees'], ['dueDate', 'Due date and start date'], ['subIssues', 'Sub-issues'],
  ['attachments', 'Attachments (referenced)'], ['comments', 'Comments'], ['relation', 'Relate the copy to the original']];

/** Make a copy... (spec 4.8): title, team, options (defaults per the spec table), skipped counts, Undo toast. */
export function CloneDialog({ rt, onClose, issue, data }) {
  const [title, setTitle] = useState(`Copy of ${issue.title}`);
  const [teamId, setTeamId] = useState(issue.teamId);
  const [opts, setOpts] = useState(CLONE_DEFAULTS);
  const [busy, setBusy] = useState(false);
  const team = data.teams.find((t) => t.id === teamId);
  const plan = buildClone(issue, opts, { title, team, statuses: data.statuses, projects: data.projects, all: data.issues, cycles: data.cycles });
  const go = async (e) => {
    setBusy(true);
    try {
      const { root, rows } = await rt.dispatch(cloneIssues({ ...plan, sourceId: issue.id }));
      rt.toast.push({ title: `Copied as ${root.key}`, kind: 'success', undo: () => rows.toReversed().forEach((r) => rt.dispatch(deleteIssue(r.id, { undo: true }))) });
      onClose();
      if (!e.shiftKey) rt.dispatch(uiActions.patch({ peekIssueId: root.id }));
    } catch (err) { rt.toast.push({ title: err.message, kind: 'error' }); setBusy(false); }
  };
  return (
    <Dialog open onClose={onClose} title="Make a copy" size="lg" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" loading={busy} disabled={!!plan.error || !title.trim()} onClick={go}>Make a copy</Button></>}>
      <Stack dir="col" gap="4" align="stretch">
        {plan.error && <Banner tone="danger">{plan.error.message}</Banner>}
        {plan.skipped.fields > 0 && <Banner tone="info">{plan.skipped.fields} field(s) do not exist in {team.name} and will be skipped.</Banner>}
        <FormField label="Title" required><Input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} /></FormField>
        <FormField label="Team"><Select value={teamId} onChange={setTeamId} options={data.teams.map((t) => ({ id: t.id, label: t.name }))} /></FormField>
        <fieldset className="dq-clone__opts" aria-label="Copy options">{OPTS.map(([k, l]) => <Checkbox key={k} checked={!!opts[k]} onChange={(v) => setOpts({ ...opts, [k]: v })} label={l} />)}</fieldset>
        <p className="dq-move__cleared">Status starts at the team default. Hold Shift to stay on the list after copying.</p>
      </Stack>
    </Dialog>
  );
}

/** Move to team (spec 4.9): preview of key, status mapping and cleared fields, then move the issue with its descendants. Bulk moves each selected issue. */
export function MoveTeamDialog({ d, rt, onClose, targets, data }) {
  const teams = data.teams.filter((t) => rt.teamIds.includes(t.id) && !targets.every((i) => i.teamId === t.id));
  const [teamId, setTeamId] = useState(teams.find((t) => t.id === d.teamId)?.id ?? teams[0]?.id);
  const target = teams.find((t) => t.id === teamId);
  let all = data.issues;
  const plans = target ? targets.map((i) => { const p = movePreview(i, target, { statuses: data.statuses, all }); all = [...all, ...p.patches.map((x) => ({ id: `tmp-${x.id}`, teamId: target.id, number: x.patch.number }))]; return p; }) : [];
  const items = plans.flatMap((p) => p.patches.map(({ id, patch }) => ({ id, patch })));
  const go = async () => {
    onClose();
    await rt.handlers(d.ids).many(items, `Moved to ${target.name} as ${plans[0].newKey}${plans.length > 1 ? ` and ${plans.length - 1} more` : ''}`);
  };
  return (
    <Dialog open onClose={onClose} title="Move to team" size="md" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!target} onClick={go}>Move</Button></>}>
      <Stack dir="col" gap="4" align="stretch">
        <FormField label="Team"><Select autoFocus value={teamId} onChange={setTeamId} options={teams.map((t) => ({ id: t.id, label: t.name }))} /></FormField>
        {plans.map((p, k) => (
          <div key={targets[k].id} role="group" aria-label={targets[k].key}>
            <strong>{targets[k].key} becomes {p.newKey}</strong> ({p.count} issue{p.count > 1 ? 's' : ''} with sub-issues). The old key keeps redirecting.
            <ul className="dq-move__cleared">{p.cleared.cycle && <li>Cycle is cleared.</li>}{p.cleared.parent && <li>Parent link is cleared (the parent stays behind).</li>}
              <li>Status is mapped by category{p.unmappedStatus ? `; ${p.unmappedStatus} had no equivalent and gets the team default.` : '.'}</li><li>Team labels are dropped, workspace labels are kept.</li></ul>
          </div>
        ))}
      </Stack>
    </Dialog>
  );
}
