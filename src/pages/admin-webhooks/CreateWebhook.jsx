import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useT } from '../../i18n/index.jsx';

const RES = ['Issue', 'Comment', 'Project', 'Cycle', 'IssueSLA', 'Customer'];
export function CreateWebhook({ open, onClose, onCreate }) {
  const t = useT();
  const [url, setUrl] = useState('');
  const [res, setRes] = useState(['Issue']);
  const [team, setTeam] = useState('All teams');
  const [internal, setInternal] = useState(false);
  const [restricted, setRestricted] = useState(false);
  const toggle = (r) => setRes((l) => (l.includes(r) ? l.filter((x) => x !== r) : [...l, r]));
  return (
    <Dialog open={open} onClose={onClose} title="New webhook" size="md"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!url.startsWith('https://') || !res.length} onClick={() => onCreate({ url, resources: res, team, internal, restricted })}>Create</Button></>}>
      <Stack dir="col" gap="4" align="stretch">
        <FormField label="Endpoint URL" required hint="Must be https. The secret is shown once after creation."><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" /></FormField>
        <FormField label={`${t.term('team')} scope`}><Select options={['All teams', 'Support', 'Platform'].map((x) => ({ id: x, label: x }))} value={team} onChange={setTeam} /></FormField>
        <fieldset><legend>Resource types</legend><Stack gap="3" wrap>{RES.map((r) => <Checkbox key={r} label={r} checked={res.includes(r)} onChange={() => toggle(r)} />)}</Stack></fieldset>
        <PermissionGate perm="admin.settings" mode="disable">
          <Checkbox label="Include internal data (internal comments and fields)" checked={internal} onChange={setInternal} />
          {internal && <Banner tone="warning" title="Internal data leaves Draqen.">Needs permission webhook.internal.enable. This choice is audited.</Banner>}
          <Checkbox label="Include restricted-visibility items" checked={restricted} onChange={setRestricted} />
          {restricted && <Banner tone="warning" title="Restricted items included.">Anyone with access to the receiver can read them.</Banner>}
        </PermissionGate>
      </Stack>
    </Dialog>
  );
}
