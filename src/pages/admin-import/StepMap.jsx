import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const TARGETS = { status: ['Backlog', 'In progress', 'Done', 'Cancelled'], priority: ['Urgent', 'High', 'Medium', 'Low'], type: ['Bug', 'Feature', 'Task', 'Epic'] };
const TABS = [{ id: 'users', label: 'Users' }, { id: 'status', label: 'Statuses' }, { id: 'priority', label: 'Priorities' }, { id: 'type', label: 'Issue types' }];
const opts = (a) => a.map((x) => ({ id: x, label: x }));

export function StepMap({ s, set }) {
  const d = SEEDS.adminData;
  const people = d.importPeople;
  const placeholders = people.filter((p) => !p.match && !s.userMap[p.id]).length;
  const body = s.tab === 'users'
    ? <SimpleTable label="Users" rows={people} columns={[{ id: 'name', header: 'Source user' }, { id: 'email', header: 'Email', render: (r) => r.email || '(none)' },
      { id: 'to', header: 'Draqen user', render: (r) => <Select aria-label={`Map ${r.name}`} value={s.userMap[r.id] || (r.match ? r.match : 'placeholder')} onChange={(v) => set({ userMap: { ...s.userMap, [r.id]: v } })} options={[{ id: 'placeholder', label: 'Create placeholder user' }, { id: 'm-1', label: 'Ana Ruiz' }, { id: 'm-2', label: 'Ben Okoro' }, { id: 'm-3', label: 'Developer lead' }]} /> },
      { id: 'how', header: '', render: (r) => <Chip tone={r.match ? 'success' : 'warning'}>{r.match ? 'email match' : 'unmapped'}</Chip> }]} />
    : <SimpleTable label={s.tab} rows={d.importMaps[s.tab].map(([a, b]) => ({ id: a, a, b }))} columns={[{ id: 'a', header: 'Source value' },
      { id: 'b', header: 'Draqen value (auto-suggested)', render: (r) => <Select aria-label={`Map ${r.a}`} value={s.maps[`${s.tab}:${r.a}`] || r.b} onChange={(v) => set({ maps: { ...s.maps, [`${s.tab}:${r.a}`]: v } })} options={opts(TARGETS[s.tab])} /> }]} />;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Tabs label="Mapping" tabs={TABS} value={s.tab} onChange={(tab) => set({ tab })} />
      {body}
      <Banner tone="info">{placeholders} placeholder users will be created. They do not use seats until claimed on first login.</Banner>
    </Stack>
  );
}
