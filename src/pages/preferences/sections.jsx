import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { SelectRow, SwitchRow, opts } from '../../store/PrefRows.jsx';

const TZ = ['UTC', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'].map((z) => ({ id: z, label: z }));
const HOMES = [['/team/ENG/issues', 'Team issues'], ['/inbox', 'Inbox'], ['/my-issues', 'My issues']].map(([id, label]) => ({ id, label }));

export function Appearance({ ctx, t, settings, setSetting }) {
  return (
    <SectionCard title={t('prefs.appearance')} description={t('prefs.appearance.desc')}>
      <SelectRow ctx={ctx} k="themeMode" value={ctx.prefs.themeMode === 'system' ? 'system' : settings.theme} label={t('prefs.theme')} options={opts(t, 'prefs.theme', ['light', 'dark', 'system'])}
        onChange={(v) => (v === 'system' ? ctx.set({ themeMode: 'system' }) : (ctx.set({ themeMode: v }), setSetting({ theme: v })))} />
      <SelectRow ctx={ctx} k="density" value={settings.density} label={t('prefs.density')} options={opts(t, 'prefs.density', ['compact', 'comfortable'])}
        onChange={(v) => setSetting({ density: v })} />
      <SelectRow ctx={ctx} k="fontSize" label={t('prefs.font_size')} options={opts(t, 'prefs.size', ['sm', 'md', 'lg'])} />
      <SwitchRow ctx={ctx} k="pointerCursor" label={t('prefs.pointer')} />
      <SwitchRow ctx={ctx} k="underlineLinks" label={t('prefs.underline')} />
      <SelectRow ctx={ctx} k="lang" value={settings.lang} label={t('prefs.language')} options={[{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }]} onChange={(v) => setSetting({ lang: v })} />
      <SelectRow ctx={ctx} k="timezone" label={t('prefs.timezone')} options={TZ} locked={false} />
      <SelectRow ctx={ctx} k="dateFormat" label={t('prefs.date_format')} options={opts(t, 'prefs.date', ['iso', 'dmy', 'mdy'])} />
      <SelectRow ctx={ctx} k="timeFormat" label={t('prefs.time_format')} options={opts(t, 'prefs.time', ['24h', '12h'])} />
      <SelectRow ctx={ctx} k="numberFormat" label={t('prefs.number_format')} options={[{ id: 'en', label: '1,234.5' }, { id: 'de', label: '1.234,5' }, { id: 'fr', label: '1 234,5' }]} locked from={t('prefs.admin_managed')} />
      <SelectRow ctx={ctx} k="firstDay" label={t('prefs.first_day')} options={opts(t, 'prefs.day', ['mon', 'sun', 'sat'])} />
          </SectionCard>
  );
}

export function Behaviour({ ctx, t }) {
  return (
    <SectionCard title={t('prefs.behaviour')}>
      <SelectRow ctx={ctx} k="homePage" label={t('prefs.home')} options={HOMES} />
      <SwitchRow ctx={ctx} k="autoAssignCreate" label={t('prefs.auto_create')} />
      <SwitchRow ctx={ctx} k="autoAssignStart" label={t('prefs.auto_start')} />
      <SelectRow ctx={ctx} k="submitKey" label={t('prefs.submit_key')} options={[{ id: 'mod+enter', label: 'Mod+Enter' }, { id: 'enter', label: 'Enter' }]} />
      <SwitchRow ctx={ctx} k="emoji" label={t('prefs.emoji')} />
      <SwitchRow ctx={ctx} k="sameTab" label={t('prefs.same_tab')} />
      <SelectRow ctx={ctx} k="defaultLayout" label={t('prefs.layout')} options={opts(t, 'list.layout', ['list', 'board'])} />
      <SwitchRow ctx={ctx} k="rememberType" label={t('prefs.remember_type')} />
    </SectionCard>
  );
}

export function Translation({ ctx, t }) {
  return (
    <SectionCard title={t('prefs.translation')}>
      <SelectRow ctx={ctx} k="translate" label={t('prefs.auto_translate')} options={opts(t, 'prefs.tr', ['off', 'demand', 'auto'])} />
      <SelectRow ctx={ctx} k="translateTo" label={t('prefs.translate_to')} options={[{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }]} />
      <SwitchRow ctx={ctx} k="showOriginal" label={t('prefs.show_original')} />
    </SectionCard>
  );
}

export function Accessibility({ ctx, t, setSetting, settings }) {
  return (
    <SectionCard title={t('prefs.a11y')}>
      <SwitchRow ctx={ctx} k="reduceMotion" label={t('prefs.reduce_motion')} />
      <SelectRow ctx={ctx} k="contrast" value={settings.contrast} label={t('prefs.contrast')} options={[{ id: '', label: t('prefs.contrast.normal') }, { id: 'more', label: t('prefs.contrast.more') }]} onChange={(v) => setSetting({ contrast: v })} />
      <SwitchRow ctx={ctx} k="largerTargets" label={t('prefs.larger_targets')} />
      <SwitchRow ctx={ctx} k="srHints" label={t('prefs.sr_hints')} />
      <SelectRow ctx={ctx} k="focusRing" label={t('prefs.focus_ring')} options={opts(t, 'prefs.ring', ['default', 'thick'])} />
      <SwitchRow ctx={ctx} k="singleKeys" label={t('prefs.single_keys')} hint={t('prefs.single_keys.hint')} />
          </SectionCard>
  );
}

export function LayoutReset({ t, onReset }) {
  return (
    <SectionCard title={t('prefs.layout_reset')} description={t('prefs.layout_reset.desc')} actions={<Button onClick={onReset}>{t('nav.reset')}</Button>} />
  );
}
