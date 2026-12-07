import { useMemo } from 'react';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { DisplayOptions } from '../../ui-kit/DisplayOptions/index.jsx';
import { Tooltip } from '../../ui-kit/Tooltip/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { filterFields } from './filterFields.js';
import { useT } from '../../i18n/index.jsx';
import { rankValues, mergeValue, readRecent, pushRecent } from '../../store/quickFilter.js';
import { useAiTop } from '../../aifilter/useAiTop.jsx';
import { DisplayDefaultFooter, SetDefaultDialog } from './DisplayDefault.jsx';

export function ListToolbar({ state, refs, filterOpen, onFilterOpen, display, onDisplay, hiddenGroups, onShowHidden, insights, facets, see = [], onRemoveSee, dd, team, view, releases }) {
  const t = useT();
  const { prefs, patch, filter, setFilter, search, setSearch } = state;
  const fields = useMemo(() => filterFields(refs, releases), [refs, releases]);
  const aiTop = useAiTop({ fields, refs, filter, setFilter });
  const quick = useMemo(() => ({
    search: (q) => rankValues(fields.filter((f) => !f.noQuick).map((f) => ({ field: f.id, label: f.label, multi: f.multi, options: f.options })), q, readRecent()),
    onPick: (item) => { pushRecent(item.field, item.id); setFilter((cur) => mergeValue(cur, item)); },
  }), [fields]); // eslint-disable-line react-hooks/exhaustive-deps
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
      <FilterBuilder fields={fields} top={aiTop} quick={quick} value={filter} onChange={setFilter} addLabel="Filter" open={filterOpen} onOpenChange={onFilterOpen} />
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
