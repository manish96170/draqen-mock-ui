import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { usePlanning } from '../../store/planning.js';
import { useRefs } from '../../store/useRefs.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { sel } from '../../store/selectors.js';
import { cycleIssues, cycleStats, isOpen } from '../../planning/cycleStats.js';
import { useT } from '../../i18n/index.jsx';
import { CurrentCycle } from './CurrentCycle.jsx';
import { CycleList } from './CycleList.jsx';
import { CycleCharts } from './CycleCharts.jsx';
import { CyclePlanning } from './CyclePlanning.jsx';
import { CompleteDialog } from './CompleteDialog.jsx';
import { ReviewNotes } from './ReviewNotes.jsx';

export default function CyclesPage({ params }) {
  const t = useT();
  const { can } = useCapabilities();
  const plan = usePlanning();
  const team = useSelector((s) => sel.teams.selectAll(s).find((x) => x.key === params.team));
  const refs = useRefs(team?.id);
  const { update, gate } = useIssueActions();
  const [tab, setTab] = useState('current');
  const [completing, setCompleting] = useState(false);
  const cur = plan.cycles.find((c) => c.state === 'current');
  const next = plan.cycles.filter((c) => c.state === 'upcoming').sort((a, b) => a.number - b.number)[0];
  const ids = useMemo(() => (team ? refs.members.map((m) => m.id) : []), [team, refs.members]);
  const list = useMemo(() => (cur && team ? cycleIssues(plan.issues, cur, team.id) : []), [plan.issues, cur, team]);
  if (!team) return <EmptyState icon="warning" title="Team not found" />;
  const stats = cycleStats(cur || plan.cycles[0] || { remaining: [1, 0], capacity: {}, state: 'upcoming' }, list, ids);
  const edit = can('planning.edit');
  const complete = async (choices) => {
    const moved = list.filter(isOpen).map((i) => ({ id: i.id, cycleId: i.cycleId }));
    await Promise.all(moved.map((m) => (choices[m.id] === 'keep' ? null : update(m.id, { cycleId: choices[m.id] === 'next' ? next.id : null }, { silent: true }))));
    plan.act.patch('cycles', cur.id, { state: 'past', undo: { moved, nextId: next?.id }, review: `<h3>What shipped</h3><p>${stats.done} of ${stats.total} issues completed.</p><h3>Carried over</h3><p>${moved.length} unfinished issues were rolled over.</p>` });
    if (next) plan.act.patch('cycles', next.id, { state: 'current' });
    setCompleting(false); setTab('list');
  };
  const undo = async () => {
    const done = plan.cycles.filter((c) => c.undo).sort((a, b) => b.number - a.number)[0];
    if (!done) return;
    await Promise.all(done.undo.moved.map((m) => update(m.id, { cycleId: m.cycleId }, { silent: true })));
    plan.act.patch('cycles', done.id, { state: 'current', undo: null }); if (done.undo.nextId) plan.act.patch('cycles', done.undo.nextId, { state: 'upcoming' });
  };
  const tabs = [{ id: 'current', label: 'Current' }, { id: 'planning', label: 'Planning' }, { id: 'list', label: t.term('cycle', true) }, { id: 'charts', label: 'Charts' }, { id: 'reviews', label: 'Review notes' }];
  return (
    <ListPage title={`${team.name} · ${t.term('cycle', true)}`} toolbar={<Tabs label="Cycle sections" value={tab} onChange={setTab} tabs={tabs} />}>
      <TabPanel id="current" value={tab}><CurrentCycle cycle={cur} undoable={plan.cycles.find((c) => c.undo)} list={list} stats={stats} refs={refs} onComplete={() => setCompleting(true)} onUndo={undo} /></TabPanel>
      <TabPanel id="planning" value={tab}><CyclePlanning next={next} issues={plan.issues} team={team} members={refs.members} refs={refs} edit={edit} onAssign={(id, cycleId) => update(id, { cycleId })} /></TabPanel>
      <TabPanel id="list" value={tab}><CycleList cycles={plan.cycles} issues={plan.issues} team={team} memberIds={ids} onOpen={() => setTab('current')} /></TabPanel>
      <TabPanel id="charts" value={tab}><CycleCharts cycle={cur} stats={stats} cycles={plan.cycles} /></TabPanel>
      <TabPanel id="reviews" value={tab}><ReviewNotes cycles={plan.cycles} edit={edit} onSave={(id, h) => plan.act.patch('cycles', id, { review: h })} /></TabPanel>
      <CompleteDialog open={completing} onClose={() => setCompleting(false)} cycle={cur} next={next} unfinished={list.filter(isOpen)} onConfirm={complete} />
      <GatePromptDialog {...gate} />
    </ListPage>
  );
}
