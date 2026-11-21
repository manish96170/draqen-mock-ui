import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function StepSource({ s, set }) {
  const src = SEEDS.adminData.importSources;
  return <RadioGroup label="Import from" name="src" value={s.source} onChange={(v) => set({ source: v, connected: false })} options={src.map((x) => ({ id: x.id, label: `${x.label} (${x.auth})` }))} />;
}

export function StepConnect({ s, set }) {
  const jiraServer = s.source === 'jira-server';
  const file = s.source === 'csv' || (jiraServer && s.mode === 'file');
  return (
    <Stack dir="col" gap="4" align="stretch">
      {jiraServer && <RadioGroup label="Jira Server / Data Center" name="mode" value={s.mode} onChange={(v) => set({ mode: v, connected: false })} options={[{ id: 'file', label: 'Upload export file' }, { id: 'rest', label: 'Connect via REST' }]} />}
      {file ? <FormField label="Export file"><Input type="file" accept=".csv,.zip,.xml" onChange={() => set({ connected: false })} /></FormField>
        : <><FormField label="Base URL"><Input placeholder="https://example.atlassian.net" /></FormField><FormField label="API token" hint="Read-only scopes recommended"><Input type="password" /></FormField></>}
      <Stack><Button onClick={() => set({ connected: true })}>Test connection</Button></Stack>
      {s.connected && <Banner tone="success" title="Connection OK">Found 3 projects and 3,070 items (read-only).</Banner>}
    </Stack>
  );
}

export function StepScope({ s, set }) {
  const scope = SEEDS.adminData.importScope;
  const toggle = (id, on) => set({ scope: on ? [...s.scope, id] : s.scope.filter((x) => x !== id) });
  return (
    <Stack dir="col" gap="4" align="stretch">
      <SimpleTable label="Scope" rows={scope} columns={[{ id: 'pick', header: 'Include', render: (r) => <Checkbox checked={s.scope.includes(r.id)} label={`Include ${r.label}`} onChange={(v) => toggle(r.id, v)} /> }, { id: 'label', header: 'Project' }, { id: 'count', header: 'Items', align: 'end' }]} />
      <Switch checked={s.openOnly} onChange={(v) => set({ openOnly: v })} label="Open items only" />
      <Switch checked={s.archived} onChange={(v) => set({ archived: v })} label="Include archived (counts toward Free limit)" />
      <Switch checked={s.attachments} onChange={(v) => set({ attachments: v })} label="Download and re-host attachments and inline images" />
    </Stack>
  );
}
