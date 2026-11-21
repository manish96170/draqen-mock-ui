import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function CrmPanel() {
  const t = useT();
  return (
    <Stack dir="col" gap="5" align="stretch">
      {['Salesforce', 'HubSpot'].map((n) => (
        <SectionCard key={n} title={`${n} connector`} description={`Sync ${t.term('customer', true).toLowerCase()} from ${n}. Field mapping below.`} actions={<Button>Connect {n}</Button>}>
          <Stack dir="col" height="140px" align="stretch"><DataTable label={`${n} mapping`} rows={SEEDS.integrations.crm} rowHeight={36} columns={[{ id: 'draqen', header: 'Draqen field', width: 200 }, { id: 'crm', header: `${n} field`, width: 220, editable: true }]} /></Stack>
        </SectionCard>
      ))}
    </Stack>
  );
}
