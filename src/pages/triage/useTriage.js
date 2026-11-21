import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { NOW } from '../../data/prng.js';

/** Triage queue (oldest first) and the accept / decline / duplicate / snooze mutations. */
export function useTriage(teamId) {
  const all = useSelector(sel.issues.selectAll);
  const statuses = useSelector(sel.statuses.selectAll);
  const teams = useSelector(sel.teams.selectEntities);
  const [snoozed, setSnoozed] = useState({});
  const { update, gate } = useIssueActions();
  const toast = useToast();
  const queue = useMemo(() => all.filter((i) => i.statusCategory === 'triage' && (!teamId || i.teamId === teamId) && !(snoozed[i.id] > NOW))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [all, teamId, snoozed]);
  const statusFor = (teamIdx, cats) => { const wf = teams[teamIdx]?.workflowId; return statuses.filter((s) => s.workflowId === wf && cats.includes(s.category)).sort((a, b) => a.order - b.order)[0]; };
  const done = (msg) => toast.push({ title: msg });
  return {
    queue, gate, snoozedCount: Object.keys(snoozed).length,
    async accept(issue, v) {
      const st = statusFor(v.teamId, ['backlog', 'unstarted']);
      const ok = await update(issue.id, { teamId: v.teamId, typeId: v.typeId, priority: v.priority, assigneeId: v.assigneeId || null, projectId: v.projectId || null, labelIds: v.labelIds, statusId: st?.id || issue.statusId }, { silent: true });
      if (ok) done(`${issue.key} accepted`);
      return ok;
    },
    async decline(issue, v) {
      const ok = await update(issue.id, { statusId: statusFor(issue.teamId, ['canceled'])?.id, declineReason: v.reason, declineNote: v.note, notifyRequester: v.notify }, { silent: true });
      if (ok) done(`${issue.key} declined`);
      return ok;
    },
    async duplicate(issue, original) {
      const ok = await update(issue.id, { statusId: statusFor(issue.teamId, ['canceled'])?.id, duplicateOf: original.id }, { silent: true });
      if (ok) done(`${issue.key} marked duplicate of ${original.key}`);
      return ok;
    },
    snooze(issue, ms) { setSnoozed((s) => ({ ...s, [issue.id]: NOW + ms })); done(`${issue.key} snoozed`); },
  };
}
