import { useSelector } from 'react-redux';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { sel } from '../../store/index.js';
import { useT } from '../../i18n/index.jsx';

/** Customer block for service-desk teams/types: customer org, requester, visible-to-customer. */
export function CustomerBlock({ form, patch, error }) {
  const t = useT();
  const customers = useSelector(sel.customers.selectAll);
  return (
    <Stack dir="col" gap="3" align="stretch" data-field="customerId">
      <Stack gap="3" wrap align="start">
        <FormField label={t('create.customer')} required error={error ? t('create.required') : ''}>
          <Select value={form.customerId} onChange={(v) => patch({ customerId: v })} options={[{ id: '', label: t('create.none') }, ...customers.map((c) => ({ id: c.id, label: c.name }))]} />
        </FormField>
        <FormField label={t('create.requester')}><Input value={form.requester} onChange={(e) => patch({ requester: e.target.value })} placeholder="name@customer.com" /></FormField>
      </Stack>
      <Switch checked={form.visibleToCustomer} onChange={(v) => patch({ visibleToCustomer: v })} label={t('create.visible')} />
    </Stack>
  );
}
