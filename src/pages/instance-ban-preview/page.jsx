import { SettingsPage } from '../../templates/index.js';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Instance', label: 'Ban screen preview', order: 30, feature: null, perm: 'instance.superadmin' };

export default function InstanceBanPreviewPage() {
  const flags = SEEDS.instanceAdmin.banFlags;
  return (
    <SettingsPage title="Ban screen preview" description="What users of a banned workspace see, and the flags clients and extractors read."
      sections={[
        { id: 'screen', title: 'As seen by users', content: (
          <>
            <EmptyState icon="lock" title="This workspace is suspended" description="The trial and grace period ended. Contact your administrator or support to restore access. Data export is disabled." action={<Button variant="primary">Contact support</Button>} />
            <Banner tone="danger" title="Read-only exceptions">Items in team Legal remain readable.</Banner>
          </>) },
        { id: 'flags', title: 'Machine-readable flags', description: 'Returned by GET /v1/workspace/status; extraction tools must stop when data_extraction_prohibited is true.', content: <CodeBlock label="GET /v1/workspace/status" code={JSON.stringify(flags, null, 2)} /> },
      ]} />
  );
}
