import { useState } from 'react';
import { useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';

export const settings = { group: 'Workspace', label: 'Billing', order: 90, feature: null, perm: 'billing.view' };
const EXPLAIN = [['Free', 'Up to 250 issues (archived count) and 10 members. At the limit you can read and edit but not create more.'], ['Pro', 'Adds cycles, roadmap, dashboards, webhooks. Extra seats bill monthly.'],
  ['Plus', 'Adds customers, SLA, automation, import. Locked features stay visible with the plan that unlocks them.'], ['Enterprise', 'Adds SSO, audit, retention, blueprints, instance console.']];

export default function AdminBillingPage() {
  const t = useT();
  const nav = useNavigate();
  const { push } = useToast();
  const plan = useSelector((s) => s.settings.plan);
  const b = SEEDS.adminData.billing;
  const [code, setCode] = useState('');
  const redeem = () => push(b.vouchers[code.toUpperCase()] ? { title: `Voucher applied: ${b.vouchers[code.toUpperCase()]}`, kind: 'success' } : { title: 'Voucher not recognised', kind: 'error' });
  return (
    <SettingsPage title="Billing" description={`Plan, invoices and payment for this ${t.term('workspace')}. Meters and limits are on Usage & limits.`}
      sections={[
        { id: 'plan', title: 'Plan', content: <Stack dir="col" gap="3" align="start"><Chip tone="accent">{plan}</Chip><p>{b.seatsPolicy}</p><Stack gap="3"><Button variant="primary">Change plan</Button><Button onClick={() => nav('/admin/workspace/plan')}>See Usage & limits</Button></Stack></Stack> },
        { id: 'lock', title: 'Upgrade and lock explanations', content: <SimpleTable label="Plans" rows={EXPLAIN.map(([id, text]) => ({ id, text }))} columns={[{ id: 'id', header: 'Plan' }, { id: 'text', header: 'What it means' }]} /> },
        { id: 'voucher', title: 'Redeem voucher', content: <Stack><Input aria-label="Voucher code" placeholder="e.g. SPRING26" value={code} onChange={(e) => setCode(e.target.value)} /><Button onClick={redeem} disabled={!code}>Redeem</Button></Stack> },
        { id: 'payment', title: 'Payment method', content: <Stack dir="col" gap="3" align="start"><span>Visa ending 4242, expires 09/28</span><Button>Update payment method</Button></Stack> },
        { id: 'invoices', title: 'Invoices (mock)', content: <SimpleTable label="Invoices" rows={b.invoices} columns={[{ id: 'id', header: 'Invoice' }, { id: 'date', header: 'Date' }, { id: 'amount', header: 'Amount', align: 'end' }, { id: 'status', header: 'Status', render: (r) => <Chip tone={stateTone(r.status)}>{r.status}</Chip> }]} /> },
      ]} />
  );
}
