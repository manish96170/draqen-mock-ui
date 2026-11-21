import { SettingsPage } from '../../templates/index.js';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useRepos } from '../../store/useReviewMode.js';
import { RepoRow } from './RepoRow.jsx';
import { TokensSection } from './TokensSection.jsx';

export const settings = { group: 'Integrations', label: 'Repositories and code access', order: 25, feature: 'reviews', perm: 'admin.settings' };

const EGRESS = '203.0.113.10\n203.0.113.11\n2001:db8:100::/64';

export default function AdminReposPage() {
  const api = useRepos();
  const sections = [
    { id: 'access', title: 'Code access per repository', description: 'Opt in each repository before Draqen shows its diffs.',
      content: (
        <Stack dir="col" gap="4" align="stretch">
          <Banner tone="info" title="How code is read">Diffs are read with each user's own provider token and are not stored by Draqen. Users without access to a repository see no code.</Banner>
          {api.repos.map((r) => <RepoRow key={r.id} repo={r} api={api} />)}
        </Stack>
      ) },
    { id: 'tokens', title: 'Provider tokens', description: 'Who has connected their own provider account.', content: <TokensSection /> },
    { id: 'cache', title: 'Shared token cache', description: 'A workspace-level token would let reviewers without a provider account read diffs.',
      content: <SettingRow label="Shared token cache (later)" hint="Not available yet. Each user keeps using their own token. When it ships it needs the instance to allow it, a short TTL and a purge button." source="locked" from="Roadmap"><Stack gap="3"><Switch aria-label="Shared token cache" checked={false} disabled onChange={() => {}} label="Off" /><Chip icon="lock">Later</Chip></Stack></SettingRow> },
    { id: 'egress', title: 'Egress IP addresses', description: 'Add these to the provider IP allow-list (for example a GitHub organisation).', content: <CodeBlock label="Egress IPs" code={EGRESS} /> },
  ];
  return <SettingsPage title="Repositories and code access" description="Choose which linked repositories Draqen may read code from." sections={sections} />;
}
