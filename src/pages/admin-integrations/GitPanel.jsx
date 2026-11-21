import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const S = SEEDS.integrations;
const STATUS = ['In Review', 'Code Merged', 'Done', '(no change)'].map((s) => ({ id: s, label: s }));
export function GitPanel() {
  const t = useT();
  const [map, setMap] = usePersistentState('admin-integrations.map', S.statusMap);
  const [back, setBack] = useState(false);
  return (
    <Stack dir="col" gap="5" align="stretch">
      <SectionCard title="Provider webhook" description="Paste into GitLab, GitHub or Bitbucket, or connect with OAuth to auto-register.">
        <Stack dir="col" gap="3" align="stretch"><CodeBlock label="URL" code="https://api.draqen.test/v1/integrations/git/hook" /><CodeBlock label="Secret (shown once)" code="whsec_••••••••" /></Stack>
      </SectionCard>
      <SectionCard title="Linked repositories" description={`Link repositories to a ${t.term('team').toLowerCase()}. Keys like DQ-123 in branch names, titles and commits link the ${t.term('issue').toLowerCase()}.`}>
        <Stack dir="col" height="170px" align="stretch">
          <DataTable label="Repositories" rows={S.repos} rowHeight={36} columns={[
            { id: 'provider', header: 'Provider', width: 100 }, { id: 'repo', header: 'Repository', width: 180 }, { id: 'team', header: t.term('team'), width: 110 },
            { id: 'branchFormat', header: 'Branch format', width: 150, editable: true }, { id: 'target', header: 'Target branch', width: 130 }]} />
        </Stack>
      </SectionCard>
      <SectionCard title="Status mapping" description="Seeded rules. Mapping never moves an issue backwards and respects gates.">
        <Stack dir="col" gap="3" align="stretch">
          {map.map((m) => (
            <FormField key={m.id} label={m.event}><Select options={STATUS} value={m.status} onChange={(status) => setMap((l) => l.map((x) => (x.id === m.id ? { ...x, status } : x)))} /></FormField>
          ))}
          <Switch label="Allow mapping to move issues backwards" checked={back} onChange={setBack} />
          {back && <Banner tone="warning">Backwards moves can undo manual progress. Gates still apply.</Banner>}
          <FormField label="Self-hosted provider URL" hint="GitLab on-prem, GitHub Enterprise or Bitbucket Server. Custom CA optional."><Input placeholder="https://gitlab.acme.test" /></FormField>
        </Stack>
      </SectionCard>
    </Stack>
  );
}
