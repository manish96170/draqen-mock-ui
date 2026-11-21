import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Integrations', label: 'API keys', order: 30, perm: 'admin.settings' };
const SCOPES = ['read', 'write', 'admin'].map((s) => ({ id: s, label: s }));

export default function AdminApiKeysPage() {
  const toast = useToast();
  const [keys, setKeys] = usePersistentState('admin-api-keys.keys', SEEDS.integrations.apiKeys);
  const [ip, setIp] = useState(true);
  const [warn, setWarn] = useState(false);
  const [dlg, setDlg] = useState(null);
  const [name, setName] = useState('');
  const [scope, setScope] = useState('read');
  const create = () => { setKeys((l) => [...l, { id: `k-${l.length + 1}`, name, owner: 'App: new', kind: 'Workspace', scope, teams: 'All', expires: '2027-11-18', lastUsed: 'Never' }]); setDlg({ secret: 'dq_live_9f2c1e7a0b' }); };
  const soon = (k) => k.expires < '2026-12-01';
  return (
    <ListPage title="API keys" subtitle="Personal and workspace keys" actions={<Button variant="primary" icon="plus" onClick={() => setDlg({})}>New key</Button>}
      banner={<Banner tone="info" title="Shown once.">Keys cannot be viewed again after creation. Rotate or revoke at any time. Expiry is required by policy.</Banner>}>
      <Stack dir="col" gap="4" align="stretch">
        <Switch label="Apply the IP allow-list to API keys and OAuth tokens" checked={ip} onChange={(v) => (v ? setIp(true) : setWarn(true))} />
        <Stack dir="col" height="260px" align="stretch">
          <DataTable label="API keys" rows={keys} rowHeight={40} columns={[
            { id: 'name', header: 'Name', width: 170 }, { id: 'owner', header: 'Owner', width: 120 }, { id: 'kind', header: 'Type', width: 90 },
            { id: 'scope', header: 'Scope', width: 80, render: (r) => <Chip>{r.scope}</Chip> }, { id: 'teams', header: 'Teams', width: 90 },
            { id: 'expires', header: 'Expires', width: 130, render: (r) => <Stack gap="2">{r.expires}{soon(r) && <Chip tone="warning" icon="clock">Soon</Chip>}</Stack> },
            { id: 'lastUsed', header: 'Last used', width: 150 },
            { id: 'act', header: '', width: 190, render: (r) => <Stack gap="2"><Button size="sm" onClick={() => setDlg({ secret: 'dq_live_rot_4d8a' })}>Rotate</Button><Button size="sm" variant="danger" onClick={() => { setKeys((l) => l.filter((k) => k.id !== r.id)); toast.push({ title: 'Key revoked' }); }}>Revoke</Button></Stack> }]} />
        </Stack>
      </Stack>
      <Dialog open={!!dlg} onClose={() => setDlg(null)} title={dlg?.secret ? 'Copy your key now' : 'New API key'} footer={dlg?.secret ? <Button variant="primary" onClick={() => setDlg(null)}>Done</Button> : <Button variant="primary" disabled={!name} onClick={create}>Create</Button>}>
        {dlg?.secret ? <CodeBlock label="Secret (shown once)" code={dlg.secret} onCopy={() => toast.push({ title: 'Copied' })} /> : (
          <Stack dir="col" gap="4" align="stretch"><FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField><FormField label="Scope"><Select options={SCOPES} value={scope} onChange={setScope} /></FormField></Stack>)}
      </Dialog>
      <Dialog open={warn} onClose={() => setWarn(false)} title="Turn off the IP allow-list for tokens?" footer={<><Button onClick={() => setWarn(false)}>Keep on</Button><Button variant="danger" onClick={() => { setIp(false); setWarn(false); toast.push({ title: 'Allow-list no longer applies to tokens (audited)', kind: 'warning' }); }}>Turn off</Button></>}>
        Keys and OAuth tokens will work from any IP address. This change is recorded in the audit log.
      </Dialog>
    </ListPage>
  );
}
