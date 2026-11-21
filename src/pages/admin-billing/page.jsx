import { useState } from 'react';
import { useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';

export const settings = { group: 'Workspace', label: 'Plan and billing', order: 90, feature: null, perm: 'billing.view' };
const EXPLAIN = [['Free', 'Up to 250 issues (archived count) and 10 members. At the limit you can read and edit but not create more.'], ['Pro', 'Adds cycles, roadmap, dashboards, webhooks. Extra seats bill monthly.'],
  ['Plus', 'Adds customers, SLA, automation, import. Locked features stay visible with the plan that unlocks them.'], ['Enterprise', 'Adds SSO, audit, retention, blueprints, instance console.']];

export default function AdminBillingPage() {
  const t = useT();
  const { push } = useToast();
  const plan = useSelector((s) => s.settings.plan);
  const b = SEEDS.adminData.billing;
  const [code, setCode] = useState('');
  const redeem = () => push(b.vouchers[code.toUpperCase()] ? { title: `Voucher applied: ${b.vouchers[code.toUpperCase()]}`, kind: 'success' } : { title: 'Voucher not recognised', kind: 'error' });
  return (
    <SettingsPage title="Plan and billing" description={`Current plan, seats and usage for this ${t.term('workspace')}.`}
      sections={[
        { id: 'plan', title: 'Plan', content: <Stack dir="col" gap="3" align="start"><Chip tone="accent">{plan}</Chip><p>{b.seatsPolicy}</p><Button variant="primary">Change plan</Button></Stack> },
        { id: 'usage', title: 'Usage meters', content: <Stack dir="col" gap="4" align="stretch">{b.meters.map(([l, u, m, unit]) => <UsageMeter key={l} label={l} used={u} limit={m} unit={unit} />)}</Stack> },
        { id: 'free', title: 'Free-plan limits', description: `Archived ${t.term('issue', true)} count toward the 250 limit.`, content: (
          <Stack dir="col" gap="4" align="stretch">
            {plan === 'Free' ? <Banner tone="warning" title="Upgrade to keep creating">At the limit creation is blocked until you delete items or upgrade.</Banner> : <Banner tone="info">These limits only apply on Free. You are on {plan}.</Banner>}
            {b.freeLimits.map(([l, u, m]) => <UsageMeter key={l} label={l} used={u} limit={m} hint={l.startsWith('Issues') ? 'Archiving does not free capacity; deleting does.' : undefined} />)}
          </Stack>) },
        { id: 'lock', title: 'Upgrade and lock explanations', content: <SimpleTable label="Plans" rows={EXPLAIN.map(([id, text]) => ({ id, text }))} columns={[{ id: 'id', header: 'Plan' }, { id: 'text', header: 'What it means' }]} /> },
        { id: 'voucher', title: 'Redeem voucher', content: <Stack><Input aria-label="Voucher code" placeholder="e.g. SPRING26" value={code} onChange={(e) => setCode(e.target.value)} /><Button onClick={redeem} disabled={!code}>Redeem</Button></Stack> },
        { id: 'invoices', title: 'Invoices (mock)', content: <SimpleTable label="Invoices" rows={b.invoices} columns={[{ id: 'id', header: 'Invoice' }, { id: 'date', header: 'Date' }, { id: 'amount', header: 'Amount', align: 'end' }, { id: 'status', header: 'Status', render: (r) => <Chip tone={stateTone(r.status)}>{r.status}</Chip> }]} /> },
      ]} />
  );
}
