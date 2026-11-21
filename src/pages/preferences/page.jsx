import { useDispatch, useSelector } from 'react-redux';
import { PreferencesPage } from '../../templates/index.js';
import { settingsActions } from '../../store/index.js';
import { usePrefs } from '../../store/usePrefs.js';
import { personaById } from '../../personas/index.js';
import { useT } from '../../i18n/index.jsx';
import { Appearance, Behaviour, Translation, Accessibility, LayoutReset } from './sections.jsx';

export default function PreferencesGeneral() {
  const t = useT();
  const dispatch = useDispatch();
  const settings = useSelector((s) => s.settings);
  const [prefs, set, reset, stored] = usePrefs();
  const customer = personaById(settings.persona).kind !== 'staff';
  const ctx = { prefs, stored, set, reset };
  const setSetting = (p) => dispatch(settingsActions.set(p));
  return (
    <PreferencesPage active="preferences" t={t} title={t('prefs.general')} description={t('prefs.general.desc')} reduced={customer}>
      <Appearance ctx={ctx} t={t} settings={settings} setSetting={setSetting} />
      {!customer && <Behaviour ctx={ctx} t={t} />}
      <Translation ctx={ctx} t={t} />
      <Accessibility ctx={ctx} t={t} setSetting={setSetting} settings={settings} />
      {!customer && <LayoutReset t={t} onReset={() => dispatch(settingsActions.resetSidebar())} />}
    </PreferencesPage>
  );
}
