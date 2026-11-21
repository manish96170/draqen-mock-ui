import { useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { VirtualList } from '../../ui-kit/VirtualList/index.jsx';
import { TriageRow } from '../../ui-kit/TriageRow/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { MenuList } from '../../ui-kit/Menu/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { Kbd } from '../../ui-kit/Kbd/index.jsx';
import { sel } from '../../store/selectors.js';
import { ago } from '../../store/timeAgo.js';
import { useHotkeys } from '../../store/useHotkeys.js';
import { useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { useTriage } from './useTriage.js';
import { AcceptDialog, DeclineDialog } from './TriageDialogs.jsx';
import { DuplicateDialog } from './DuplicateDialog.jsx';
import { sourceOf, triageSla, SOURCE_LABELS, SNOOZES } from './model.js';

export default function TriagePage() {
  const t = useT();
  const nav = useNavigate();
  const [teamId, setTeamId] = useState('');
  const teams = useSelector(sel.teams.selectAll);
  const members = useSelector(sel.members.selectEntities);
  const tri = useTriage(teamId);
  const [active, setActive] = useState(0);
  const [dlg, setDlg] = useState(null);
  const cur = tri.queue[Math.min(active, tri.queue.length - 1)];
  const go = (kind) => cur && setDlg(kind);
  useKeyScope('list');
  useHotkeys({ 1: () => go('accept'), 2: () => go('decline'), 3: () => go('dup'), h: () => go('snooze'), enter: () => cur && nav(`/issue/${cur.key}`) });
  const bar = (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Select aria-label="Team" value={teamId} onChange={setTeamId} options={[{ id: '', label: `All ${t.term('team', true).toLowerCase()}` }, ...teams.map((x) => ({ id: x.id, label: x.name }))]} />
      <PermissionGate perm="issue.update" mode="disable">
        <Button variant="primary" size="sm" disabled={!cur} onClick={() => go('accept')}>Accept <Kbd>1</Kbd></Button>
        <Button size="sm" disabled={!cur} onClick={() => go('decline')}>Decline <Kbd>2</Kbd></Button>
        <Button size="sm" disabled={!cur} onClick={() => go('dup')}>Duplicate <Kbd>3</Kbd></Button>
        <Button size="sm" disabled={!cur} onClick={() => go('snooze')}>Snooze <Kbd>H</Kbd></Button>
      </PermissionGate>
    </div>
  );
  return (
    <ListPage title="Triage" subtitle={`${tri.queue.length} waiting, oldest first`} toolbar={bar}>
      {!tri.queue.length ? <EmptyState icon="inbox" title="Triage is empty" description="Incoming email, forms and integrations land here." /> : (
        <VirtualList role="list" label="Triage queue" count={tri.queue.length} rowHeight={52} activeIndex={active} onActiveChange={setActive}
          renderRow={(i, a) => { const is = tri.queue[i]; const src = sourceOf(is); return (
            <TriageRow id={is.id} source={src} sourceLabel={SOURCE_LABELS[src]} title={`${is.key} ${is.title}`} requester={members[is.creatorId]?.email} age={ago(is.createdAt)} sla={triageSla(is)} active={a} onOpen={() => setActive(i)} />); }} />
      )}
      {dlg === 'accept' && <AcceptDialog issue={cur} onClose={() => setDlg(null)} onSubmit={(v) => tri.accept(cur, v)} />}
      {dlg === 'decline' && <DeclineDialog issue={cur} onClose={() => setDlg(null)} onSubmit={(v) => tri.decline(cur, v)} />}
      {dlg === 'dup' && <DuplicateDialog issue={cur} onClose={() => setDlg(null)} onSubmit={(o) => tri.duplicate(cur, o)} />}
      <Dialog open={dlg === 'snooze'} size="sm" onClose={() => setDlg(null)} title="Snooze until…">
        <MenuList label="Snooze" onClose={() => setDlg(null)} items={SNOOZES.map((s) => ({ id: s.id, label: s.label, icon: 'clock', onSelect: () => tri.snooze(cur, s.ms) }))} />
      </Dialog>
      <GatePromptDialog {...tri.gate} />
    </ListPage>
  );
}
