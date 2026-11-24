import { useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { useNavigate } from '../../router/index.jsx';

export const settings = { group: 'Workspace', label: 'Usage & limits', order: 88, perm: 'billing.view' };

const pct = (u, m) => (m ? (u / m) * 100 : 0);

export default function AdminPlanPage() {
  const t = useT();
  const nav = useNavigate();
  const { push } = useToast();
  const plan = useSelector((s) => s.settings.plan);
  const u = SEEDS.structure.usage;
  const b = SEEDS.adminData.billing;
  const near = u.meters.filter(([, used, max]) => pct(used, max) >= 80);
  const level = (p) => (p >= 100 ? 'at the limit' : p >= 95 ? 'above 95%' : 'above 80%');
  return (
    <SettingsPage title="Usage & limits" description={`Meters, seats and limits of this ${t.term('workspace')}. Billing, invoices and payment are on the Billing page.`} sections={[
      { id: 'plan', title: 'Plan', content: <Stack dir="col" gap="3" align="start"><Stack gap="3"><Chip tone="accent">{plan}</Chip><span>Renews {u.plan.renews}</span></Stack><Button onClick={() => nav('/admin/billing')}>Go to Billing</Button></Stack> },
      { id: 'banners', title: 'Limit warnings', content: near.length ? <Stack dir="col" align="stretch" gap="3">{near.map(([l, used, max]) => <Banner key={l} tone={pct(used, max) >= 95 ? 'danger' : 'warning'} title={`${l}: ${level(pct(used, max))}`}>{used} of {max} used.</Banner>)}</Stack> : <Banner tone="success">Every meter is below 80%.</Banner> },
      { id: 'meters', title: 'Meters', content: <Stack dir="col" gap="4" align="stretch">{u.meters.map(([l, used, max, unit]) => <UsageMeter key={l} label={l} used={used} limit={max} unit={unit} />)}</Stack> },
      { id: 'seats', title: 'Seats', description: 'A person in two workspaces is one seat in each workspace.', content: (
        <SimpleTable label="Seats" rows={u.seatBreakdown.map(([id, n]) => ({ id, n }))} columns={[{ id: 'id', header: 'Kind' }, { id: 'n', header: 'Seats', align: 'end' }]} />) },
      { id: 'free', title: 'Free-plan limits', description: `Archived ${t.term('issue', true)} count toward the 250 limit.`, content: (
        <Stack dir="col" gap="4" align="stretch">
          {plan === 'Free' ? <Banner tone="warning" title="Upgrade to keep creating">At the limit creation is blocked until you delete items or upgrade.</Banner> : <Banner tone="info">These limits only apply on Free. You are on {plan}.</Banner>}
          {b.freeLimits.map(([l, used, max]) => <UsageMeter key={l} label={l} used={used} limit={max} hint={l.startsWith('Issues') ? 'Archiving does not free capacity; deleting does.' : undefined} />)}
        </Stack>) },
      { id: 'addons', title: 'Add-ons', content: <SimpleTable label="Add-ons" rows={u.addons} columns={[{ id: 'name', header: 'Add-on' }, { id: 'status', header: 'Status', render: (r) => <Chip tone={r.status === 'active' ? 'success' : 'neutral'}>{r.status}</Chip> }, { id: 'grants', header: 'What it grants' },
        { id: 'act', header: '', render: (r) => (r.status === 'available' ? <Button size="sm" onClick={() => push({ title: 'Request sent to your operator', kind: 'success' })}>Request from your operator</Button> : null) }]} /> },
    ]} />
  );
}
