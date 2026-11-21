import { SearchResultRow } from '../../ui-kit/SearchResultRow/index.jsx';
import { VirtualList } from '../../ui-kit/VirtualList/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { ago } from '../../store/timeAgo.js';
import { ENTITIES } from './model.js';

/** Maps any result entity to the SearchResultRow props. */
export function rowProps(entity, x, { statuses }) {
  if (entity === 'issues') { const st = statuses[x.i.statusId]; return { id: x.i.key, icon: <StatusIcon category={st?.category} color={st?.color} />, title: x.i.title, snippet: x.m.snip, meta: <><b className="dq-tabular">{x.i.key}</b><span>{ago(x.i.updatedAt)}</span></>, to: `/issue/${x.i.key}` }; }
  if (entity === 'projects') return { id: x.id, icon: 'folder', title: x.name, meta: 'Project', to: '/projects' };
  if (entity === 'docs') return { id: x.id, icon: 'book', title: x.title, meta: `Updated ${ago(x.updatedAt)}`, to: '/docs' };
  if (entity === 'customers') return { id: x.id, icon: 'building', title: x.name, meta: <Chip>{x.tier}</Chip>, to: '/customers' };
  if (entity === 'members') return { id: x.id, icon: 'user', title: x.name, snippet: x.email, meta: x.role, to: '/settings/members' };
  return { id: x.id, icon: 'filter', title: x.name, meta: 'View', to: '/views' };
}

export function ResultList({ entity, items, terms, ctx, onOpen, height = 420 }) {
  return (
    <div style={{ height }}>
      <VirtualList role="list" label={entity} count={items.length} rowHeight={52} renderRow={(i, a) => { const p = rowProps(entity, items[i], ctx); return <SearchResultRow {...p} terms={terms} active={a} onOpen={() => onOpen(p.to)} />; }} />
    </div>
  );
}

/** "All" tab: top 5 per entity with a link to the full list. */
export function ResultSections({ results, terms, ctx, onOpen, onMore }) {
  return ENTITIES.filter((e) => results[e.id].length).map((e) => (
    <SectionCard key={e.id} title={`${e.label} (${results[e.id].length})`} actions={results[e.id].length > 5 && <Button size="sm" variant="ghost" onClick={() => onMore(e.id)}>Show all</Button>}>
      {results[e.id].slice(0, 5).map((x) => { const p = rowProps(e.id, x, ctx); return <div key={p.id} style={{ height: 52 }}><SearchResultRow {...p} terms={terms} onOpen={() => onOpen(p.to)} /></div>; })}
    </SectionCard>
  ));
}
