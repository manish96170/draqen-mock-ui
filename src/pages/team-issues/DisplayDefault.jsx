import { Button } from '../../ui-kit/Button/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { GROUPINGS, ORDERINGS } from '../../ui-kit/DisplayOptions/index.jsx';
import { BUILTIN_TABS } from './ViewTabs.jsx';

const REASON = 'Needs a connection';
const name = (list, id) => list.find(([k]) => k === id)?.[1] || id;

/** Display menu footer (F08b section 5.1): Reset to default for everyone, Set as default for everyone only for team leads and admins (absent, not disabled, for others). */
export function DisplayDefaultFooter({ dd }) {
  return (
    <>
      <Button size="sm" variant="ghost" disabled={!dd.over.length} onClick={dd.reset}>Reset to default</Button>
      {dd.canSet && <Button size="sm" disabled={dd.offline} aria-describedby={dd.offline ? 'dq-dd-reason' : undefined} onClick={() => dd.setDialog(true)}>Set as default for everyone</Button>}
      {dd.canSet && dd.offline && <span id="dq-dd-reason" className="dq-disp__reason">{REASON}</span>}
    </>
  );
}

/** Confirmation dialog: names the scope, says own overrides stay, writes the effective display and handles the stale-version conflict (toast with Reload). */
export function SetDefaultDialog({ dd, team, view, snap }) {
  const toast = useToast();
  if (!dd.canSet) return null;
  const tab = BUILTIN_TABS.find((x) => x.id === (view || 'all'))?.label || 'Pinned view';
  const close = () => dd.setDialog(false);
  const confirm = () => {
    const r = dd.commit(snap);
    close();
    if (r.status === 'conflict') toast.push({ title: 'Someone else changed this default first. Nothing was saved.', kind: 'error', duration: 12000, action: { label: 'Reload', onClick: dd.reload } });
    else if (r.status === 'same') toast.push({ title: 'This is already the default. No new version was made.', kind: 'info' });
    else toast.push({ title: `Default saved for team ${team.name} (version ${r.entry.version})`, kind: 'success' });
  };
  const p = snap.prefs;
  return (
    <Dialog open={dd.dialog} onClose={close} title="Set as default for everyone" size="sm"
      footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button variant="primary" disabled={dd.offline} onClick={confirm}>Set as default</Button></>}>
      <p>This changes the default display of the "{tab}" tab for All members of team {team.name}.</p>
      <ul>
        <li>Layout: {p.layout === 'board' ? 'Board' : 'List'}</li>
        <li>Grouping: {name(GROUPINGS, p.layout === 'board' ? p.boardGroup || 'status' : p.groupBy)}</li>
        <li>Ordering: {name(ORDERINGS, p.sortField)}, {p.sortDir === 'desc' ? 'descending' : 'ascending'}</li>
      </ul>
      <p>Members who have set their own display options keep them.</p>
      {dd.offline && <p role="status">{REASON}</p>}
    </Dialog>
  );
}
