import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { Connectors, FieldOwnership, Health } from './sections.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Data', label: 'Sync connectors', order: 20, feature: null, perm: 'admin.data' };

export default function AdminSyncPage() {
  const t = useT();
  const d = SEEDS.adminData;
  const [internal, setInternal] = useState(false);
  const [rows, setRows] = usePersistentState('admin-sync.rows', d.syncConnectors);
  const toggle = (id) => setRows((r) => r.map((c) => (c.id === id ? { ...c, paused: !c.paused, state: c.paused ? 'healthy' : 'paused' } : c)));
  return (
    <SettingsPage title="Sync connectors" description={`Keep ${t.term('issue', true)} in step with Linear and Jira. Two-way sync is limited to the internal workspace.`}
      sections={[
        { id: 'flag', title: 'Two-way availability', content: (
          <>
            <Banner tone={internal ? 'success' : 'info'} title={internal ? 'Two-way sync enabled' : 'Two-way sync unavailable'}>
              {internal ? `This is the internal ${t.term('workspace')}: field-level two-way sync is on.` : `Only the internal ${t.term('workspace')} can use two-way sync. Connectors here run one-way (in or out).`}
            </Banner>
            <Switch checked={internal} onChange={setInternal} label={`Preview as internal ${t.term('workspace')} (demo flag)`} />
          </>) },
        { id: 'connectors', title: 'Connectors', content: <Connectors rows={rows} internal={internal} onToggle={toggle} /> },
        { id: 'fields', title: 'Field ownership and conflicts', description: 'Each field has one owner side; the conflict policy decides ties.', content: <FieldOwnership internal={internal} fields={d.syncFields} /> },
        { id: 'health', title: 'Health and error queue', content: <Health rows={rows} errors={d.syncErrors} /> },
      ]} />
  );
}
