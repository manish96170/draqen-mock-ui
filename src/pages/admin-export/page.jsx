import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { ImportExportTabs } from '../../store/ImportExportTabs.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Data', label: 'Export', order: 30, feature: null, perm: 'admin.data' };
const opts = (pairs) => pairs.map(([id, label]) => ({ id, label }));

export default function AdminExportPage() {
  const t = useT();
  const { push } = useToast();
  const d = SEEDS.adminData;
  const [fmt, setFmt] = useState('csv');
  const [compat, setCompat] = useState('linear');
  const [redact, setRedact] = useState(true);
  const [teams, setTeams] = usePersistentState('admin-export.teams', d.exportTeams);
  const setPerm = (id, key, v) => setTeams((r) => r.map((x) => (x.id === id ? { ...x, [key]: v } : x)));
  const run = (title) => push({ title, kind: 'success' });
  return (
    <>
    <ImportExportTabs active="export" />
    <SettingsPage title="Export" description={`Take your ${t.term('issue', true)} and settings out. Every export is audited.`}
      sections={[
        { id: 'full', title: 'Full workspace export', description: 'JSON plus an attachments zip, delivered as an expiring S3 link. Owners and admins only.', content: (
          <Stack gap="4"><PermissionGate perm="admin.settings" mode="disable"><Button variant="primary" icon="download" onClick={() => run('Full export queued; link expires in 7 days')}>Start full export</Button></PermissionGate>
            <Switch checked={redact} onChange={setRedact} label="Redact personal data (emails, names) and internal comments" /></Stack>) },
        { id: 'view', title: 'View export and compatible formats', content: (
          <Stack gap="4" wrap align="end">
            <FormField label="View export format"><Select value={fmt} options={opts(d.exportFormats)} onChange={setFmt} /></FormField>
            <Button onClick={() => run(`Current view exported as ${fmt.toUpperCase()} (respects your permissions)`)}>Export current view</Button>
            <FormField label="Migrate out"><Select value={compat} options={opts(d.exportCompat)} onChange={setCompat} /></FormField>
            <Button onClick={() => run('Compatible CSV export queued')}>Export compatible CSV</Button>
          </Stack>) },
        { id: 'schedules', title: 'Scheduled exports', content: <SimpleTable label="Schedules" rows={d.exportSchedules} columns={[{ id: 'name', header: 'Name' }, { id: 'cadence', header: 'Cadence' }, { id: 'target', header: 'Target' }, { id: 'recipients', header: 'Allow-listed recipients' }]} /> },
        { id: 'perms', title: 'Per-team export permission', description: 'Atoms export.view and export.workspace.', content: (
          <>
            <SimpleTable label="Team export permissions" rows={teams} columns={[{ id: 'name', header: t.term('team') },
              { id: 'view', header: 'export.view', render: (r) => <Checkbox checked={r.view} label={`${r.name} export.view`} onChange={(v) => setPerm(r.id, 'view', v)} /> },
              { id: 'workspace', header: 'export.workspace', render: (r) => <Checkbox checked={r.workspace} label={`${r.name} export.workspace`} onChange={(v) => setPerm(r.id, 'workspace', v)} /> }]} />
            {teams.some((x) => x.workspace) && <Banner tone="warning" title="Workspace export granted">Teams with export.workspace can take all data out. This is audited.</Banner>}
          </>) },
      ]} />
    </>
  );
}
