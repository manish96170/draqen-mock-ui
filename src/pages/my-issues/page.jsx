import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { VirtualList } from '../../ui-kit/VirtualList/index.jsx';
import { GroupHeaderRow } from '../../ui-kit/IssueRow/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { TABS, GROUPS, forTab, groupRows } from './model.js';
import { MyIssueRow } from './MyIssueRow.jsx';

const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));

export default function MyIssuesPage() {
  const t = useT();
  const nav = useNavigate();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const data = { issues: useSelector(sel.issues.selectAll), comments: useSelector(sel.comments.selectAll), notifications: useSelector(sel.notifications.selectAll) };
  const lk = { statuses: byId(useSelector(sel.statuses.selectAll)), teams: byId(useSelector(sel.teams.selectAll)), projects: byId(useSelector(sel.projects.selectAll)), labels: byId(useSelector(sel.labels.selectAll)), members: byId(useSelector(sel.members.selectAll)) };
  const emap = useSelector((s) => s.issues.entities);
  const [tab, setTab] = useState('assigned');
  const [by, setBy] = useState('status');
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [active, setActive] = useState(0);
  const lists = useMemo(() => Object.fromEntries(TABS.map((x) => [x.id, forTab(x.id, { ...data, me: persona.memberId })])), [data.issues, data.comments, data.notifications, persona.memberId]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(() => groupRows(lists[tab], by, { collapsed, ...lk }), [lists, tab, by, collapsed]); // eslint-disable-line react-hooks/exhaustive-deps
  const row = rows[active];
  const toggle = (k) => setCollapsed((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  useKeyScope('list');
  useAction('list.next', () => setActive((a) => Math.min(rows.length - 1, a + 1)));
  useAction('list.prev', () => setActive((a) => Math.max(0, a - 1)));
  useAction('list.open', () => (row?.k === 'g' ? toggle(row.key) : row && nav(`/issue/${emap[row.id].key}`)));
  if (persona.kind !== 'staff') return <EmptyState icon="inbox" title={t('nav.my_tickets')} description="Your tickets live in the portal." />;
  const toolbar = (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
      <Tabs label="My issues" tabs={TABS.map((x) => ({ ...x, count: lists[x.id].length }))} value={tab} onChange={(v) => { setTab(v); setActive(0); }} />
      <Select aria-label="Group by" value={by} onChange={setBy} options={GROUPS.map((g) => ({ id: g.id, label: `${t('list.group_by')}: ${g.label}` }))} />
    </div>
  );
  return (
    <ListPage title={t('nav.my_issues')} subtitle={`${lists[tab].length}`} toolbar={toolbar}>
      {!rows.length ? <EmptyState icon="inbox" title={t('list.empty.title')} description={t('list.empty.desc')} /> : (
        <VirtualList role="list" label={TABS.find((x) => x.id === tab).label} count={rows.length} rowHeight={36} activeIndex={active} onActiveChange={setActive}
          renderRow={(i, a) => { const r = rows[i]; if (r.k === 'g') return <GroupHeaderRow title={r.title} count={r.count} collapsed={collapsed.has(r.key)} onToggle={() => toggle(r.key)} />;
            const is = emap[r.id]; return <MyIssueRow issue={is} status={lk.statuses[is.statusId]} who={lk.members[is.assigneeId]} labels={lk.labels} active={a} onOpen={() => nav(`/issue/${is.key}`)} />; }} />
      )}
    </ListPage>
  );
}
