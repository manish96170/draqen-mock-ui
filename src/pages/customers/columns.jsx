import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { healthMeta } from '../../store/customers360.js';

const SLA_ICON = { ok: 'check', warning: 'clock', breached: 'warning' };
const SLA_TONE = { ok: 'success', warning: 'warning', breached: 'danger' };

export const HealthChip = ({ score, t }) => { const h = healthMeta(score); return <Chip tone={h.tone} icon={h.icon}>{score} · {t(`sup.health.${h.key}`)}</Chip>; };
export const SlaChip = ({ sla, t }) => <Chip tone={SLA_TONE[sla]} icon={SLA_ICON[sla]}>{t(`sup.sla.${sla}`)}</Chip>;

export function customerColumns(t, { money, Avatar }) {
  const fmt = new Intl.NumberFormat(t.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  return [
    { id: 'name', header: t('sup.customers.name'), width: 220, sortable: true, render: (c) => <Stack gap="3"><Avatar name={c.name} id={c.id} size={22} /><strong>{c.name}</strong></Stack> },
    { id: 'tier', header: t('sup.customers.tier'), width: 110, sortable: true, render: (c) => <Chip tone={c.tier === 'Enterprise' ? 'accent' : 'neutral'}>{c.tier}</Chip> },
    { id: 'owner', header: t('sup.customers.owner'), width: 160, render: (c) => (c.owner ? <Stack gap="3"><Avatar name={c.owner.name} id={c.owner.id} />{c.owner.name}</Stack> : '—') },
    { id: 'openTickets', header: t('sup.customers.open'), width: 110, sortable: true, render: (c) => c.openTickets },
    { id: 'sla', header: t('sup.customers.sla'), width: 120, render: (c) => <SlaChip sla={c.sla} t={t} /> },
    { id: 'arr', header: t('sup.customers.arr'), width: 120, sortable: true, render: (c) => (money ? fmt.format(c.arr) : '••••') },
    { id: 'lastActivity', header: t('sup.customers.last'), width: 130, sortable: true, render: (c) => new Date(c.lastActivity).toLocaleDateString(t.lang) },
    { id: 'health', header: t('sup.customers.health'), width: 160, sortable: true, render: (c) => <HealthChip score={c.health} t={t} /> },
  ];
}
