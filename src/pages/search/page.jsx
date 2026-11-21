import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { SearchBar } from '../../ui-kit/SearchBar/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { sel } from '../../store/selectors.js';
import { useRefs } from '../../store/useRefs.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { ENTITIES, SORTS, PRIO, CAP } from './model.js';
import { useSearch } from './useSearch.js';
import { ResultList, ResultSections } from './Results.jsx';

const OPERATORS = ['"exact phrase"', '-exclude', 'title:', 'assignee:', 'dq123'];

export default function SearchPage({ query }) {
  const t = useT();
  const nav = useNavigate();
  const refs = useRefs();
  const statuses = useSelector(sel.statuses.selectEntities);
  const [raw, setRaw] = useState(query.q || '');
  const [chips, setChips] = useState([]);
  const [sort, setSort] = useState('relevance');
  const [deep, setDeep] = useState(false);
  const [tab, setTab] = useState('all');
  const input = useRef(null);
  useEffect(() => { setRaw(query.q || ''); }, [query.q]);
  const s = useSearch(raw, { chips, sort, deep });
  const fields = useMemo(() => [
    ...[...new Set(refs.allStatuses.map((x) => x.name))].map((n) => ({ id: `status:${n}`, field: 'status', value: n, label: `status: ${n}` })),
    ...refs.allMembers.map((m) => ({ id: `assignee:${m.id}`, field: 'assignee', value: m.id, label: `assignee: ${m.name}` })),
    ...refs.labels.map((l) => ({ id: `label:${l.id}`, field: 'label', value: l.id, label: `label: ${l.name}` })),
    ...refs.teams.map((x) => ({ id: `team:${x.id}`, field: 'team', value: x.id, label: `team: ${x.name}` })),
    ...PRIO.map((p) => ({ id: `priority:${p}`, field: 'priority', value: p, label: `priority: ${p}` })),
  ], [refs]);
  const tabs = [{ id: 'all', label: 'All' }, ...ENTITIES.map((e) => ({ id: e.id, label: e.label, count: s.results[e.id].length }))];
  const ctx = { statuses };
  const terms = s.q.hl;
  const submit = () => { s.remember(raw); nav(`/search?q=${encodeURIComponent(raw)}`, { replace: true }); };
  const bar = (
    <div style={{ display: 'grid', gap: 8 }}>
      <SearchBar inputRef={input} value={raw} onChange={setRaw} onSubmit={submit} fields={fields} chips={chips.map((c) => ({ id: c.id, label: `@${c.label}` }))}
        onAddChip={(f) => setChips((c) => (c.some((x) => x.id === f.id) ? c : [...c, f]))} onRemoveChip={(id) => setChips((c) => c.filter((x) => x.id !== id))} placeholder={`${t('common.search')} type @ to filter`} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Tabs label="Result types" tabs={tabs} value={tab} onChange={setTab} />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Switch checked={deep} onChange={setDeep} label="Deep search" />
          <Select aria-label="Sort" value={sort} onChange={setSort} options={SORTS.map((x) => ({ id: x.id, label: `Sort: ${x.label}` }))} />
        </div>
      </div>
    </div>
  );
  const open = (to) => nav(to);
  return (
    <ListPage title="Search" subtitle={s.active ? `${s.total}${s.capped ? '+' : ''} ${t.term('issue', true).toLowerCase()}` : undefined} toolbar={bar}
      banner={s.capped && <Banner tone="warning" title={`Showing the first ${CAP} results`}>Refine your search to narrow it down.</Banner>}>
      {!s.active ? (
        <div style={{ display: 'grid', gap: 12, padding: 16 }}>
          <b>Recent searches</b>
          {s.recents.length ? s.recents.map((r) => <MiniRow key={r} leading="🕘" title={r} onClick={() => nav(`/search?q=${encodeURIComponent(r)}`)} />) : <span>No recent searches yet.</span>}
          <b>Operators</b><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{OPERATORS.map((o) => <Chip key={o}>{o}</Chip>)}</div>
        </div>
      ) : tab === 'all' ? (
        ENTITIES.every((e) => !s.results[e.id].length) ? <EmptyState icon="search" title="No results" description="Try fewer words, remove a filter or turn on deep search." /> : <ResultSections results={s.results} terms={terms} ctx={ctx} onOpen={open} onMore={setTab} />
      ) : s.results[tab].length ? <ResultList entity={tab} items={s.results[tab]} terms={terms} ctx={ctx} onOpen={open} height={560} /> : <EmptyState icon="search" title="No results" />}
    </ListPage>
  );
}
