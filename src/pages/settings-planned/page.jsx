import { SettingsPage } from '../../templates/index.js';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { plannedEntry } from '../../shell/settingsNav.js';

/** Placeholder for settings pages that are planned in the docs but not built in the mock ("planned, not in mock"). */
export default function SettingsPlannedPage({ params }) {
  const t = useT();
  const nav = useNavigate();
  const entry = plannedEntry(params.item);
  if (!entry) return <EmptyState icon="info" title={t('settings.planned.unknown')} action={<Button onClick={() => nav('/settings')}>{t('settings.planned.back')}</Button>} />;
  return (
    <SettingsPage title={entry.label} sections={[{ id: 'planned', title: t('settings.planned.title'), content: (
      <EmptyState icon="sparkle" title={t('settings.planned.title')} description={t('settings.planned.body', { doc: `docs/${entry.planned.doc}` })}
        action={<Chip>{t(entry.planned.later ? 'settings.planned.later_long' : 'settings.planned.badge_long')}</Chip>} />) }]} />
  );
}
