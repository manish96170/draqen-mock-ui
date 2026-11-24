import { useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { HealthChip } from '../../ui-kit/HealthChip/index.jsx';
import { UpdateFeed } from '../../ui-kit/UpdateFeed/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { sel } from '../../store/selectors.js';
import { usePlanning, rollup } from '../../store/planning.js';
import { useStructure, getProjectStatuses } from '../../store/structure.js';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useNavigate } from '../../router/index.jsx';
import { InitiativeSettings } from './InitiativeSettings.jsx';
import { InitiativesOff, STATUS_LABEL } from '../../store/initiativesShared.jsx';

export default function InitiativeDetailPage({ params }) {
  const nav = useNavigate();
  const { can } = useCapabilities();
  const { s, patch } = useStructure();
  const plan = usePlanning();
  const members = useSelector(sel.members.selectAll);
  const [tab, setTab] = useState('overview');
  const [add, setAdd] = useState('');
  const ini = s.initiatives.find((i) => i.slug === params.slug);
  if (!s.settings.initiativesEnabled) return <InitiativesOff />;
  if (!ini) return <EmptyState icon="warning" title="Initiative not found" description="It may have been deleted or archived." action={<Button onClick={() => nav('/initiatives')}>All initiatives</Button>} />;
  const edit = can('planning.edit');
  const save = (p) => patch({ initiatives: s.initiatives.map((i) => (i.id === ini.id ? { ...i, ...p } : i)) });
  const owner = members.find((m) => m.id === ini.ownerId);
  const projects = plan.projects.filter((p) => ini.projectIds.includes(p.id));
  const free = plan.projects.filter((p) => !ini.projectIds.includes(p.id));
  const holder = (pid) => s.initiatives.find((i) => i.id !== ini.id && i.projectIds.includes(pid));
  const addProject = () => {
    if (!add) return;
    patch({ initiatives: s.initiatives.map((i) => (i.id === ini.id ? { ...i, projectIds: [...i.projectIds, add] } : { ...i, projectIds: i.projectIds.filter((x) => x !== add) })) });
    setAdd('');
  };
  const stName = (id) => getProjectStatuses(true).find((x) => x.id === id)?.name || id;
  const tabs = [{ id: 'overview', label: 'Overview' }, { id: 'projects', label: 'Projects', count: projects.length }, { id: 'updates', label: 'Updates', count: ini.updates.length }, ...(edit ? [{ id: 'settings', label: 'Settings' }] : [])];
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: 'Initiatives', href: '#/initiatives' }, { label: ini.name }]} />} title={ini.name}
      meta={<><Chip>{STATUS_LABEL[ini.status]}</Chip><HealthChip value={ini.updates[0]?.health} /><span>Owner {owner?.name || '—'}</span><span>Target {ini.targetDate || 'not set'}</span></>}
      tabs={<Tabs label="Initiative sections" value={tab} onChange={setTab} tabs={tabs} />}>
      <TabPanel id="overview" value={tab}>
        <Stack dir="col" align="stretch" gap="5">
          <SectionCard title="Summary"><p>{ini.summary || 'No summary yet.'}</p></SectionCard>
          <SectionCard title="Properties">
            <PropertyRow label="Owner" readOnly={!edit}>{edit ? <Select aria-label="Owner" value={ini.ownerId} onChange={(v) => save({ ownerId: v })} options={members.filter((m) => m.type === 'staff').map((m) => ({ id: m.id, label: m.name }))} /> : owner?.name}</PropertyRow>
            <PropertyRow label="Target date" readOnly={!edit}><DatePicker value={ini.targetDate} onChange={(v) => edit && save({ targetDate: v || '' })} /></PropertyRow>
            <PropertyRow label="Status" readOnly={!edit}><Select aria-label="Status" disabled={!edit} value={ini.status} onChange={(v) => save({ status: v })} options={Object.entries(STATUS_LABEL).map(([id, label]) => ({ id, label }))} /></PropertyRow>
            <PropertyRow label="Health" readOnly><HealthChip value={ini.updates[0]?.health} /></PropertyRow>
          </SectionCard>
          <SectionCard title="Latest update">{ini.updates[0] ? <p>{ini.updates[0].body}</p> : <p>No updates yet. Health is set by the latest update.</p>}</SectionCard>
        </Stack>
      </TabPanel>
      <TabPanel id="projects" value={tab}>
        <Stack dir="col" align="stretch" gap="4">
          <Banner tone="info">Projects are shown side by side with their own status, health and progress. There is no combined percentage, and a project belongs to one initiative.</Banner>
          {edit && (
            <Stack gap="3">
              <Select aria-label="Project to add" value={add} onChange={setAdd} options={[{ id: '', label: 'Add a project…' }, ...free.map((p) => ({ id: p.id, label: `${p.name}${holder(p.id) ? ` (moves from ${holder(p.id).name})` : ''}` }))]} />
              <Button disabled={!add} onClick={addProject}>Add project</Button>
            </Stack>
          )}
          {!projects.length ? <EmptyState icon="folder" title="No projects in this initiative" /> : (
            <DataTable autoHeight label="Projects in this initiative" rows={projects} rowHeight={44} onRowOpen={(p) => nav(`/project/${p.id}`)} columns={[
              { id: 'name', header: 'Project', width: 260, render: (p) => <Button variant="ghost" onClick={() => nav(`/project/${p.id}`)}>{p.name}</Button> },
              { id: 'status', header: 'Status', width: 120, render: (p) => <Chip>{stName(p.status)}</Chip> },
              { id: 'health', header: 'Health', width: 120, render: (p) => <HealthChip value={p.health} /> },
              { id: 'progress', header: 'Progress', width: 160, render: (p) => <ProgressBar value={rollup(plan.issues.filter((i) => i.projectId === p.id)).pct} label={`${p.name} progress`} /> },
              { id: 'targetDate', header: 'Target', width: 110 },
              { id: 'rm', header: '', width: 100, render: (p) => (edit ? <Button size="sm" onClick={() => save({ projectIds: ini.projectIds.filter((x) => x !== p.id) })}>Remove</Button> : null) },
            ]} />
          )}
        </Stack>
      </TabPanel>
      <TabPanel id="updates" value={tab}>
        <UpdateFeed updates={ini.updates} people={members} onPost={edit ? (u) => save({ updates: [{ id: `iu-${Date.now()}`, authorId: 'm-5', at: new Date().toISOString(), ...u }, ...ini.updates] }) : undefined} />
      </TabPanel>
      <TabPanel id="settings" value={tab}><InitiativeSettings ini={ini} save={save} remove={() => { patch({ initiatives: s.initiatives.filter((i) => i.id !== ini.id) }); nav('/initiatives'); }} archive={() => { save({ status: 'canceled' }); nav('/initiatives'); }} /></TabPanel>
    </DetailPage>
  );
}
