import { useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useVD } from '../../store/viewsDashboards.js';
import { SEEDS } from '../../data/seeds/index.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useT } from '../../i18n/index.jsx';

const { ROLE_TEMPLATES } = SEEDS.viewsDashboards;

export default function DashboardsPage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const { can } = useCapabilities();
  const { dashboards, saveDashboard } = useVD();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const [tab, setTab] = useState('all');
  const rows = dashboards.filter((d) => (tab === 'all' ? true : tab === 'builtin' ? d.builtIn : tab === 'custom' ? !d.builtIn : d.favorite));
  const home = (d) => { dashboards.filter((x) => x.home && x.id !== d.id).forEach((x) => saveDashboard({ id: x.id, home: false })); saveDashboard({ id: d.id, home: true }); toast.push({ title: `${d.name} is now your home` }); };
  const fromTemplate = (r) => {
    const src = dashboards.find((d) => d.role === r.id && d.builtIn) || dashboards[0];
    const id = `d-${Date.now()}`;
    saveDashboard({ ...structuredClone(src), id, name: `${r.label} dashboard`, builtIn: false, home: false, favorite: false, role: null, ownerId: persona.memberId, grants: [], link: null });
    nav(`/dashboard/${id}`);
  };
  const cols = [
    { id: 'fav', header: '', width: 40, render: (d) => <IconButton icon="star" size="sm" label={`${d.favorite ? 'Unfavorite' : 'Favorite'} ${d.name}`} active={d.favorite} onClick={() => saveDashboard({ id: d.id, favorite: !d.favorite })} /> },
    { id: 'name', header: 'Name', width: 260, render: (d) => <strong>{d.name}</strong> },
    { id: 'kind', header: 'Type', width: 120, render: (d) => <Chip tone={d.builtIn ? 'neutral' : 'accent'}>{d.builtIn ? 'Built-in' : 'Custom'}</Chip> },
    { id: 'w', header: 'Widgets', width: 90, render: (d) => d.widgets.length },
    { id: 'home', header: 'Home', width: 150, render: (d) => (d.home ? <Chip tone="success" icon="home">Home</Chip> : <Button size="sm" onClick={() => home(d)}>Set as home</Button>) },
    { id: 'sh', header: 'Shared', width: 110, render: (d) => (d.grants.length ? `${d.grants.length} grants` : d.builtIn ? 'Everyone' : 'Only me') },
  ];
  if (!can('dashboards.view')) return <EmptyState icon="lock" title="Dashboards are not available for your role" />;
  return (
    <EntitlementLock feature="dashboards" plan="Pro">
      <ListPage title={t('nav.dashboards')} subtitle={<span className="dq-tabular">{rows.length}</span>}
        actions={<PermissionGate perm="issue.create"><Menu label="Create from role template" trigger={<Button variant="primary" icon="plus">New dashboard</Button>}
          items={ROLE_TEMPLATES.map((r) => ({ id: r.id, label: `From ${r.label} template`, icon: 'chart', onSelect: () => fromTemplate(r) }))} /></PermissionGate>}
        toolbar={<Tabs label="Dashboard filter" value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All' }, { id: 'favorites', label: t('nav.favorites') }, { id: 'builtin', label: 'Built-in' }, { id: 'custom', label: 'Custom' }]} />}>
        <DataTable label="Dashboards" columns={cols} rows={rows} onRowOpen={(d) => nav(`/dashboard/${d.id}`)} empty={<EmptyState icon="chart" title="No dashboards" />} />
      </ListPage>
    </EntitlementLock>
  );
}
