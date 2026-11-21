import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useSelector } from 'react-redux';
import { useCustomers } from '../../store/customers360.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { customerColumns } from './columns.jsx';

export default function CustomersPage() {
  const t = useT();
  const nav = useNavigate();
  const { can } = useCapabilities();
  const me = personaById(useSelector((s) => s.settings.persona));
  const all = useCustomers();
  const [view, setView] = useState('all');
  const [tier, setTier] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState({ id: 'arr', dir: 'desc' });
  const views = { all: () => true, mine: (c) => c.ownerId === me.memberId, risk: (c) => c.health < 45, breaching: (c) => c.sla !== 'ok' };
  const rows = useMemo(() => {
    const list = all.filter((c) => views[view](c) && (!tier || c.tier === tier) && c.name.toLowerCase().includes(q.toLowerCase()));
    const get = { name: (c) => c.name, arr: (c) => c.arr, health: (c) => c.health, openTickets: (c) => c.openTickets, lastActivity: (c) => c.lastActivity, tier: (c) => c.tier }[sort.id] || ((c) => c.name);
    return list.sort((a, b) => (get(a) > get(b) ? 1 : -1) * (sort.dir === 'asc' ? 1 : -1));
  }, [all, view, tier, q, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (k) => all.filter(views[k]).length;
  return (
    <ListPage title={t.term('customer', true)} subtitle={t('sup.customers.count', { count: rows.length })}
      actions={<><Button icon="plus">{t('sup.customers.new')}</Button><Button onClick={() => nav('/customers/requests')} icon="flag">{t('sup.requests.title')}</Button></>}
      toolbar={<Stack gap="4" grow>
        <Tabs label={t('sup.views')} value={view} onChange={setView} tabs={['all', 'mine', 'risk', 'breaching'].map((k) => ({ id: k, label: t(`sup.customers.view.${k}`), count: count(k) }))} />
        <Stack grow justify="end"><Select aria-label={t('sup.customers.tier')} value={tier} onChange={setTier} options={[{ id: '', label: t('sup.customers.alltiers') }, ...['Enterprise', 'Business', 'Starter'].map((x) => ({ id: x, label: x }))]} />
          <Input aria-label={t('common.search')} placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></Stack></Stack>}>
      <DataTable label={t.term('customer', true)} rows={rows} sort={sort} onSort={setSort} rowHeight={40} onRowOpen={(c) => nav(`/customer/${c.id}`)}
        columns={customerColumns(t, { money: can('billing.view'), Avatar })}
        empty={<EmptyState icon="building" title={t('sup.customers.empty')} description={t('list.empty.desc')} />} />
    </ListPage>
  );
}
