import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { supportActions } from '../../store/support.js';
import { money } from './Badges.jsx';

export function OverviewTab({ c, t }) {
  return (
    <Stack dir="col" gap="6" align="stretch">
      <SectionCard title={t('sup.customers.props')}>
        <PropertyRow label={t('sup.customers.owner')}>{c.owner?.name || '—'}</PropertyRow>
        <PropertyRow label={t('sup.customers.tier')}>{c.tier}</PropertyRow>
        <PropertyRow label={t('sup.customers.domains')}><Chip>{c.domain}</Chip></PropertyRow>
        <PropertyRow label={t('sup.customers.arr')}><PermissionGate perm="billing.view" fallback="••••">{money(t, c.arr)}</PermissionGate></PropertyRow>
        <PropertyRow label={t('sup.customers.open')}>{c.openTickets}</PropertyRow>
      </SectionCard>
      <SectionCard title={t('sup.customers.notes')}>
        <Textarea aria-label={t('sup.customers.notes')} rows={4} defaultValue={c.notes} onBlur={(e) => supportActions.patchCustomer(c.id, { notes: e.target.value })} />
      </SectionCard>
    </Stack>
  );
}

export function ContactsTab({ c, t }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const ok = email.endsWith(`@${c.domain}`);
  const invite = () => { supportActions.patchCustomer(c.id, { contacts: [...c.contacts, { id: `ct-${Date.now()}`, name: email.split('@')[0], role }] }); setOpen(false); setEmail(''); };
  return (
    <SectionCard title={t('sup.customers.tab.contacts')} actions={<Button icon="plus" size="sm" onClick={() => setOpen(true)}>{t('sup.contacts.invite')}</Button>}>
      <SimpleTable label={t('sup.customers.tab.contacts')} rows={c.contacts} columns={[
        { id: 'name', header: t('sup.contacts.name'), render: (x) => x.name }, { id: 'role', header: t('sup.contacts.role'), render: (x) => <Chip tone={x.role === 'admin' ? 'accent' : 'neutral'}>{t(`sup.contacts.role.${x.role}`)}</Chip> }]} />
      <Dialog open={open} onClose={() => setOpen(false)} title={t('sup.contacts.invite')} description={t('sup.contacts.domainhint', { domain: c.domain })}
        footer={<><Button onClick={() => setOpen(false)}>{t('common.cancel')}</Button><Button variant="primary" disabled={!ok} onClick={invite}>{t('sup.contacts.invite')}</Button></>}>
        <Stack dir="col" gap="5" align="stretch">
          <FormField label="Email" error={email && !ok ? t('sup.contacts.domainerr', { domain: c.domain }) : undefined}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
          <FormField label={t('sup.contacts.role')}><Select value={role} onChange={setRole} options={[{ id: 'user', label: t('sup.contacts.role.user') }, { id: 'admin', label: t('sup.contacts.role.admin') }]} /></FormField>
        </Stack>
      </Dialog>
    </SectionCard>
  );
}
