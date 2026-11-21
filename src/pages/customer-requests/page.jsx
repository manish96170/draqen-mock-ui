import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chart } from '../../ui-kit/Chart/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useCustomers } from '../../store/customers360.js';
import { useSupport } from '../../store/support.js';
import { useT } from '../../i18n/index.jsx';
import { RequestDialog } from './RequestDialog.jsx';

export default function CustomerRequestsPage() {
  const t = useT();
  const { can } = useCapabilities();
  const { requests } = useSupport();
  const customers = useCustomers();
  const issues = useSelector((s) => s.issues.entities);
  const [rank, setRank] = useState('count');
  const [open, setOpen] = useState(false);
  const rows = useMemo(() => {
    const by = {};
    for (const r of requests) (by[r.issueId] ||= []).push(r);
    return Object.entries(by).map(([id, list]) => {
      const cs = [...new Set(list.map((r) => r.customerId))];
      return { id, key: issues[id]?.key || id, title: issues[id]?.title || list[0].body, count: list.length, customers: cs.length, revenue: cs.reduce((n, c) => n + (customers.find((x) => x.id === c)?.arr || 0), 0), last: list[0].createdAt };
    }).sort((a, b) => ({ count: b.count - a.count, customers: b.customers - a.customers, revenue: b.revenue - a.revenue }[rank]));
  }, [requests, issues, customers, rank]);
  const fmt = new Intl.NumberFormat(t.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const cols = [
    { id: 'key', header: 'ID', width: 90, render: (r) => <a href={`#/issue/${r.key}`}>{r.key}</a> },
    { id: 'title', header: t('sup.requests.body'), width: 380, render: (r) => r.title },
    { id: 'count', header: t('sup.requests.demand'), width: 110, render: (r) => <Chip tone="accent" icon="flag">{r.count}</Chip> },
    { id: 'customers', header: t.term('customer', true), width: 110, render: (r) => r.customers },
    { id: 'revenue', header: t('sup.requests.revenue'), width: 130, render: (r) => (can('billing.view') ? fmt.format(r.revenue) : '••••') },
  ];
  return (
    <ListPage title={t('sup.requests.title')} subtitle={t('sup.requests.sub')} actions={<Button variant="primary" icon="plus" onClick={() => setOpen(true)}>{t('sup.requests.add')}</Button>}
      toolbar={<Select aria-label={t('sup.requests.rank')} value={rank} onChange={setRank} options={['count', 'customers', 'revenue'].map((k) => ({ id: k, label: t(`sup.requests.rank.${k}`) }))} />}>
      <Stack dir="col" gap="6" align="stretch" height="100%">
        <SectionCard title={t('sup.requests.top')}><Chart type="bar" label={t('sup.requests.top')} data={rows.slice(0, 6).map((r) => ({ id: r.id, label: r.key, value: r.count }))} /></SectionCard>
        <DataTable label={t('sup.requests.title')} rows={rows} columns={cols} rowHeight={40} empty={<EmptyState icon="flag" title={t('sup.requests.none')} />} />
      </Stack>
      <RequestDialog open={open} onClose={() => setOpen(false)} customers={customers} issues={Object.values(issues).slice(0, 40)} t={t} />
    </ListPage>
  );
}
