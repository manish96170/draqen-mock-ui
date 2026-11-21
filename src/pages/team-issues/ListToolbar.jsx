import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { Tooltip } from '../../ui-kit/Tooltip/index.jsx';
import { PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';
import { useT } from '../../i18n/index.jsx';

const GROUPS = [['none', 'No grouping'], ['status', 'Status'], ['assignee', 'Assignee'], ['priority', 'Priority'], ['project', 'Project'], ['type', 'Type']];
const SORTS = [['updatedAt', 'Updated'], ['createdAt', 'Created'], ['priority', 'Priority'], ['title', 'Title'], ['key', 'Number']];

export function ListToolbar({ state, refs, filterOpen, onFilterOpen }) {
  const t = useT();
  const { prefs, patch, filter, setFilter, search, setSearch } = state;
  const fields = [
    { id: 'status', label: 'Status', options: refs.statuses.map((s) => ({ id: s.id, label: s.name })) },
    { id: 'assignee', label: 'Assignee', options: [{ id: '', label: 'Unassigned' }, ...refs.members.map((m) => ({ id: m.id, label: m.name }))] },
    { id: 'priority', label: 'Priority', options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
    { id: 'label', label: 'Label', options: refs.labels.map((l) => ({ id: l.id, label: l.name })) },
    { id: 'type', label: 'Type', options: refs.types.map((x) => ({ id: x.id, label: x.name })) },
  ];
  const items = (list, cur, key) => list.map(([id, label]) => ({ id: `${key}-${id}`, label: `${cur === id ? '✓ ' : ''}${label}`, onSelect: () => patch(key === 'g' ? { groupBy: id } : { sortField: id }) }));
  return (
    <>
      <FilterBuilder fields={fields} value={filter} onChange={setFilter} addLabel="Filter" open={filterOpen} onOpenChange={onFilterOpen} />
      <span style={{ flex: 1 }} />
      <Input aria-label={t('common.search')} placeholder={t('common.search')} value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 180 }} />
      <Menu label={t('list.display')} trigger={<Button size="sm" icon="sort">{t('list.display')}</Button>}
        items={[...items(GROUPS, prefs.groupBy, 'g'), { separator: true }, ...items(SORTS, prefs.sortField, 's'), { separator: true },
          { id: 'dir', label: `Order: ${prefs.sortDir === 'desc' ? 'descending' : 'ascending'}`, onSelect: () => patch({ sortDir: prefs.sortDir === 'desc' ? 'asc' : 'desc' }) }]} />
      <Tooltip label={prefs.layout === 'list' ? t('list.layout.board') : t('list.layout.list')} shortcut="Mod+B">
        <IconButton icon={prefs.layout === 'list' ? 'board' : 'list'} label={prefs.layout === 'list' ? t('list.layout.board') : t('list.layout.list')} onClick={() => patch({ layout: prefs.layout === 'list' ? 'board' : 'list' })} />
      </Tooltip>
    </>
  );
}
