import { useMemo } from 'react';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { DisplayOptions } from '../../ui-kit/DisplayOptions/index.jsx';
import { Tooltip } from '../../ui-kit/Tooltip/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { rankValues, mergeValue, readRecent, pushRecent } from '../../store/quickFilter.js';
import { DisplayDefaultFooter, SetDefaultDialog } from './DisplayDefault.jsx';

export function ListToolbar({ state, refs, filterOpen, onFilterOpen, display, onDisplay, hiddenGroups, onShowHidden, insights, facets, see = [], onRemoveSee, dd, team, view }) {
  const t = useT();
  const { prefs, patch, filter, setFilter, search, setSearch } = state;
  const fields = [
    { id: 'status', label: 'Status', options: refs.statuses.map((s) => ({ id: s.id, label: s.name })) },
    { id: 'assignee', label: 'Assignee', options: [{ id: '', label: 'Unassigned' }, ...refs.members.map((m) => ({ id: m.id, label: m.name }))] },
    { id: 'priority', label: 'Priority', options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
    { id: 'label', label: 'Label', options: refs.labels.map((l) => ({ id: l.id, label: l.name })) },
    { id: 'type', label: 'Type', options: refs.types.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'team', label: 'Team', options: refs.teams.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'creator', label: 'Creator', options: refs.allMembers.map((m) => ({ id: m.id, label: m.name })) },
    { id: 'project', label: 'Project', options: refs.projects.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'cycle', label: 'Cycle', options: refs.cycles.map((x) => ({ id: x.id, label: x.name })) },
  ].map((f) => (f.id === 'label' ? { ...f, multi: true } : f));
  const quick = useMemo(() => ({
    search: (q) => rankValues(fields.map((f) => ({ field: f.id, label: f.label, multi: f.multi, options: f.options })), q, readRecent()),
    onPick: (item) => { pushRecent(item.field, item.id); setFilter((cur) => mergeValue(cur, item)); },
  }), [refs]); // eslint-disable-line react-hooks/exhaustive-deps
  const value = { ...display, groupBy: prefs.layout === 'board' ? state.boardBy : prefs.groupBy, sortField: prefs.sortField, sortDir: prefs.sortDir };
  const change = ({ ...p }) => {
    const own = {}, shared = {};
    if (prefs.layout === 'board' && ['status', 'parent'].includes(p.groupBy)) { patch({ boardGroup: p.groupBy }); delete p.groupBy; }
    for (const [k, v] of Object.entries(p)) (['groupBy', 'sortField', 'sortDir'].includes(k) ? own : shared)[k] = v;
    if (Object.keys(own).length) patch(own);
    if (Object.keys(shared).length) onDisplay(shared);
  };
  return (
    <>
      <FilterBuilder fields={fields} quick={quick} value={filter} onChange={setFilter} addLabel="Filter" open={filterOpen} onOpenChange={onFilterOpen} />
      {see.map((c) => <Chip key={c.facet} tone="accent" onRemove={() => onRemoveSee(c.facet)} removeLabel={`Remove ${c.facet} chip`}>{c.facet}: {c.label}</Chip>)}
      <span style={{ flex: 1 }} />
      <Input aria-label={t('common.search')} placeholder={t('common.search')} value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 180 }} />
      <DisplayOptions label={t('list.display')} value={value} onChange={change} hiddenGroups={hiddenGroups} onShowHidden={onShowHidden} layout={prefs.layout} multiTeam={false} footer={dd && <DisplayDefaultFooter dd={dd} />} />
      {dd && team && <SetDefaultDialog dd={dd} team={team} view={view} snap={dd.snapshot(display, prefs)} />}
      {facets && <Tooltip label="View details"><Button size="sm" icon="list" aria-pressed={facets.open} onClick={facets.toggle}>Details</Button></Tooltip>}
      {insights && <Tooltip label="View insights" shortcut="Shift+I"><Button size="sm" icon="chart" aria-pressed={insights.open} onClick={insights.toggle}>Insights <Chip tone="accent">Plus</Chip></Button></Tooltip>}
      <Tooltip label={prefs.layout === 'list' ? t('list.layout.board') : t('list.layout.list')} shortcut="Mod+B">
        <IconButton icon={prefs.layout === 'list' ? 'board' : 'list'} label={prefs.layout === 'list' ? t('list.layout.board') : t('list.layout.list')} onClick={() => patch({ layout: prefs.layout === 'list' ? 'board' : 'list' })} />
      </Tooltip>
    </>
  );
}
