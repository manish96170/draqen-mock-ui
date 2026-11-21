import { useState } from 'react';
import { PreferencesPage } from '../../templates/index.js';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ShortcutRow } from '../../ui-kit/ShortcutRow/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { SHORTCUTS, GROUPS, keysOf } from '../../keymap/shortcuts.js';
import { usePrefs } from '../../store/usePrefs.js';
import { SwitchRow } from '../../store/PrefRows.jsx';
import { findConflict } from './conflicts.js';
import { useT } from '../../i18n/index.jsx';

const FIRST = SHORTCUTS.filter((s, i) => SHORTCUTS.findIndex((x) => x.action === s.action) === i);

export default function PreferencesShortcuts() {
  const t = useT();
  const [prefs, set, reset, stored] = usePrefs();
  const [q, setQ] = useState('');
  const [errors, setErrors] = useState({});
  const ctx = { prefs, stored, set, reset };
  const rebind = (s, keys) => {
    const clash = findConflict(s, keys, FIRST);
    setErrors((e) => ({ ...e, [s.action]: clash ? t('prefs.sc.conflict', { label: clash.label }) : '' }));
    if (!clash) set({ shortcuts: { ...prefs.shortcuts, [s.action]: keys } });
  };
  const restore = (s) => { const { [s.action]: _drop, ...rest } = prefs.shortcuts; set({ shortcuts: rest }); setErrors((e) => ({ ...e, [s.action]: '' })); };
  return (
    <PreferencesPage active="preferences-shortcuts" t={t} title={t('prefs.shortcuts')} description={t('prefs.shortcuts.desc')}>
      <SectionCard title={t('prefs.shortcuts.options')} actions={<Button onClick={() => { set({ shortcuts: {} }); setErrors({}); }}>{t('prefs.sc.reset_all')}</Button>}>
        <SwitchRow ctx={ctx} k="singleKeys" label={t('prefs.single_keys')} hint={t('prefs.single_keys.hint')} />
        <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('prefs.sc.search')} aria-label={t('prefs.sc.search')} />
      </SectionCard>
      {GROUPS.map((g) => {
        const rows = FIRST.filter((s) => s.group === g && s.label.toLowerCase().includes(q.toLowerCase()));
        return rows.length > 0 && (
          <SectionCard key={g} title={g}>
            {rows.map((s) => (
              <ShortcutRow key={s.action} label={s.label} keys={keysOf(s) || s.keys} defaultKeys={s.keys} conflict={errors[s.action]}
                onChange={(k) => rebind(s, k)} onReset={() => restore(s)} labels={{ press: t('prefs.sc.press'), rebind: t('prefs.sc.rebind'), cancel: t('common.cancel'), reset: t('nav.reset') }} />
            ))}
          </SectionCard>
        );
      })}
    </PreferencesPage>
  );
}
