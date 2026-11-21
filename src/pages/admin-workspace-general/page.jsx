import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { settingsActions } from '../../store/index.js';
import { useT, LANGS } from '../../i18n/index.jsx';
import { TERM_KEYS, TERMS } from '../../i18n/terms.js';
import { TermEditor, TermPreview } from './Terminology.jsx';
import { RealtimeSection } from '../../realtime/RealtimeSettings.jsx';
import { RegionalSection, LanguagesSection, GeneralSection } from './Sections.jsx';

export const settings = { group: 'workspace', label: 'General and terminology', order: 10, perm: 'admin.settings' };

export default function AdminWorkspaceGeneralPage() {
  const t = useT();
  const dispatch = useDispatch();
  const saved = useSelector((s) => s.settings.termOverrides);
  const [terms, setTerms] = useState(() => Object.fromEntries(TERM_KEYS.map((k) => [k, saved[k] || TERMS.en[k]])));
  const rt = useSelector((x) => x.settings.realtime);
  const dirty = TERM_KEYS.some((k) => terms[k].join() !== (saved[k] || TERMS.en[k]).join());
  const save = () => dispatch(settingsActions.set({ termOverrides: Object.fromEntries(TERM_KEYS.filter((k) => terms[k].join() !== TERMS.en[k].join()).map((k) => [k, terms[k]])) }));
  return (
    <SettingsPage title={t('admin.group.workspace')} description="Workspace identity, terminology, regional and languages."
      draft={{ dirty, changes: TERM_KEYS.filter((k) => terms[k].join() !== (saved[k] || TERMS.en[k]).join()).length, onPublish: save, onDiscard: () => setTerms(Object.fromEntries(TERM_KEYS.map((k) => [k, saved[k] || TERMS.en[k]]))), labels: { publish: 'Save' } }}
      sections={[
        { id: 'general', title: 'General', content: <GeneralSection /> },
        { id: 'terminology', title: 'Terminology', description: `${TERM_KEYS.length} renameable terms. Issue types keep their own names.`, content: <><TermEditor terms={terms} setTerms={setTerms} /><TermPreview terms={terms} /></> },
        { id: 'regional', title: 'Regional', content: <RegionalSection /> },
        { id: 'realtime', title: 'Realtime', description: 'How this workspace receives live updates. Teams can override.', content: <RealtimeSection rt={rt} value={{}} scope="workspace" onChange={(p) => dispatch(settingsActions.set({ realtime: { ...rt, ...p } }))} /> },
        { id: 'languages', title: 'Languages', content: <LanguagesSection langs={LANGS} /> },
      ]} />
  );
}
