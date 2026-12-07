import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useRefs } from '../../store/useRefs.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { personalActions, uiActions } from '../../store/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useIssueMenu } from '../../actions/IssueActionsProvider.jsx';
import { useIssueCommands } from '../../actions/useIssueCommands.js';
import { useCommands } from '../../shell/commands.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { useTeamList } from './useTeamList.js';
import { usePageHandlers } from './usePageHandlers.js';
import { useRowMenu } from './useRowMenu.js';
import { useIssueKeys } from '../../actions/useIssueKeys.js';
import { IssueListView } from './IssueListView.jsx';
import { BoardView } from './BoardView.jsx';
import { ListToolbar } from './ListToolbar.jsx';
import { BulkBar } from './BulkBar.jsx';
import { QuickCreate } from './QuickCreate.jsx';
import { PeekIssue } from '../../insights/PeekIssue.jsx';
import { ViewTabs } from './ViewTabs.jsx';
import { useInsights } from '../../insights/useInsights.jsx';
import { useTeamScope } from '../../insights/useTeamScope.js';
import { useGroupTotal } from '../../groupboard/useGroupTotal.jsx';
import { RowExtrasProvider } from '../../gitlinks/RowExtras.jsx';
import { useFacets } from '../../facets/useFacets.jsx';

export default function TeamIssuesPage({ params, query: urlQuery }) {
  const t = useT();
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { can, entitled } = useCapabilities();
  const team = useSelector((s) => Object.values(s.teams.entities).find((x) => x.key === params.team));
  const refs = useRefs(team?.id);
  const density = useSelector((s) => s.settings.density);
  const entities = useSelector((st) => st.issues.entities);
  const peekReq = useSelector((s) => s.ui.peekIssueId);
  const { dd, personal, state, result, selection, hidden, releases, ctx } = useTeamList(team, refs, urlQuery.view);
  const onDisplay = (p) => { dispatch(personalActions.setDisplay(p)); dd.mark(Object.keys(p)); };
  const { rows, total, ms, loading } = result;
  const { update, gate } = useIssueActions();
  const { run } = useIssueMenu();
  const [active, setActive] = useState(0);
  const [peek, setPeek] = useState(null);
  const [picker, setPicker] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [colCollapsed, setColCollapsed] = useState([]);
  const listRef = useRef(null);
  const board = state.prefs.layout === 'board';
  const cur = () => (board ? document.activeElement?.closest?.('[data-issue-id]')?.dataset.issueId : rows[active]?.k === 'i' ? rows[active].id : null) || null;
  const manualSort = state.prefs.sortField === 'manual';
  const menu = useRowMenu({ rows, selection, manualSort, surface: board ? 'board' : 'row' });
  const h = usePageHandlers({ team, rows, state, selection });
  const facets = useFacets({ teamId: team?.id, baseFilter: state.baseFilter, entities, addSee: state.addSeeChip, ctx });
  const onSee = facets.onSee;
  const gt = useGroupTotal(team ? [team.id] : [], { value: personal.display.groupTotal, set: (v) => onDisplay({ groupTotal: v }) });
  const scope = useTeamScope(team, entities, { view: urlQuery.view, filter: state.filter, search: state.search, see: state.see });
  const ins = useInsights({ scope, rows, entities, viewKey: `${team?.key}:${urlQuery.view || 'all'}`, entitled, active: !!peek, facets, onSee, onChips: state.addSeeChips, onOpenIssue: (id) => setPeek(id), noChips: { active: state.see.length > 0, query: state.query, baseFilter: state.baseFilter } });
  const targetIds = cur() ? menu.idsFor(cur()) : [...selection.ids];
  useKeyScope('list'); useKeyScope('issue');
  useIssueKeys({ getRow: cur, rows, selection, manualSort, surface: board ? 'board' : 'row' });
  useIssueCommands(targetIds);
  useEffect(() => { if (peekReq && entities[peekReq]) { setPeek(peekReq); dispatch(uiActions.patch({ peekIssueId: null })); } }, [peekReq, entities, dispatch]);
  useAction('list.next', () => setActive((a) => Math.min(rows.length - 1, a + 1)));
  useAction('list.prev', () => setActive((a) => Math.max(0, a - 1)));
  useAction('list.select', () => cur() && selection.toggle(cur()));
  useAction('list.selectAll', () => selection.selectAll());
  useAction('list.open', () => (rows[active]?.k === 'g' ? state.toggleGroup(rows[active].key) : cur() && setPeek(cur())));
  useAction('list.openFull', () => cur() && nav(`/issue/${entities[cur()].key}`));
  useAction('list.peek', () => cur() && setPeek((p) => (p === cur() ? null : cur())));
  useAction('list.insights', () => ins.toggle());
  useAction('list.toggleLayout', () => state.patch({ layout: board ? 'list' : 'board' }));
  useAction('list.filter', () => setFilterOpen(true));
  useAction('ui.escape', () => { if (selection.size) selection.clear(); else if (peek) setPeek(null); });
  useCommands([{ id: 'toggle-layout', label: 'Toggle list / board', group: 'View', shortcut: 'Mod+B', run: () => state.patch({ layout: board ? 'list' : 'board' }) }], [board]);
  if (!team) return <EmptyState icon="warning" title="Team not found" />;
  const onColumn = (a, s) => { if (a === 'hide' || a === 'show') dispatch(personalActions.hideColumn({ team: team.key, id: s.id, on: a === 'hide' })); else if (a === 'collapse') setColCollapsed((c) => (c.includes(s.id) ? c.filter((x) => x !== s.id) : [...c, s.id])); else if (a === 'select') selection.addMany(rows.filter((r) => r.k === 'i' && entities[r.id]?.statusId === s.id).map((r) => r.id)); else if (a === 'wip') dispatch(personalActions.setWip({ id: s.id, n: Number(window.prompt(`WIP limit for ${s.name} (0 clears)`, personal.wip[s.id] || 0)) || 0 })); };
  return (
    <RowExtrasProvider releases={releases} releaseIds={ctx.releases} props={personal.display.props}>
    <ListPage title={team.name} subtitle={<><span className="dq-tabular">{total}</span> {t.term('issue', true).toLowerCase()} {ms > 0 && <Chip tone="neutral">{ms.toFixed(1)}ms worker</Chip>}</>}
      actions={<QuickCreate teamId={team.id} />} tabs={<ViewTabs teamKey={team.key} value={urlQuery.view || 'all'} onChange={(v) => nav(`/team/${team.key}/issues${v === 'all' ? '' : `?view=${v}`}`)} />}
      toolbar={<ListToolbar state={state} refs={refs} filterOpen={filterOpen} onFilterOpen={setFilterOpen} display={personal.display} onDisplay={onDisplay} dd={dd} team={team} view={urlQuery.view} releases={releases} hiddenGroups={hidden.length} onShowHidden={() => dispatch(personalActions.clearHiddenGroups())} insights={ins.toolbar} facets={facets.toolbar} see={state.see} onRemoveSee={state.removeSee} />}
      banner={<BulkBar selection={selection} refs={refs} onApply={(ids, p) => ids.forEach((id) => update(id, p, { silent: true }))} onDelete={(ids) => { run('issue.delete', ids); selection.clear(); }} />}
      peek={peek ? <PeekIssue id={peek} refs={refs} onClose={() => setPeek(null)} onUpdate={update} /> : (facets.pane(onSee) || ins.pane)}>
      {board ? <BoardView groupBy={state.query.groupBy} renderTotal={gt.render} rows={rows} refs={refs} onOpen={(id) => setPeek(id)} onUpdate={(id, p) => update(id, p)} onMenu={menu.open} hidden={personal.hiddenColumns[team.key] || {}} wip={personal.wip} collapsed={colCollapsed} canCreate={can('issue.create')} onColumnAdd={(s) => h.create({ statusId: s.id })} onColumnAction={onColumn} /> : (
        <IssueListView rows={rows} loading={loading} density={density} refs={refs} selection={selection} active={active} setActive={setActive} listRef={listRef} show={Object.fromEntries(['labels', 'project', 'cycle', 'due', 'assignee', 'updated', 'created', 'creator', 'release', 'links', 'timeInStatus', 'prs'].map((k) => [k, personal.display.props.includes(k)]))}
          onOpen={(id) => nav(`/issue/${entities[id].key}`)} onUpdate={(id, p) => update(id, p)} picker={picker} setPicker={setPicker} onToggleGroup={state.toggleGroup} onMenu={menu.open}
          canCreate={can('issue.create')} onGroupAdd={h.onGroupAdd} onGroupAction={h.onGroupAction} renderTotal={gt.render}
          emptyTitle={t('list.empty.title')} emptyDesc={t('list.empty.desc')} emptyAction={<Button onClick={() => state.setFilter([])}>Clear filters</Button>} />
      )}
      <GatePromptDialog {...gate} />
    </ListPage>
    </RowExtrasProvider>
  );
}
