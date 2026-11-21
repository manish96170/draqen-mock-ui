import { useState } from 'react';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { ProviderIcon } from '../../ui-kit/ProviderIcon/index.jsx';
import { ConsentDialog } from '../../ui-kit/ConsentDialog/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { providerTerms } from '../../data/review/providers.js';
import { RulesDialog } from './RulesDialog.jsx';

const DIALOGS = (repo, name) => ({
  access: { title: 'Allow code access?', body: `Allow Draqen to show code from ${repo.name} to people who have access to it on ${name}? Code is read with each person's own account and is not stored.`,
    legal: 'Draqen processes repository content on behalf of the customer. You stay responsible for the code host terms and third-party app policies. Every code read is audited.', ack: 'I am allowed to enable this and I understand', confirm: 'Allow code access', patch: { codeAccess: true } },
  off: { title: 'Turn off code access?', body: 'Cached diffs and guides of this repository are purged and open pull request pages lose their Files tab. The Reviews list keeps working.', ack: 'I understand the consequences', confirm: 'Turn off', patch: { codeAccess: false } },
  ai: { title: 'Allow AI guides?', body: `Allow sending code excerpts of ${repo.name} to the AI provider to generate guides? The provider runs in your region, does not train on the code and does not log prompts.`, ack: 'I agree to send code excerpts for guides', confirm: 'Allow AI guides', patch: { aiAllowed: true } },
});

/** One repository: code access (with confirmation), AI consent, merge from Draqen, category rules and the last `.gitattributes` fetch. */
export function RepoRow({ repo, api }) {
  const [dlg, setDlg] = useState(null);
  const [rules, setRules] = useState(false);
  const t = providerTerms(repo.provider);
  const d = dlg && DIALOGS(repo, t.name)[dlg];
  return (
    <SettingRow label={repo.name} hint={`${t.name} · ${t.prs} · webhook ${repo.hook === 'ok' ? 'ok' : 'missing, polling every 15 min'}`} source={repo.codeAccess ? 'overridden' : 'inherited'} from="Off by default">
      <Stack dir="col" gap="3" align="start">
        <Stack gap="4" wrap><ProviderIcon provider={repo.provider} title />
          <Switch aria-label={`Code access for ${repo.name}`} checked={repo.codeAccess} onChange={(v) => setDlg(v ? 'access' : 'off')} label={repo.codeAccess ? 'Code access on' : 'Code access off'} /></Stack>
        <Switch aria-label={`AI guides for ${repo.name}`} checked={repo.aiAllowed} disabled={!repo.codeAccess} onChange={(v) => (v ? setDlg('ai') : api.set(repo.id, { aiAllowed: false }))} label="AI guides consent" />
        <Switch aria-label={`Merge from Draqen for ${repo.name}`} checked={repo.mergeFromDraqen} disabled={!repo.codeAccess} onChange={(v) => api.set(repo.id, { mergeFromDraqen: v })} label="Merge from Draqen" />
        <Stack gap="3" wrap>
          <Button size="sm" disabled={!repo.codeAccess} onClick={() => setRules(true)}>Category rules (.gitattributes)</Button>
          <Chip icon="clock">{repo.attrsFetchedAt ? `Last fetch ${repo.attrsFetchedAt.slice(0, 16).replace('T', ' ')} UTC` : 'Never fetched'}</Chip>
          <Button size="sm" variant="ghost" disabled={!repo.codeAccess} onClick={() => api.refreshAttrs(repo.id)}>Refresh now</Button>
        </Stack>
      </Stack>
      {d && <ConsentDialog open title={d.title} body={d.body} legal={d.legal} ack={d.ack} confirmLabel={d.confirm} onClose={() => setDlg(null)} onConfirm={() => { api.set(repo.id, d.patch); setDlg(null); }} />}
      {rules && <RulesDialog repo={repo} onClose={() => setRules(false)} onSave={(attrs) => { api.set(repo.id, { attrs }); setRules(false); }} />}
    </SettingRow>
  );
}
