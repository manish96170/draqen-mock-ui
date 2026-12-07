import { useMemo, useState } from 'react';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { HealthChip } from '../../ui-kit/HealthChip/index.jsx';
import { UpdateFeed } from '../../ui-kit/UpdateFeed/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { usePlanning, rollup } from '../../store/planning.js';
import { getProjectStatuses } from '../../store/structure.js';

import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useT } from '../../i18n/index.jsx';
import { ProjectSidebar } from './ProjectSidebar.jsx';
import { Overview } from './Overview.jsx';
import { FacetedIssues } from '../../facets/FacetedIssues.jsx';
import { ProjectIssues } from './ProjectIssues.jsx';
import { Dependencies } from './Dependencies.jsx';
import { GraphTab } from './GraphTab.jsx';
import { SettingsTab } from './SettingsTab.jsx';
import { DocsTab } from './DocsTab.jsx';

export default function ProjectDetailPage({ params }) {
  const t = useT();
  const { can } = useCapabilities();
  const plan = usePlanning();
  const [tab, setTab] = useState('overview');
  const [side, setSide] = useState(true);
  const p = plan.projects.find((x) => x.id === params.id);
  const issues = useMemo(() => plan.issues.filter((i) => i.projectId === params.id), [plan.issues, params.id]);
  const people = useMemo(() => Object.fromEntries(plan.members.map((m) => [m.id, m.name])), [plan.members]);
  useKeyScope('issue');
  useAction('issue.toggleDetails', () => setSide((v) => !v));
  if (!plan.ready) return null;
  if (!p) return <EmptyState icon="warning" title="Project not found" description="It may be hidden for your role or deleted." />;
  const edit = can('planning.edit');
  const patch = (x) => plan.act.patch('projects', p.id, x);
  const stats = rollup(issues);
  const tabs = [{ id: 'overview', label: 'Overview' }, { id: 'issues', label: t.term('issue', true), count: issues.length }, { id: 'updates', label: 'Updates', count: p.updates.length },
    { id: 'docs', label: 'Documents' }, { id: 'deps', label: 'Dependencies' }, { id: 'graph', label: 'Graph' }, ...(edit ? [{ id: 'settings', label: 'Settings' }] : [])];
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: t.term('project', true), href: '#/projects' }, { label: p.name }]} />} title={p.name}
      actions={<IconButton icon="panel" label="Toggle details (Mod+I)" active={side} onClick={() => setSide(!side)} />}
      meta={<><Chip>{getProjectStatuses(true).find((s) => s.id === p.status)?.name}</Chip>{!plan.external && <HealthChip value={p.health} />}<span>{p.startDate} → {p.targetDate}</span></>}
      tabs={<Tabs label="Project sections" value={tab} onChange={setTab} tabs={tabs} />} sidebarOpen={side}
      sidebar={<ProjectSidebar p={p} members={plan.members} teams={plan.teams} edit={edit} patch={patch} />}>
      <TabPanel id="overview" value={tab}><Overview p={p} stats={stats} people={people} edit={edit} patch={patch} /></TabPanel>
      <TabPanel id="issues" value={tab}><FacetedIssues issues={issues} insights={{ kind: 'project', id: p.id, name: p.name, viewKey: `project:${p.id}` }}>{(f) => <ProjectIssues issues={f.apply(issues)} />}</FacetedIssues></TabPanel>
      <TabPanel id="updates" value={tab}><UpdateFeed updates={p.updates} people={plan.members} onPost={edit ? (u) => patch({ health: u.health, updates: [{ id: `up-${Date.now()}`, authorId: 'm-5', at: new Date().toISOString(), ...u }, ...p.updates] }) : undefined} /></TabPanel>
      <TabPanel id="docs" value={tab}><DocsTab p={p} /></TabPanel>
      <TabPanel id="deps" value={tab}><Dependencies p={p} projects={plan.projects} deps={plan.deps} edit={edit} act={plan.act} /></TabPanel>
      <TabPanel id="graph" value={tab}><GraphTab p={p} stats={stats} /></TabPanel>
      <TabPanel id="settings" value={tab}><SettingsTab p={p} edit={edit} patch={patch} members={plan.members} /></TabPanel>
    </DetailPage>
  );
}
