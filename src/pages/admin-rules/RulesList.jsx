import { useMemo, useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const RESULT = { ran: ['success', 'check', 'Ran'], skipped: ['neutral', 'minus', 'Skipped'], failed: ['danger', 'warning', 'Failed'] };
const ALL = { id: '', label: 'All' };
const opts = (rows, k) => [ALL, ...[...new Set(rows.map((r) => r[k]))].map((v) => ({ id: v, label: v }))];

export function RulesList({ rules, onToggle, onOpen, delegate, onDelegate }) {
  const [f, setF] = useState({ q: '', scope: '', owner: '', result: '' });
  const rows = useMemo(() => rules.filter((r) => r.name.toLowerCase().includes(f.q.toLowerCase()) && (!f.scope || r.scope === f.scope) && (!f.owner || r.owner === f.owner) && (!f.result || r.result === f.result)), [rules, f]);
  const broken = rules.filter((r) => r.failures >= SEEDS.automation.usage.autoDisableAfter);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Stack dir="col" gap="4" align="stretch">
      {broken.map((r) => <Banner key={r.id} tone="danger" title={`${r.name} was auto-disabled.`}>It failed {r.failures} times in a row. The owner {r.owner} was notified.</Banner>)}
      <Stack gap="3" wrap>
        <Input aria-label="Search rules" placeholder="Search rules" value={f.q} onChange={(e) => set('q')(e.target.value)} />
        <Select aria-label="Scope" options={opts(rules, 'scope')} value={f.scope} onChange={set('scope')} />
        <Select aria-label="Owner" options={opts(rules, 'owner')} value={f.owner} onChange={set('owner')} />
        <Select aria-label="Last run result" options={[ALL, ...Object.keys(RESULT).map((k) => ({ id: k, label: RESULT[k][2] }))]} value={f.result} onChange={set('result')} />
        <PermissionGate perm="admin.settings"><Switch label="Let team leads manage rules scoped to their team" checked={delegate} onChange={onDelegate} /></PermissionGate>
      </Stack>
      <Stack dir="col" height="min(420px, 55vh)" align="stretch">
        <DataTable label="Rules" rows={rows} rowHeight={40} onRowOpen={onOpen} columns={[
          { id: 'name', header: 'Rule', width: 280, render: (r) => <Stack gap="2"><span>{r.name}</span>{r.state === 'draft' && <Chip tone="warning">Draft</Chip>}{r.failures > 0 && <Chip tone="danger" icon="warning">{r.failures} fails</Chip>}</Stack> },
          { id: 'scope', header: 'Scope', width: 170 }, { id: 'owner', header: 'Owner', width: 130 },
          { id: 'lastRun', header: 'Last run', width: 160 },
          { id: 'result', header: 'Result', width: 110, render: (r) => { const [tone, icon, text] = RESULT[r.result]; return <Chip tone={tone} icon={icon}>{text}</Chip>; } },
          { id: 'enabled', header: 'Enabled', width: 90, render: (r) => <Switch checked={r.enabled} onChange={(v) => onToggle(r.id, v)} aria-label={r.name} /> },
        ]} />
      </Stack>
    </Stack>
  );
}
