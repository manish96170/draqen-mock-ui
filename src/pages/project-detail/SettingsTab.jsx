import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';

/** Project settings: progress basis, update reminder rule (off by default), customer visibility. */
export function SettingsTab({ p, edit, patch }) {
  return (
    <Stack dir="col" gap="5" align="stretch">
      {!edit && <Banner tone="info">You can view these settings but not change them.</Banner>}
      <SectionCard title="Progress">
        <SettingRow label="Progress basis" hint="Scope-change aware">
          <Select aria-label="Progress basis" disabled={!edit} value={p.basis || 'count'} onChange={(v) => patch({ basis: v })} options={[{ id: 'count', label: 'Issue count' }, { id: 'estimate', label: 'Estimate-weighted' }]} />
        </SettingRow>
        <SettingRow label="Auto-suggest health" hint="From progress vs dates"><Switch label="Enabled" disabled={!edit} checked={p.autoHealth} onChange={(v) => patch({ autoHealth: v })} /></SettingRow>
      </SectionCard>
      <SectionCard title="Updates">
        <SettingRow label="Update reminder" hint="Recurring reminder to post a project update. Off by default."><Switch label="Remind weekly" disabled={!edit} checked={!!p.reminder} onChange={(v) => patch({ reminder: v })} /></SettingRow>
      </SectionCard>
      <SectionCard title="Visibility">
        <SettingRow label="Visible to customers" hint="Linked organisations see this project on their roadmap."><Switch label="Customer visible" disabled={!edit} checked={p.customerVisible} onChange={(v) => patch({ customerVisible: v })} /></SettingRow>
      </SectionCard>
    </Stack>
  );
}
