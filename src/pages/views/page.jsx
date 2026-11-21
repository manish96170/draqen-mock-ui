import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { sel } from '../../store/selectors.js';
import { useVD } from '../../store/viewsDashboards.js';
import { useHotkeys } from '../../store/useHotkeys.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useT } from '../../i18n/index.jsx';

const TONE = { personal: 'neutral', team: 'accent', workspace: 'success' };

export default function ViewsPage() {
  const t = useT();
  const nav = useNavigate();
  const { can } = useCapabilities();
  const { views, saveView } = useVD();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector(sel.members.selectAll);
  const [tab, setTab] = useState('favorites');
  const [q, setQ] = useState('');
  const me = persona.memberId;
  const mine = (v) => persona.id === 'admin' || v.scope !== 'personal' || v.ownerId === me;
  const rows = useMemo(() => views.filter((v) => !v.temp && mine(v) && (tab === 'favorites' ? v.favorite : tab === 'recent' ? true : v.scope === tab) && v.name.toLowerCase().includes(q.toLowerCase())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [views, tab, q, persona.id]);
  const create = () => {
    const id = `v-${Date.now()}`;
    saveView({ id, name: 'Untitled view', entity: 'issues', scope: 'personal', ownerId: me, favorite: false, subscribed: false, pinned: 'none', filter: [], query: '', grants: [], link: null,
      display: { layout: 'list', groupBy: 'status', subGroupBy: 'none', sort: 'updatedAt', density: 'compact', showSub: true, columns: ['key', 'title', 'status'] }, versions: [{ id: `${id}-v1`, n: 1, by: personaById(persona.id).label, at: new Date().toISOString(), summary: 'Created' }] });
    nav(`/view/${id}`);
  };
  useHotkeys({ 'alt+v': () => can('issue.create') && create() });
  const count = (f) => views.filter((v) => !v.temp && mine(v) && f(v)).length;
  const cols = [
    { id: 'fav', header: '', width: 40, render: (v) => <IconButton icon="star" size="sm" label={v.favorite ? `Unfavorite ${v.name}` : `Favorite ${v.name}`} active={v.favorite} onClick={() => saveView({ id: v.id, favorite: !v.favorite })} /> },
    { id: 'name', header: 'Name', width: 280, sortable: true, render: (v) => <strong>{v.name}</strong>, sortValue: (v) => v.name },
    { id: 'scope', header: 'Scope', width: 110, render: (v) => <Chip tone={TONE[v.scope]}>{v.scope}</Chip> },
    { id: 'owner', header: 'Owner', width: 160, render: (v) => members.find((m) => m.id === v.ownerId)?.name },
    { id: 'shared', header: 'Shared with', width: 130, render: (v) => (v.grants.length ? `${v.grants.length} grant${v.grants.length > 1 ? 's' : ''}` : 'Only owner') },
    { id: 'sub', header: '', width: 140, render: (v) => <>{v.subscribed && <Chip icon="bell">Subscribed</Chip>}{v.pinned !== 'none' && <Chip icon="pin">Pinned</Chip>}</> },
  ];
  if (!can('issue.view')) return <EmptyState icon="lock" title="Views are not available for your role" />;
  return (
    <ListPage title={t('nav.views')} subtitle={<span className="dq-tabular">{rows.length}</span>}
      actions={<PermissionGate perm="issue.create"><Button variant="primary" icon="plus" kbd="Alt+V" onClick={create}>New view</Button></PermissionGate>}
      toolbar={<><Tabs label="View scope" value={tab} onChange={setTab} tabs={[{ id: 'favorites', label: t('nav.favorites'), count: count((v) => v.favorite) }, { id: 'personal', label: t('nav.personal'), count: count((v) => v.scope === 'personal') },
        { id: 'team', label: t('nav.teams'), count: count((v) => v.scope === 'team') }, { id: 'workspace', label: t('nav.workspace'), count: count((v) => v.scope === 'workspace') }, { id: 'recent', label: 'All' }]} />
        <span style={{ flex: 1 }} /><Input aria-label={t('common.search')} placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 200 }} /></>}>
      <DataTable label="Saved views" columns={cols} rows={rows} onRowOpen={(v) => nav(`/view/${v.id}`)}
        empty={<EmptyState icon="filter" title="No views here" description="Create a view from any filter with Alt+V." action={<Button onClick={create}>New view</Button>} />} />
    </ListPage>
  );
}
