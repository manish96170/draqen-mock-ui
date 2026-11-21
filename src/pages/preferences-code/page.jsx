import { PreferencesPage } from '../../templates/index.js';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { CodeThemePicker } from '../../ui-kit/CodeThemePicker/index.jsx';
import { MERGE_STRATEGIES } from '../../data/review/providers.js';
import { usePrefs } from '../../store/usePrefs.js';
import { SelectRow, SwitchRow } from '../../store/PrefRows.jsx';
import { useT } from '../../i18n/index.jsx';
import { AccountsSection } from './AccountsSection.jsx';
import { DiffSection } from './DiffSection.jsx';
import { NotificationsSection } from './NotificationsSection.jsx';

const OPEN_IN = [{ id: 'draqen', label: 'Draqen review page' }, { id: 'provider', label: 'The provider (GitLab / GitHub / Bitbucket)' }];

export default function PreferencesCode() {
  const t = useT();
  const [prefs, set, reset, stored] = usePrefs();
  const ctx = { prefs, stored, set, reset };
  return (
    <PreferencesPage active="preferences-code" t={t} title={t('prefs.code')} description="Personal settings for reviewing code. They apply on every device you use.">
      <SectionCard title="Enable code reviews">
        <SwitchRow ctx={ctx} k="reviewsEnabled" label="Show Reviews" hint="Off hides the Reviews item in the sidebar for you" />
      </SectionCard>
      <AccountsSection />
      <SectionCard title="Pull requests">
        <SelectRow ctx={ctx} k="mergeStrategy" label="Merge strategy" hint="Used when you press Merge. Choose each time asks on every merge." options={MERGE_STRATEGIES} />
        <SelectRow ctx={ctx} k="openIn" label="Open change requests in" hint="Links in issues and notifications" options={OPEN_IN} />
        <SwitchRow ctx={ctx} k="autoConvertDraft" label="Auto-convert draft PRs" hint="Mark your own drafts as ready for review when a review is requested or they are approved" />
      </SectionCard>
      <DiffSection ctx={ctx} />
      <SectionCard title="Code theme" description="Syntax colours for diffs. The light theme is used in light mode, the dark one in dark mode.">
        <CodeThemePicker light={prefs.codeThemeLight} dark={prefs.codeThemeDark} diagonal={prefs.diagonalLines} fontSize={prefs.codeFontSize} lineHeight={prefs.codeLineHeight} themeBg={prefs.codeThemeBg} onChange={set} />
      </SectionCard>
      <NotificationsSection prefs={prefs} set={set} />
    </PreferencesPage>
  );
}
