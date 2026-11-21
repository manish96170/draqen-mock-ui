import { PreferencesPage } from '../../templates/index.js';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { MatrixTable } from '../../ui-kit/MatrixTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { usePrefs } from '../../store/usePrefs.js';
import { SelectRow, SwitchRow, opts } from '../../store/PrefRows.jsx';
import { EVENTS, CHANNELS, LOCKED, cellKey } from './matrix.js';
import { useT } from '../../i18n/index.jsx';

const on = (prefs, ev, ch) => prefs.notif[cellKey(ev, ch)] ?? (ch === 'inbox' || (ch === 'email' && ev !== 'comment'));

export default function PreferencesNotifications() {
  const t = useT();
  const [prefs, set, reset, stored] = usePrefs();
  const ctx = { prefs, stored, set, reset };
  const toggle = (ev, ch, v) => set({ notif: { ...prefs.notif, [cellKey(ev, ch)]: v } });
  return (
    <PreferencesPage active="preferences-notifications" t={t} title={t('prefs.notifications')} description={t('prefs.notifications.desc')}>
      <SectionCard title={t('prefs.notif.matrix')}>
        <MatrixTable label={t('prefs.notif.matrix')} rows={EVENTS.map((ev) => ({ id: ev, label: t(`prefs.ev.${ev}`) }))} cols={CHANNELS.map((c) => ({ id: c, label: t(`prefs.ch.${c}`) }))}
          renderCell={(r, c) => {
            const locked = LOCKED.has(cellKey(r.id, c.id));
            return (
              <Stack gap="2" justify="center">
                <Switch checked={locked || on(prefs, r.id, c.id)} disabled={locked} label="" aria-label={`${r.label} / ${c.label}`} onChange={(v) => toggle(r.id, c.id, v)} />
                {locked && <Chip tone="warning" icon="lock">{t('prefs.admin_managed')}</Chip>}
              </Stack>
            );
          }} />
      </SectionCard>
      <SectionCard title={t('prefs.notif.schedule')}>
        <SelectRow ctx={ctx} k="digest" label={t('prefs.digest')} options={opts(t, 'prefs.digest', ['off', 'daily', 'weekly'])} />
        <SwitchRow ctx={ctx} k="quietHours" label={t('prefs.quiet')} hint={t('prefs.quiet.hint')} />
        <SelectRow ctx={ctx} k="snooze" label={t('prefs.snooze')} options={opts(t, 'prefs.snooze', ['1h', '4h', 'tomorrow'])} />
      </SectionCard>
    </PreferencesPage>
  );
}
