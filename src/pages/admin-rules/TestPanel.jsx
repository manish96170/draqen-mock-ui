import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ResultList } from '../../ui-kit/ResultList/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { dryRun } from './testRun.js';

const A = SEEDS.automation;
export function TestPanel({ rule }) {
  const [res, setRes] = useState(null);
  const [desc, setDesc] = useState('Customer asks for a refund after a chargeback.');
  const issue = { ...A.sampleIssue, description: desc };
  return (
    <SectionCard title="Test run" description="Runs the draft against a sample. No side effects.">
      <Stack dir="col" gap="4" align="stretch">
        <Chip icon="tag">{issue.key} · {issue.priority} · {issue.title}</Chip>
        <Textarea aria-label="Sample description" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <Button variant="primary" icon="bolt" onClick={() => setRes(dryRun(rule, issue, A.triggers))}>Test run</Button>
        {res && (
          <>
            <Banner tone={res.pass ? 'success' : 'warning'} title={res.pass ? 'Conditions passed.' : 'Conditions did not pass.'}>{res.pass ? 'These actions would run:' : 'The Else actions (if any) would run:'}</Banner>
            <ResultList label="Conditions" items={res.checks} />
            <ResultList label="Actions that would run" items={res.plan.length ? res.plan : [{ id: 'none', ok: null, label: 'No actions would run' }]} />
            <Button size="sm" onClick={() => setRes(null)}>Clear</Button>
          </>
        )}
      </Stack>
    </SectionCard>
  );
}
