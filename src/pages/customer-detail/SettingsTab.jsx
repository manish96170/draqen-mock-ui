import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { supportActions } from '../../store/support.js';

export function SettingsTab({ c, t }) {
  const labels = useSelector((s) => s.labels.ids.map((id) => s.labels.entities[id]));
  const projects = useSelector((s) => s.projects.ids.map((id) => s.projects.entities[id]));
  const st = c.settings;
  const set = (p) => supportActions.patchCustomer(c.id, { settings: { ...st, ...p } });
  const fields = [{ id: 'label', label: t.term('label'), options: labels.map((l) => ({ id: l.id, label: l.name })) }, { id: 'project', label: t.term('project'), options: projects.map((p) => ({ id: p.id, label: p.name })) }];
  return (
    <SectionCard title={t('sup.customers.tab.settings')}>
      <Stack dir="col" gap="6" align="stretch">
        <SettingRow label={t('sup.set.visibility')} hint={t('sup.set.visibility.hint')} source={st.visibility === 'org' ? 'inherited' : 'overridden'} onReset={() => set({ visibility: 'org' })} resetLabel={t('sup.set.reset')}>
          <RadioGroup label={t('sup.set.visibility')} name={`vis-${c.id}`} value={st.visibility} onChange={(v) => set({ visibility: v })}
            options={[{ id: 'org', label: t('sup.set.vis.org') }, { id: 'own', label: t('sup.set.vis.own') }]} />
        </SettingRow>
        <SettingRow label={t('sup.set.filter')} hint={t('sup.set.filter.hint')} source={st.filter.length ? 'overridden' : 'inherited'}>
          <FilterBuilder fields={fields} value={st.filter} onChange={(f) => set({ filter: f })} addLabel={t('sup.set.filter.add')} />
        </SettingRow>
        <SettingRow label={t('sup.set.hidelabel')} hint={t('sup.set.hidelabel.hint')}><Switch checked={st.hideLabel} onChange={(v) => set({ hideLabel: v })} label={t('sup.set.hidelabel')} /></SettingRow>
        <SettingRow label={t('sup.set.assignee')} hint={t('sup.set.assignee.hint')}>
          <Select aria-label={t('sup.set.assignee')} value={st.assignee} onChange={(v) => set({ assignee: v })} options={['name', 'team', 'hidden'].map((x) => ({ id: x, label: t(`sup.set.assignee.${x}`) }))} />
        </SettingRow>
        {st.assignee === 'hidden' && <Banner tone="info">{t('sup.set.assignee.address')}</Banner>}
      </Stack>
    </SectionCard>
  );
}
