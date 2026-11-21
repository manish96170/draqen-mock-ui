import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useCustomers, healthMeta } from '../../store/customers360.js';
import { useSupport } from '../../store/support.js';

export function CustomerContext({ customer, tk, all, t }) {
  const c = useCustomers().find((x) => x.id === customer.id);
  const { requests } = useSupport();
  const projects = useSelector((s) => s.projects.entities);
  const h = healthMeta(c.health);
  const recent = all.filter((x) => x.customerId === c.id && x.id !== tk.id).slice(0, 4);
  const reqs = requests.filter((r) => r.customerId === c.id).slice(0, 3);
  return (
    <>
      <SectionCard title={c.name} actions={<a href={`#/customer/${c.id}`}>{t('sup.ws.open_customer')}</a>}>
        <PropertyRow label={t('sup.customers.tier')}><Chip tone="accent">{c.tier}</Chip></PropertyRow>
        <PropertyRow label={t('sup.customers.health')}><Chip tone={h.tone} icon={h.icon}>{c.health} · {t(`sup.health.${h.key}`)}</Chip></PropertyRow>
        <PropertyRow label={t('sup.customers.sla')}><Chip tone={c.sla === 'ok' ? 'success' : c.sla === 'warning' ? 'warning' : 'danger'}>{t(`sup.sla.${c.sla}`)}</Chip></PropertyRow>
        <PropertyRow label={t('sup.customers.arr')}><PermissionGate perm="billing.view" fallback="••••">{new Intl.NumberFormat(t.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(c.arr)}</PermissionGate></PropertyRow>
        <PropertyRow label={t('sup.customers.owner')}>{c.owner?.name}</PropertyRow>
        {c.flags.length > 0 && <Stack gap="2" wrap>{c.flags.map((f) => <Chip key={f} tone="danger" icon="flag">{f}</Chip>)}</Stack>}
      </SectionCard>
      <SectionCard title={t('sup.ws.recent')}>
        <Stack dir="col" gap="1" align="stretch">{recent.map((x) => <MiniRow key={x.id} title={x.subject} kicker={x.key} onClick={() => { location.hash = `#/support/ticket/${x.id}`; }} />)}{!recent.length && <span>—</span>}</Stack>
      </SectionCard>
      <SectionCard title={t('sup.ws.requests')}><Stack dir="col" gap="1" align="stretch">{reqs.map((r) => <MiniRow key={r.id} title={r.body} meta={r.source} />)}{!reqs.length && <span>—</span>}</Stack></SectionCard>
      <SectionCard title={t('sup.customers.tab.projects')}><Stack gap="2" wrap>{c.projects.map((p) => <Chip key={p} icon="folder">{projects[p]?.name}</Chip>)}</Stack></SectionCard>
      <SectionCard title={t('sup.customers.notes')}><p>{c.notes}</p></SectionCard>
    </>
  );
}
