import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { sel } from '../../store/selectors.js';
import { useRefs } from '../../store/useRefs.js';
import { useIssueQuery } from '../../store/useIssueQuery.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { personaById } from '../../personas/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useCommands } from '../../shell/commands.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { useListState } from './useListState.js';
import { useSelection } from './useSelection.js';
import { IssueListView } from './IssueListView.jsx';
import { BoardView } from './BoardView.jsx';
import { ListToolbar } from './ListToolbar.jsx';
import { BulkBar } from './BulkBar.jsx';
import { QuickCreate } from './QuickCreate.jsx';
import { PeekIssue } from './PeekIssue.jsx';

export default function TeamIssuesPage({ params, query: urlQuery }) {
  const t = useT();
  const nav = useNavigate();
  const team = useSelector((s) => sel.teams.selectAll(s).find((x) => x.key === params.team));
  const refs = useRefs(team?.id);
  const density = useSelector((s) => s.settings.density);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const state = useListState(team?.id, urlQuery.view);
  const { rows, total, ms, loading } = useIssueQuery(state.query);
  const { update, remove, gate } = useIssueActions();
  const issueIds = useMemo(() => rows.filter((r) => r.k === 'i').map((r) => r.id), [rows]);
  const selection = useSelection(issueIds);
  const [active, setActive] = useState(0);
  const [peek, setPeek] = useState(null);
  const [picker, setPicker] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const listRef = useRef(null);
  const row = rows[active];
  const entities = useSelector((st) => st.issues.entities);
  const goto = (id) => entities[id] && nav(`/issue/${entities[id].key}`);

  useKeyScope('list');
  const cur = () => (row?.k === 'i' ? row.id : null);
  useAction('list.next', () => setActive((a) => Math.min(rows.length - 1, a + 1)));
  useAction('list.prev', () => setActive((a) => Math.max(0, a - 1)));
  useAction('list.select', () => cur() && selection.toggle(cur()));
  useAction('list.selectAll', () => selection.selectAll());
  useAction('list.open', () => (row?.k === 'g' ? state.toggleGroup(row.key) : cur() && goto(cur())));
  useAction('list.peek', () => cur() && setPeek((p) => (p === cur() ? null : cur())));
  useAction('list.toggleLayout', () => state.patch({ layout: state.prefs.layout === 'list' ? 'board' : 'list' }));
  useAction('list.filter', () => setFilterOpen(true));
  useAction('issue.status', () => cur() && setPicker({ id: cur(), kind: 'status' }));
  useAction('issue.priority', () => cur() && setPicker({ id: cur(), kind: 'priority' }));
  useAction('issue.assign', () => cur() && setPicker({ id: cur(), kind: 'assignee' }));
  useAction('issue.assignMe', () => cur() && update(cur(), { assigneeId: persona.memberId }));
  useAction('ui.escape', () => { if (selection.size) selection.clear(); else if (peek) setPeek(null); });
  useCommands([{ id: 'toggle-layout', label: 'Toggle list / board', group: 'View', shortcut: 'Mod+B', run: () => state.patch({ layout: state.prefs.layout === 'list' ? 'board' : 'list' }) }], [state.prefs.layout]);

  if (!team) return <EmptyState icon="warning" title="Team not found" />;
  const bulkApply = (ids, patch) => ids.forEach((id) => update(id, patch, { silent: true }));
  const bulkDelete = (ids) => { ids.forEach((id) => remove(id)); selection.clear(); };
  const board = state.prefs.layout === 'board';
  return (
    <ListPage title={team.name} subtitle={<><span className="dq-tabular">{total}</span> {t.term('issue', true).toLowerCase()} {ms > 0 && <Chip tone="neutral">{ms.toFixed(1)}ms worker</Chip>}</>}
      actions={<QuickCreate teamId={team.id} />} toolbar={<ListToolbar state={state} refs={refs} filterOpen={filterOpen} onFilterOpen={setFilterOpen} />}
      banner={<BulkBar selection={selection} refs={refs} onApply={bulkApply} onDelete={bulkDelete} />}
      peek={peek && <PeekIssue id={peek} refs={refs} onClose={() => setPeek(null)} onUpdate={update} />}>
      {board ? <BoardView rows={rows} refs={refs} onOpen={(id) => setPeek(id)} onUpdate={(id, p) => update(id, p)} /> : (
        <IssueListView rows={rows} loading={loading} density={density} refs={refs} selection={selection} active={active} setActive={setActive} listRef={listRef}
          onOpen={(id) => goto(id)} onUpdate={(id, p) => update(id, p)} picker={picker} setPicker={setPicker} onToggleGroup={state.toggleGroup}
          emptyTitle={t('list.empty.title')} emptyDesc={t('list.empty.desc')} emptyAction={<Button onClick={() => state.setFilter([])}>Clear filters</Button>} />
      )}
      <GatePromptDialog {...gate} />
    </ListPage>
  );
}
